const regions = new Set(["us", "eu"]);
const games = new Set(["forever", "midnight"]);
const profileText = /^[\p{L} '\-]+$/u;
const tokenUrl = "https://oauth.battle.net/token";

const slotNames = {
  HEAD: "head",
  NECK: "neck",
  SHOULDER: "shoulders",
  BACK: "back",
  CHEST: "chest",
  WRIST: "wrist",
  HANDS: "hands",
  WAIST: "waist",
  LEGS: "legs",
  FEET: "feet",
  FINGER_1: "ring1",
  FINGER_2: "ring2",
  TRINKET_1: "trinket1",
  TRINKET_2: "trinket2",
  MAIN_HAND: "mainHand",
  OFF_HAND: "offHand",
};

const intellectSpecs = new Set(["Holy", "Elemental", "Restoration", "Mistweaver", "Balance"]);
const agilityClasses = new Set(["Hunter", "Rogue", "Monk", "Druid", "Demon Hunter"]);

let cachedToken = "";
let tokenExpiresAt = 0;
let tokenRequest = null;

const iconTtlMs = 24 * 60 * 60 * 1000;
const iconCache = new Map();

export class CharacterNotFound extends Error {
  constructor() {
    super("Character not found");
    this.name = "CharacterNotFound";
  }
}

export class BlizzardFailure extends Error {
  constructor() {
    super("Blizzard request failed");
    this.name = "BlizzardFailure";
  }
}

export class ForeverUnavailable extends Error {
  constructor() {
    super("Forever character lookup isn't available yet");
    this.name = "ForeverUnavailable";
  }
}

export function isRegion(value) {
  return regions.has(value);
}

function isProfileText(value) {
  return value.length > 0 && value.length < 50 && profileText.test(value);
}

export function validateCharacterQuery({ region, realm, name, game }) {
  if (!isRegion(region)) return "Invalid region";
  if (!games.has(game)) return "Invalid game";
  if (game === "midnight") {
    if (!realm) return "Missing realm";
    if (!isProfileText(realm)) return "Invalid realm";
  }
  if (!name) return "Missing name";
  if (!isProfileText(name)) return "Invalid name";
  return "";
}

export function realmSlug(realm) {
  return realm.toLowerCase().replaceAll("'", "").replaceAll(" ", "-");
}

function characterSlug(name) {
  return name.toLowerCase().replaceAll("'", "").replaceAll(" ", "");
}

function foreverSlug(name) {
  return name.toLowerCase().trim().replace(/\s+/g, "-");
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function effectiveStat(stat) {
  const value = finiteNumber(stat?.effective) ?? finiteNumber(stat?.value) ?? finiteNumber(stat);
  return value == null ? null : Math.round(value);
}

function percentStat(stat) {
  const value = finiteNumber(stat?.value) ?? finiteNumber(stat);
  return value == null ? null : round1(value);
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    throw new BlizzardFailure();
  }
}

async function requestToken() {
  const clientId = process.env.BLIZZARD_CLIENT_ID;
  const clientSecret = process.env.BLIZZARD_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new BlizzardFailure();

  let response;
  try {
    response = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new BlizzardFailure();
  }

  if (!response.ok) {
    await response.arrayBuffer().catch(() => {});
    throw new BlizzardFailure();
  }

  const payload = await readJson(response);
  const token = payload?.access_token;
  const expiresIn = finiteNumber(payload?.expires_in);
  if (typeof token !== "string" || !token || expiresIn == null || expiresIn <= 0) {
    throw new BlizzardFailure();
  }

  cachedToken = token;
  tokenExpiresAt = Date.now() + expiresIn * 1000;
  return cachedToken;
}

async function getAppToken() {
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken;
  if (!tokenRequest) {
    tokenRequest = requestToken().finally(() => {
      tokenRequest = null;
    });
  }
  return tokenRequest;
}

function clearToken() {
  cachedToken = "";
  tokenExpiresAt = 0;
}

async function profileGet(region, path, token, { notFound = "character", namespace = `profile-${region}` } = {}) {
  const url = new URL(`https://${region}.api.blizzard.com/profile/wow/character/${path}`);
  url.searchParams.set("namespace", namespace);
  url.searchParams.set("locale", "en_US");

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Battlenet-Namespace": namespace,
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new BlizzardFailure();
  }

  if (response.status === 404) {
    await response.arrayBuffer().catch(() => {});
    if (notFound === "empty") return null;
    if (notFound === "blizzard") throw new BlizzardFailure();
    throw new CharacterNotFound();
  }

  if (response.status === 401) {
    await response.arrayBuffer().catch(() => {});
    const error = new BlizzardFailure();
    error.unauthorized = true;
    throw error;
  }

  if (response.status === 403) {
    await response.arrayBuffer().catch(() => {});
    if (namespace.startsWith("profile-forever-")) throw new ForeverUnavailable();
    throw new BlizzardFailure();
  }

  if (!response.ok) {
    await response.arrayBuffer().catch(() => {});
    throw new BlizzardFailure();
  }

  return readJson(response);
}

