import { BlizzardFailure, fetchGameData, fetchItemIconUrl } from "./character.js";
import { log } from "./logger.js";
import { canReachRaidBonus, fetchCurrentDungeonNames, normalizeInstanceName, raidName } from "./season.js";

const catalogTtlMs = 24 * 60 * 60 * 1000;
const catalogFetchLimit = 12;
const iconBackfillLimit = 6;
const catalogCache = new Map();
const catalogRequests = new Map();

const keptInventoryTypes = new Set([
  "HEAD",
  "NECK",
  "SHOULDER",
  "CHEST",
  "ROBE",
  "WAIST",
  "LEGS",
  "FEET",
  "WRIST",
  "HAND",
  "HANDS",
  "FINGER",
  "TRINKET",
  "CLOAK",
  "WEAPON",
  "SHIELD",
  "RANGED",
  "TWOHWEAPON",
  "WEAPONMAINHAND",
  "WEAPONOFFHAND",
  "HOLDABLE",
  "RANGEDRIGHT",
]);

const primaryByType = {
  STRENGTH: "Strength",
  AGILITY: "Agility",
  INTELLECT: "Intellect",
};

const primaryNames = new Set(["Strength", "Agility", "Intellect"]);

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function text(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function createLimiter(limit) {
  let active = 0;
  const waiting = [];

  function pump() {
    while (active < limit && waiting.length > 0) {
      const run = waiting.shift();
      active += 1;
      run();
    }
  }

  return function limitRun(work) {
    return new Promise((resolve, reject) => {
      waiting.push(() => {
        Promise.resolve()
          .then(work)
          .then(resolve, reject)
          .finally(() => {
            active -= 1;
            pump();
          });
      });
      pump();
    });
  };
}

export function matchJournalInstances(names, instances) {
  if (!Array.isArray(instances)) return null;
  const byName = new Map();
  for (const instance of instances) {
    const name = text(instance?.name);
    const id = finiteNumber(instance?.id);
    if (!name || id == null) continue;
    byName.set(normalizeInstanceName(name), { id: Math.round(id), name });
  }

  const matched = [];
  const seen = new Set();
  for (const name of names) {
    const hit = byName.get(normalizeInstanceName(name));
    if (!hit) continue;
    if (seen.has(hit.id)) continue;
    seen.add(hit.id);
    matched.push(hit);
  }
  return matched.length > 0 ? matched : null;
}

function tierId(tier) {
  const id = finiteNumber(tier?.id);
  return id == null ? null : Math.round(id);
}

function journalTiers(index) {
  if (!index || typeof index !== "object") return [];
  const raw = index.tiers ?? index.journal_tiers ?? index.expansions;
  return Array.isArray(raw) ? raw.filter((tier) => tier && typeof tier === "object") : [];
}

function journalInstanceEntries(index) {
  if (!index || typeof index !== "object") return [];
  const raw = index.instances ?? index.journal_instances;
  return Array.isArray(raw) ? raw : [];
}

function highestJournalInstances(index) {
  const ranked = [];
  const seen = new Set();
  for (const entry of journalInstanceEntries(index)) {
    const id = finiteNumber(entry?.id);
    if (id == null || seen.has(id)) continue;
    seen.add(id);
    const category = text(entry?.category?.type).toUpperCase();
    ranked.push({
      id: Math.round(id),
      name: text(entry?.name),
      isRaid: category === "RAID" || entry?.isRaid === true,
    });
  }
  ranked.sort((left, right) => right.id - left.id);
  return ranked;
}

function mergeInstances(current, extra) {
  const seen = new Set(current.map((instance) => instance.id));
  const merged = [...current];
  for (const instance of extra) {
    if (seen.has(instance.id)) continue;
    seen.add(instance.id);
    merged.push(instance);
  }
  return merged;
}

function instanceNamed(instances, name) {
  const target = normalizeInstanceName(name);
  return instances.some((instance) => normalizeInstanceName(instance?.name) === target);
}

function seasonRaidInstance(index) {
  const matched = matchJournalInstances([raidName], journalInstanceEntries(index));
  if (!matched) return null;
  return { ...matched[0], isRaid: true };
}

function flagSeasonRaid(instances) {
  const target = normalizeInstanceName(raidName);
  for (const instance of instances) {
    if (normalizeInstanceName(instance?.name) === target) instance.isRaid = true;
  }
}

async function mergeKeystoneDungeons(region, instances, fetchData, readJournalIndex) {
  try {
    const names = await fetchCurrentDungeonNames(region, fetchData);
    const index = await readJournalIndex();
    if (!index) return instances;
    const matched = matchJournalInstances(names, journalInstanceEntries(index));
    if (!matched) return instances;
    return mergeInstances(instances, matched.map((instance) => ({ ...instance, isRaid: false })));
  } catch {
    return instances;
  }
}

function failCatalog(stage, tierCount, instanceCount, uniqueItemCount) {
  log.warn("gear_catalog_failed", {
    stage,
    tierCount,
    instanceCount,
    uniqueItemCount,
  });
  throw new BlizzardFailure();
}

function isCurrentSeason(tier) {
  return normalizeInstanceName(tier?.name) === "current season";
}

function listedInstances(tier) {
  const groups = [
    [tier?.raids, true],
    [tier?.dungeons, false],
  ];
  const seen = new Set();
  const instances = [];
  for (const [entries, isRaid] of groups) {
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      const id = finiteNumber(entry?.id);
      if (id == null || seen.has(id)) continue;
      seen.add(id);
      instances.push({
        id: Math.round(id),
        name: text(entry?.name),
        isRaid,
      });
    }
  }
  return instances;
}

