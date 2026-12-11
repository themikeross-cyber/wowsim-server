import { BlizzardFailure, fetchGameData, fetchItemIconUrl } from "./character.js";
import {
  canReachRaidBonus,
  fetchCurrentDungeonNames,
  normalizeInstanceName,
  raidName,
} from "./season.js";

const catalogTtlMs = 24 * 60 * 60 * 1000;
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
    if (!hit) return null;
    if (seen.has(hit.id)) continue;
    seen.add(hit.id);
    matched.push(hit);
  }
  return matched;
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

function toCatalogItem(payload, ref, iconUrl) {
  if (!payload || payload.is_equippable === false) return null;
  const id = finiteNumber(payload.id);
  const name = text(payload.name) || text(payload.preview_item?.name);
  const inventoryType = inventoryTypeOf(payload);
  if (id == null || !name || !keptInventoryTypes.has(inventoryType)) return null;
  return {
    id: Math.round(id),
    name,
    iconUrl: iconUrl || null,
    inventoryType,
    itemClass: text(payload.item_class?.name) || text(payload.preview_item?.item_class?.name),
    itemSubclass: text(payload.item_subclass?.name) || text(payload.preview_item?.item_subclass?.name),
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

async function loadEncounter(instanceName, encounter, encounterIndex, encounterCount, fetchData, namespace) {
  const id = finiteNumber(encounter?.id);
  if (id == null) throw new BlizzardFailure();
  const payload = await fetchData(`/data/wow/journal-encounter/${Math.round(id)}`, namespace);
  if (!payload) throw new BlizzardFailure();
  const encounterName = text(payload.name) || text(encounter?.name);
  const canReach344 = canReachRaidBonus(instanceName, encounterIndex, encounterCount);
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
  const payload = await fetchData(`/data/wow/journal-instance/${instance.id}`, namespace);
  if (!payload || !Array.isArray(payload.encounters)) throw new BlizzardFailure();
  const instanceName = text(payload.name) || instance.name;
  const groups = await Promise.all(payload.encounters.map((encounter, encounterIndex) => (
    loadEncounter(instanceName, encounter, encounterIndex, payload.encounters.length, fetchData, namespace)
  )));
  return groups.flat();
}

async function loadGearCatalog(region) {
  const limitRun = createLimiter(5);
  const namespace = `static-${region}`;
  const fetchData = (path, dataNamespace, options) => (
    limitRun(() => fetchGameData(region, path, dataNamespace, options))
  );
  const fetchIcon = (itemId) => limitRun(() => fetchItemIconUrl(region, itemId));

  const [dungeonNames, journalIndex] = await Promise.all([
    fetchCurrentDungeonNames(region, fetchData),
    fetchData("/data/wow/journal-instance/index", namespace),
  ]);
  const matched = matchJournalInstances([raidName, ...dungeonNames], journalIndex?.instances);
  if (!matched || matched.length === 0) throw new BlizzardFailure();

  const groups = await Promise.all(matched.map((instance) => loadInstance(instance, fetchData, namespace)));
  const unique = dedupeRefs(groups.flat());
  const items = [];
  await Promise.all(unique.map(async (ref) => {
    const payload = await fetchData(`/data/wow/item/${ref.id}`, namespace, { notFound: "empty" });
    if (!payload) return;
    const iconUrl = await fetchIcon(ref.id);
    const item = toCatalogItem(payload, ref, iconUrl);
    if (item) items.push(item);
  }));
  if (items.length === 0) throw new BlizzardFailure();
  return items;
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