function staticNamespace(region, game) {
  return game === "forever" ? `static-forever-${region}` : `static-${region}`;
}

function readIconCache(namespace, id) {
  const key = `${namespace}:${id}`;
  const hit = iconCache.get(key);
  if (!hit) return null;
  if (Date.now() >= hit.expiresAt) {
    iconCache.delete(key);
    return null;
  }
  return hit.url;
}

function storeIconCache(namespace, id, url) {
  iconCache.set(`${namespace}:${id}`, { url, expiresAt: Date.now() + iconTtlMs });
}

async function fetchItemIcon(region, namespace, id, token) {
  const url = new URL(`https://${region}.api.blizzard.com/data/wow/media/item/${id}`);
  url.searchParams.set("namespace", namespace);
  url.searchParams.set("locale", "en_US");

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Battlenet-Namespace": namespace,
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return null;
  }

  if (response.status === 401) {
    await response.arrayBuffer().catch(() => {});
    const error = new BlizzardFailure();
    error.unauthorized = true;
    throw error;
  }

  if (!response.ok) {
    await response.arrayBuffer().catch(() => {});
    return null;
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    return null;
  }

  const icon = (payload?.assets ?? []).find(
    (asset) => asset?.key === "icon" && typeof asset.value === "string" && asset.value,
  );
  return icon?.value ?? null;
}

async function itemIconUrl(region, namespace, id, token) {
  const cached = readIconCache(namespace, id);
  if (cached) return cached;

  let url;
  try {
    url = await fetchItemIcon(region, namespace, id, token);
  } catch (error) {
    if (!error?.unauthorized) return null;
    clearToken();
    try {
      url = await fetchItemIcon(region, namespace, id, await getAppToken());
    } catch {
      return null;
    }
  }

  if (url) storeIconCache(namespace, id, url);
  return url;
}

async function addItemIcons(items, region, game, token) {
  const namespace = staticNamespace(region, game);
  const ids = [...new Set(Object.values(items).map((item) => item.iconId).filter((id) => id != null))];
  const urls = new Map();

  await Promise.all(ids.map(async (id) => {
    const url = await itemIconUrl(region, namespace, id, token);
    if (url) urls.set(id, url);
  }));

  for (const item of Object.values(items)) {
    const url = urls.get(item.iconId);
    delete item.iconId;
    if (url) item.iconUrl = url;
  }
}

function primaryName(className, specName) {
  if (specName === "Enhancement") return "Agility";
  if (intellectSpecs.has(specName) || !agilityClasses.has(className)) {
    if (className === "Warrior" || className === "Death Knight") return "Strength";
    if (className === "Paladin" && specName !== "Holy") return "Strength";
    if (agilityClasses.has(className) && !intellectSpecs.has(specName)) return "Agility";
    return "Intellect";
  }
  return "Agility";
}

function statBlock(statistics, className, specName) {
  const name = primaryName(className, specName);
  const keys = { Strength: "strength", Agility: "agility", Intellect: "intellect" };
  const primaryValue = effectiveStat(statistics?.[keys[name]]);
  const stamina = effectiveStat(statistics?.stamina);
  const health = finiteNumber(statistics?.health);
  const critSource = name === "Intellect"
    ? statistics?.spell_crit
    : className === "Hunter"
      ? statistics?.ranged_crit
      : statistics?.melee_crit;
  const hasteSource = name === "Intellect"
    ? statistics?.spell_haste
    : className === "Hunter"
      ? statistics?.ranged_haste
      : statistics?.melee_haste;
  const crit = percentStat(critSource) ?? percentStat(statistics?.spell_crit) ?? percentStat(statistics?.melee_crit);
  const haste = percentStat(hasteSource) ?? percentStat(statistics?.spell_haste) ?? percentStat(statistics?.melee_haste);
  const mastery = percentStat(statistics?.mastery);
  const versatility = percentStat(statistics?.versatility_damage_done_bonus)
    ?? percentStat(statistics?.versatility);

  const stats = {};
  if (health != null) stats.health = Math.round(health);
  if (primaryValue != null) stats.primary = { name, value: primaryValue };
  if (stamina != null) stats.stamina = stamina;
  if (crit != null) stats.crit = crit;
  if (haste != null) stats.haste = haste;
  if (mastery != null) stats.mastery = mastery;
  if (versatility != null) stats.versatility = versatility;
  return stats;
}