export function selectJournalTier(tiers) {
  const list = Array.isArray(tiers) ? tiers : [];
  const current = list.find((tier) => isCurrentSeason(tier));
  if (current && listedInstances(current).length > 0) return current;
  const ranked = list
    .filter((tier) => !isCurrentSeason(tier) && listedInstances(tier).length > 0)
    .sort((left, right) => (tierId(right) ?? -1) - (tierId(left) ?? -1));
  return ranked[0] ?? null;
}

async function resolveJournalTier(tiers, fetchTier) {
  const list = (Array.isArray(tiers) ? tiers : []).filter((tier) => tierId(tier) != null);
  const current = list.find((tier) => isCurrentSeason(tier));
  const rest = list
    .filter((tier) => tier !== current)
    .sort((left, right) => tierId(right) - tierId(left));
  for (const tier of current ? [current, ...rest] : rest) {
    const ready = listedInstances(tier).length > 0 ? tier : await fetchTier(tier).catch(() => null);
    if (ready && listedInstances(ready).length > 0) return ready;
  }
  return null;
}

function primaryStatsOf(payload) {
  const stats = [
    ...(Array.isArray(payload?.preview_item?.stats) ? payload.preview_item.stats : []),
    ...(Array.isArray(payload?.stats) ? payload.stats : []),
  ];
  const found = [];
  for (const stat of stats) {
    const fromType = primaryByType[stat?.type?.type];
    const fromName = primaryNames.has(stat?.type?.name) ? stat.type.name : "";
    const name = fromType || fromName;
    if (name && !found.includes(name)) found.push(name);
  }
  return found;
}

function playableClassesOf(payload) {
  const requirement = payload?.preview_item?.requirements?.playable_classes
    ?? payload?.requirements?.playable_classes;
  const links = Array.isArray(requirement) ? requirement : requirement?.links;
  if (!Array.isArray(links)) return null;
  const names = [];
  for (const link of links) {
    const name = text(link?.name);
    if (name && !names.includes(name)) names.push(name);
  }
  return names.length > 0 ? names : null;
}

function inventoryTypeOf(payload) {
  return text(payload?.inventory_type?.type) || text(payload?.preview_item?.inventory_type?.type);
}

function qualityOf(payload) {
  const type = text(payload?.quality?.type) || text(payload?.preview_item?.quality?.type);
  return type ? type.toLowerCase() : "";
}

function tooltipStats(payload) {
  const preview = payload?.preview_item?.stats;
  const stats = Array.isArray(preview) && preview.length > 0
    ? preview
    : (Array.isArray(payload?.stats) ? payload.stats : []);
  const found = [];
  for (const stat of stats) {
    const name = text(stat?.type?.name);
    const value = finiteNumber(stat?.value);
    if (!name || value == null || value === 0) continue;
    found.push({ name, value });
  }
  return found;
}

function armorOf(payload) {
  const value = finiteNumber(payload?.preview_item?.armor?.value);
  return value == null ? null : value;
}