function classicNumber(stat) {
  const value = finiteNumber(stat) ?? finiteNumber(stat?.effective) ?? finiteNumber(stat?.value);
  return value == null ? null : Math.round(value);
}

function classicStatBlock(statistics) {
  const stats = {};
  const health = finiteNumber(statistics?.health);
  if (health != null) stats.health = Math.round(health);

  const strength = effectiveStat(statistics?.strength);
  const agility = effectiveStat(statistics?.agility);
  const intellect = effectiveStat(statistics?.intellect);
  const stamina = effectiveStat(statistics?.stamina);
  if (strength != null) stats.strength = strength;
  if (agility != null) stats.agility = agility;
  if (intellect != null) stats.intellect = intellect;
  if (stamina != null) stats.stamina = stamina;

  const attackPower = classicNumber(statistics?.attack_power);
  const spellPower = classicNumber(statistics?.spell_power) ?? classicNumber(statistics?.bonus_spell_power);
  if (attackPower != null) stats.attackPower = attackPower;
  if (spellPower != null) stats.spellPower = spellPower;

  const crit = percentStat(statistics?.melee_crit)
    ?? percentStat(statistics?.spell_crit)
    ?? percentStat(statistics?.ranged_crit);
  const hit = percentStat(statistics?.melee_hit)
    ?? percentStat(statistics?.spell_hit)
    ?? percentStat(statistics?.ranged_hit);
  if (crit != null) stats.crit = crit;
  if (hit != null) stats.hit = hit;
  return stats;
}

const slotOrder = [
  "head",
  "neck",
  "shoulders",
  "back",
  "chest",
  "wrist",
  "hands",
  "waist",
  "legs",
  "feet",
  "ring1",
  "ring2",
  "trinket1",
  "trinket2",
  "mainHand",
  "offHand",
];

function mapItems(equipment) {
  const found = {};
  for (const equipped of equipment?.equipped_items ?? []) {
    const key = slotNames[equipped?.slot?.type];
    const itemName = typeof equipped?.name === "string" ? equipped.name : "";
    const itemId = finiteNumber(equipped?.item?.id);
    if (!key || !itemName || itemId == null) continue;
    const item = { name: itemName };
    const quality = equipped?.quality?.type;
    if (typeof quality === "string" && quality) item.quality = quality.toLowerCase();
    const itemLevel = finiteNumber(equipped?.level?.value);
    if (itemLevel != null) item.itemLevel = Math.round(itemLevel);
    item.itemId = Math.round(itemId);
    const mediaId = finiteNumber(equipped?.media?.id) ?? itemId;
    item.iconId = Math.round(mediaId);
    found[key] = item;
  }

  const items = {};
  for (const key of slotOrder) {
    if (found[key]) items[key] = found[key];
  }
  return items;
}

function mapSpecs(specializations, summary) {
  const names = [];
  for (const entry of specializations?.specializations ?? []) {
    const specName = entry?.specialization?.name;
    if (typeof specName === "string" && specName && !names.includes(specName)) names.push(specName);
  }
  const active = specializations?.active_specialization?.name ?? summary?.active_spec?.name ?? "";
  if (typeof active === "string" && active && !names.includes(active)) names.unshift(active);
  return {
    activeSpec: typeof active === "string" ? active : "",
    specs: names,
  };
}

function renderUrl(media) {
  const assets = media?.assets ?? [];
  const raw = assets.find((asset) => asset?.key === "main-raw" && typeof asset.value === "string");
  if (raw) return raw.value;
  const main = assets.find((asset) => asset?.key === "main" && typeof asset.value === "string");
  return main?.value ?? null;
}

function averageItemLevel(summary, items) {
  const reported = finiteNumber(summary?.average_item_level);
  if (reported != null) return Math.round(reported);
  const levels = Object.values(items)
    .map((item) => item.itemLevel)
    .filter((level) => typeof level === "number");
  if (levels.length === 0) return null;
  return Math.round(levels.reduce((sum, level) => sum + level, 0) / levels.length);
}

function buildCharacter(summary, equipment, statistics, specializations, media, name, game) {
  const className = summary?.character_class?.name ?? "";
  const { activeSpec, specs } = mapSpecs(specializations, summary);
  const items = mapItems(equipment);

  return {
    name: summary?.name ?? name,
    level: finiteNumber(summary?.level) == null ? null : Math.round(summary.level),
    race: summary?.race?.name ?? "",
    class: className,
    activeSpec,
    specs,
    averageItemLevel: averageItemLevel(summary, items),
    items,
    stats: game === "forever"
      ? classicStatBlock(statistics)
      : statBlock(statistics, className, activeSpec),
    renderUrl: renderUrl(media),
  };
}