function baseItemLevelOf(payload) {
  const preview = finiteNumber(payload?.preview_item?.level?.value);
  if (preview != null && preview > 0) return Math.round(preview);
  const level = finiteNumber(payload?.level);
  if (level != null && level > 0) return Math.round(level);
  return null;
}

function spellsOf(payload) {
  const spells = payload?.preview_item?.spells;
  if (!Array.isArray(spells)) return [];
  const descriptions = [];
  for (const spell of spells) {
    const description = text(spell?.description);
    if (description) descriptions.push(description);
  }
  return descriptions;
}

function toCatalogItem(payload, ref, iconUrl) {
  if (!payload || payload.is_equippable === false) return null;
  const id = finiteNumber(payload.id);
  const name = text(payload.name) || text(payload.preview_item?.name);
  const inventoryType = inventoryTypeOf(payload);
  const quality = qualityOf(payload);
  if (id == null || !name || !keptInventoryTypes.has(inventoryType)) return null;
  if (quality !== "epic" && quality !== "legendary") return null;
  return {
    id: Math.round(id),
    name,
    iconUrl: iconUrl || null,
    inventoryType,
    itemClass: text(payload.item_class?.name) || text(payload.preview_item?.item_class?.name),
    itemSubclass: text(payload.item_subclass?.name) || text(payload.preview_item?.item_subclass?.name),
    quality,
    stats: tooltipStats(payload),
    armor: armorOf(payload),
    spells: spellsOf(payload),
    baseItemLevel: baseItemLevelOf(payload),
    primaryStats: primaryStatsOf(payload),
    playableClasses: playableClassesOf(payload),
    source: {
      instance: ref.source.instance,
      encounter: ref.source.encounter,
      encounterIndex: ref.source.encounterIndex,
    },
    canReach344: ref.canReach344 === true,
  };
}

function dedupeRefs(refs) {
  const byId = new Map();
  for (const ref of refs) {
    const existing = byId.get(ref.id);
    if (!existing) {
      byId.set(ref.id, { ...ref });
      continue;
    }
    if (ref.canReach344) existing.canReach344 = true;
  }
  return [...byId.values()];
}

async function loadEncounter(instanceName, encounter, encounterIndex, encounterCount, isRaid, fetchData, namespace) {
  const id = finiteNumber(encounter?.id);
  if (id == null) throw new BlizzardFailure();
  const payload = await fetchData(`/data/wow/journal-encounter/${Math.round(id)}`, namespace);
  if (!payload) throw new BlizzardFailure();
  const encounterName = text(payload.name) || text(encounter?.name);
  const canReach344 = canReachRaidBonus(instanceName, encounterIndex, encounterCount, isRaid);
  const source = { instance: instanceName, encounter: encounterName, encounterIndex };
  const entries = Array.isArray(payload.items) ? payload.items : [];
  const refs = [];
  for (const entry of entries) {
    const itemId = finiteNumber(entry?.item?.id) ?? finiteNumber(entry?.id);
    if (itemId == null) continue;
    refs.push({ id: Math.round(itemId), source, canReach344 });
  }
  return refs;
}

async function loadInstance(instance, fetchData, namespace) {
  let payload;
  try {
    payload = await fetchData(`/data/wow/journal-instance/${instance.id}`, namespace);
  } catch {
    return { failed: true, refs: [] };
  }
  if (!payload || !Array.isArray(payload.encounters)) return { failed: true, refs: [] };
  const instanceName = text(payload.name) || instance.name;
  const category = text(payload.category?.type).toUpperCase();
  const isRaid = instance.isRaid === true || category === "RAID";
  const groups = await Promise.all(payload.encounters.map(async (encounter, encounterIndex) => {
    try {
      return await loadEncounter(
        instanceName,
        encounter,
        encounterIndex,
        payload.encounters.length,
        isRaid,
        fetchData,
        namespace,
      );
    } catch {
      return [];
    }
  }));
  return { failed: false, refs: groups.flat() };
}