async function loadProfile(region, path, token, namespace, name, game) {
  const summary = await profileGet(region, path, token, { namespace, notFound: "empty" });
  if (!summary) return null;

  const [equipment, statistics, specializations, media] = await Promise.all([
    profileGet(region, `${path}/equipment`, token, { namespace, notFound: "blizzard" }),
    profileGet(region, `${path}/statistics`, token, { namespace, notFound: "blizzard" }),
    profileGet(region, `${path}/specializations`, token, { namespace, notFound: "blizzard" }),
    profileGet(region, `${path}/character-media`, token, { namespace, notFound: "empty" }),
  ]);

  const character = buildCharacter(summary, equipment, statistics, specializations, media, name, game);
  await addItemIcons(character.items, region, game, token);
  return character;
}

async function loadForever({ region, name, token }) {
  const namespace = `profile-forever-${region}`;
  const character = await loadProfile(
    region,
    foreverSlug(name),
    token,
    namespace,
    name,
    "forever",
  );
  if (!character) throw new CharacterNotFound();
  return character;
}

async function loadCharacter({ region, realm, name, game }) {
  const token = await getAppToken();
  if (game === "forever") return loadForever({ region, name, token });

  const path = `${realmSlug(realm)}/${characterSlug(name)}`;
  const character = await loadProfile(region, path, token, `profile-${region}`, name, "midnight");
  if (!character) throw new CharacterNotFound();
  return character;
}

export async function fetchCharacter(query) {
  try {
    return await loadCharacter(query);
  } catch (error) {
    if (error?.unauthorized) {
      clearToken();
      try {
        return await loadCharacter(query);
      } catch (retryError) {
        if (retryError instanceof CharacterNotFound || retryError instanceof ForeverUnavailable) {
          throw retryError;
        }
        throw new BlizzardFailure();
      }
    }
    if (
      error instanceof CharacterNotFound
      || error instanceof BlizzardFailure
      || error instanceof ForeverUnavailable
    ) throw error;
    throw new BlizzardFailure();
  }
}

const realmTtlMs = 24 * 60 * 60 * 1000;
const realmCache = new Map();
const realmRequests = new Map();

function readRealmCache(region) {
  const hit = realmCache.get(region);
  if (!hit) return null;
  if (Date.now() >= hit.expiresAt) {
    realmCache.delete(region);
    return null;
  }
  return hit.realms;
}

function storeRealmCache(region, realms) {
  realmCache.set(region, { realms, expiresAt: Date.now() + realmTtlMs });
}

async function requestRealmIndex(region, token) {
  const namespace = `dynamic-${region}`;
  const url = new URL(`https://${region}.api.blizzard.com/data/wow/realm/index`);
  url.searchParams.set("namespace", namespace);
  url.searchParams.set("locale", "en_US");

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Battlenet-Namespace": namespace,
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new BlizzardFailure();
  }

  if (response.status === 401) {
    await response.arrayBuffer().catch(() => {});
    const error = new BlizzardFailure();
    error.unauthorized = true;
    throw error;
  }

  if (!response.ok) {
    await response.arrayBuffer().catch(() => {});
    throw new BlizzardFailure();
  }

  const payload = await readJson(response);
  if (!Array.isArray(payload?.realms)) throw new BlizzardFailure();

  const realms = [];
  for (const realm of payload.realms) {
    if (typeof realm?.name !== "string" || !realm.name) continue;
    if (typeof realm?.slug !== "string" || !realm.slug) continue;
    realms.push({ name: realm.name, slug: realm.slug });
  }
  realms.sort((a, b) => a.name.localeCompare(b.name, "en"));
  return realms;
}

async function loadRealms(region) {
  return requestRealmIndex(region, await getAppToken());
}

async function loadAndCacheRealms(region) {
  try {
    const realms = await loadRealms(region);
    storeRealmCache(region, realms);
    return realms;
  } catch (error) {
    if (error?.unauthorized) {
      clearToken();
      try {
        const realms = await loadRealms(region);
        storeRealmCache(region, realms);
        return realms;
      } catch {
        throw new BlizzardFailure();
      }
    }
    if (error instanceof BlizzardFailure) throw error;
    throw new BlizzardFailure();
  }
}

export async function fetchRealms(region) {
  const cached = readRealmCache(region);
  if (cached) return cached;

  const existing = realmRequests.get(region);
  if (existing) return existing;

  const request = loadAndCacheRealms(region).finally(() => {
    realmRequests.delete(region);
  });
  realmRequests.set(region, request);
  return request;
}