export async function loadGearCatalog(region, {
  fetchData: fetchGame = (path, dataNamespace, options) => fetchGameData(region, path, dataNamespace, options),
  fetchIcon: fetchIconUrl = (itemId) => fetchItemIconUrl(region, itemId),
} = {}) {
  const limitRun = createLimiter(catalogFetchLimit);
  const namespace = `static-${region}`;
  const fetchData = (path, dataNamespace, options) => (
    limitRun(() => fetchGame(path, dataNamespace, options))
  );
  const fetchIcon = (itemId) => limitRun(() => fetchIconUrl(itemId));

  let tiers = [];
  try {
    const index = await fetchData("/data/wow/journal-expansion/index", namespace);
    tiers = journalTiers(index);
  } catch {
    tiers = [];
  }

  const tier = tiers.length > 0
    ? await resolveJournalTier(tiers, (entry) => (
      fetchData(`/data/wow/journal-expansion/${tierId(entry)}`, namespace)
    ))
    : null;
  let journalIndex;
  let journalIndexLoaded = false;
  async function readJournalIndex() {
    if (journalIndexLoaded) return journalIndex;
    journalIndexLoaded = true;
    try {
      journalIndex = await fetchData("/data/wow/journal-instance/index", namespace);
    } catch {
      journalIndex = null;
    }
    return journalIndex;
  }

  let instances = tier ? listedInstances(tier) : [];
  if (instances.length === 0) {
    const index = await readJournalIndex();
    instances = index ? highestJournalInstances(index) : [];
  }
  // Current Season can list older raids only. Keep raidName from the same journal index keystone merging uses.
  if (!instanceNamed(instances, raidName)) {
    const raid = seasonRaidInstance(await readJournalIndex());
    if (raid) instances = mergeInstances(instances, [raid]);
  }
  instances = await mergeKeystoneDungeons(region, instances, fetchData, readJournalIndex);
  flagSeasonRaid(instances);
  if (instances.length === 0) {
    failCatalog(tiers.length === 0 ? "tiers" : "instances", tiers.length, 0, 0);
  }
  const loaded = await Promise.all(instances.map((instance) => loadInstance(instance, fetchData, namespace)));
  const failedInstances = loaded.filter((result) => result.failed).length;
  if (failedInstances > 0) log.warn("gear_catalog_partial", { failedInstances });

  const unique = dedupeRefs(loaded.flatMap((result) => result.refs));
  const items = [];
  await Promise.all(unique.map(async (ref) => {
    let payload;
    try {
      payload = await fetchData(`/data/wow/item/${ref.id}`, namespace, { notFound: "empty" });
    } catch {
      return;
    }
    if (!payload) return;
    let iconUrl = null;
    try {
      iconUrl = await fetchIcon(ref.id);
    } catch {
      iconUrl = null;
    }
    const item = toCatalogItem(payload, ref, iconUrl);
    if (item) items.push(item);
  }));
  if (items.length === 0) failCatalog("items", tiers.length, instances.length, unique.length);
  return items;
}

export async function backfillCandidateIcons(catalog, candidates, fetchIcon) {
  try {
    if (typeof fetchIcon !== "function" || !Array.isArray(candidates)) return;
    const missing = candidates.filter((candidate) => (
      candidate
      && !candidate.iconUrl
      && typeof candidate.itemId === "number"
      && Number.isFinite(candidate.itemId)
    ));
    const ids = [...new Set(missing.map((candidate) => candidate.itemId))];
    if (ids.length === 0) return;

    const byId = new Map();
    if (Array.isArray(catalog)) {
      for (const item of catalog) {
        if (item && typeof item.id === "number") byId.set(item.id, item);
      }
    }

    const limitRun = createLimiter(iconBackfillLimit);
    await Promise.all(ids.map((itemId) => limitRun(async () => {
      let url = null;
      try {
        url = await fetchIcon(itemId);
      } catch {
        url = null;
      }
      if (typeof url !== "string" || !url) return;
      for (const candidate of missing) {
        if (candidate.itemId === itemId) candidate.iconUrl = url;
      }
      const item = byId.get(itemId);
      if (item) item.iconUrl = url;
    })));
  } catch {
    // A missing icon must not fail the candidates request.
  }
}

function readCatalogCache(region) {
  const hit = catalogCache.get(region);
  if (!hit) return null;
  if (Date.now() >= hit.expiresAt) {
    catalogCache.delete(region);
    return null;
  }
  return hit.items;
}

export async function fetchGearCatalog(region) {
  const cached = readCatalogCache(region);
  if (cached) return cached;
  const existing = catalogRequests.get(region);
  if (existing) return existing;

  const request = loadGearCatalog(region)
    .then((items) => {
      catalogCache.set(region, { items, expiresAt: Date.now() + catalogTtlMs });
      return items;
    })
    .finally(() => {
      catalogRequests.delete(region);
    });
  catalogRequests.set(region, request);
  return request;
}
