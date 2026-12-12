const regions = new Set(["us", "eu"]);
const games = new Set(["forever", "midnight"]);
const profileText = /^[\p{L} '\-]+$/u;
const realmText = /^[\p{L}\p{N} '\-]+$/u;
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
  RANGED: "ranged",
};

const intellectSpecs = new Set(["Holy", "Elemental", "Restoration", "Mistweaver", "Balance"]);
const agilityClasses = new Set(["Hunter", "Rogue", "Monk", "Druid", "Demon Hunter"]);

let cachedToken = "";
let tokenExpiresAt = 0;
let tokenRequest = null;

const iconTtlMs = 24 * 60 * 60 * 1000;
const iconRetryLimit = 2;
const iconRetryBaseMs = 200;
const iconRetryCapMs = 2000;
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

function isRealmText(value) {
  return value.length > 0 && value.length < 50 && realmText.test(value);
}

export function validateCharacterQuery({ region, realm, name, game }) {
  if (!isRegion(region)) return "Invalid region";
  if (!games.has(game)) return "Invalid game";
  if (game === "midnight") {
    if (!realm) return "Missing realm";
    if (!isRealmText(realm)) return "Invalid realm";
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

export function foreverSlug(name) {
  const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
  if (slug.includes("-")) return slug;
  return `${slug}-forever`;
}

function titleCaseWord(word) {
  if (typeof word !== "string" || word.length === 0) return "";
  return word.charAt(0).toLocaleUpperCase("en-US") + word.slice(1).toLocaleLowerCase("en-US");
}

function isSingleWord(value) {
  return value.length > 0 && !/\s/.test(value) && !value.includes("-");
}

export function foreverDisplayName(character, characterSlug) {
  const rawName = typeof character?.name === "string" ? character.name.trim() : "";
  const surname = typeof character?.surname === "string" ? character.surname.trim() : "";
  if (surname) {
    const first = rawName.split(/\s+/)[0] || "";
    const last = surname.split(/\s+/).filter(Boolean).map(titleCaseWord).join(" ");
    return [titleCaseWord(first), last].filter(Boolean).join(" ");
  }
  if (!isSingleWord(rawName) || typeof characterSlug !== "string") return character?.name;
  const parts = characterSlug.split(/[-\s]+/).filter((part) => part.length > 0);
  if (parts.length >= 2 && parts[parts.length - 1] === "forever") parts.pop();
  if (parts.length < 2) return character?.name;
  return parts.map(titleCaseWord).join(" ");
}

function foreverLookupName(summary, requestedName, slug) {
  const hasBlizzardName = typeof summary?.name === "string" && summary.name.length > 0;
  const profile = hasBlizzardName ? summary : { ...(summary ?? {}), name: requestedName };
  const display = foreverDisplayName(profile, slug);
  if (typeof display === "string" && display.trim().length > 0) return display;
  return hasBlizzardName ? summary.name : requestedName;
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

function hastePercent(statistics) {
  const spell = statistics?.spell_haste;
  const sheet = finiteNumber(spell?.value) ?? finiteNumber(spell);
  if (sheet != null) return round1(sheet);

  const bonus = [spell, statistics?.melee_haste, statistics?.ranged_haste]
    .map((stat) => finiteNumber(stat?.rating_bonus))
    .find((value) => value != null);
  if (bonus != null) return round1(bonus);

  return percentStat(statistics?.melee_haste) ?? percentStat(statistics?.ranged_haste);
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

async function requestGameData(region, path, namespace, token, notFound) {
  const resource = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`https://${region}.api.blizzard.com${resource}`);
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

  return readJson(response);
}

export async function fetchGameData(region, path, namespace, { notFound = "failure" } = {}) {
  try {
    return await requestGameData(region, path, namespace, await getAppToken(), notFound);
  } catch (error) {
    if (error?.unauthorized) {
      clearToken();
      try {
        return await requestGameData(region, path, namespace, await getAppToken(), notFound);
      } catch (retryError) {
        if (retryError instanceof BlizzardFailure) throw retryError;
        throw new BlizzardFailure();
      }
    }
    if (error instanceof BlizzardFailure) throw error;
    throw new BlizzardFailure();
  }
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

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function retryAfterMs(response) {
  const header = response?.headers?.get?.("retry-after");
  if (typeof header !== "string" || !header.trim()) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(Math.round(seconds * 1000), iconRetryCapMs);
  }
  const when = Date.parse(header);
  if (Number.isFinite(when)) {
    return Math.min(Math.max(0, when - Date.now()), iconRetryCapMs);
  }
  return null;
}

function iconRetryDelayMs(response, attempt) {
  const fromHeader = retryAfterMs(response);
  if (fromHeader != null) return fromHeader;
  return Math.min(iconRetryBaseMs * (2 ** attempt), iconRetryCapMs);
}

function iconAssetUrl(payload) {
  const icon = (payload?.assets ?? []).find(
    (asset) => asset?.key === "icon" && typeof asset.value === "string" && asset.value,
  );
  return icon?.value ?? null;
}

export async function fetchItemIcon(region, namespace, id, token, deps) {
  const fetchImpl = typeof deps?.fetchImpl === "function" ? deps.fetchImpl : fetch;
  const sleep = typeof deps?.sleep === "function" ? deps.sleep : delay;
  const url = new URL(`https://${region}.api.blizzard.com/data/wow/media/item/${id}`);
  url.searchParams.set("namespace", namespace);
  url.searchParams.set("locale", "en_US");

  for (let attempt = 0; attempt <= iconRetryLimit; attempt += 1) {
    let response;
    try {
      response = await fetchImpl(url, {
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

    if (response.status === 429 || (response.status >= 500 && response.status <= 599)) {
      const wait = iconRetryDelayMs(response, attempt);
      await response.arrayBuffer().catch(() => {});
      if (attempt >= iconRetryLimit) return null;
      await sleep(wait);
      continue;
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
    return iconAssetUrl(payload);
  }

  return null;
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

export async function fetchItemIconUrl(region, itemId) {
  const namespace = staticNamespace(region, "midnight");
  return itemIconUrl(region, namespace, itemId, await getAppToken());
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
  const crit = percentStat(critSource) ?? percentStat(statistics?.spell_crit) ?? percentStat(statistics?.melee_crit);
  const haste = hastePercent(statistics);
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
  "ranged",
];

function displayText(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function assignTooltip(tooltip, key, value) {
  if (value == null || value === "") return;
  if (Array.isArray(value) && value.length === 0) return;
  tooltip[key] = value;
}

function tooltipStats(equipped) {
  const stats = [];
  for (const stat of equipped?.stats ?? []) {
    if (stat?.is_equip_bonus) continue;
    const name = displayText(stat?.type?.name);
    const shown = displayText(stat?.display?.display_string);
    const amount = finiteNumber(stat?.value);
    const value = shown || (name && amount != null ? `+${Math.round(amount)} ${name}` : "");
    if (!name || !value) continue;
    stats.push({ name, value });
  }
  return stats;
}

function tooltipSpells(equipped) {
  const spells = [];
  const seen = new Set();
  function add(description, name) {
    if (!description || seen.has(description)) return;
    seen.add(description);
    const spell = {};
    if (name) spell.name = name;
    spell.description = description;
    spells.push(spell);
  }

  for (const spell of equipped?.spells ?? []) {
    add(displayText(spell?.description), displayText(spell?.spell?.name));
  }
  for (const stat of equipped?.stats ?? []) {
    if (!stat?.is_equip_bonus) continue;
    add(displayText(stat?.display?.display_string), "");
  }
  return spells;
}

function tooltipSockets(equipped) {
  const sockets = [];
  for (const socket of equipped?.sockets ?? []) {
    const entry = {};
    const type = displayText(socket?.socket_type?.name);
    const gem = displayText(socket?.item?.name);
    const effect = displayText(socket?.display_string);
    if (type) entry.type = type;
    if (gem) entry.gem = gem;
    if (effect) entry.effect = effect;
    if (Object.keys(entry).length > 0) sockets.push(entry);
  }
  return sockets;
}

function tooltipSet(equipped) {
  const source = equipped?.set;
  if (!source) return null;
  const set = {};
  const name = displayText(source?.item_set?.name);
  if (name) set.name = name;

  const pieces = [];
  for (const piece of source?.items ?? []) {
    const pieceName = displayText(piece?.item?.name);
    if (!pieceName) continue;
    const entry = { name: pieceName };
    if (typeof piece?.is_equipped === "boolean") entry.equipped = piece.is_equipped;
    pieces.push(entry);
  }
  if (pieces.length > 0) set.pieces = pieces;

  const bonuses = [];
  for (const effect of source?.effects ?? []) {
    const description = displayText(effect?.display_string);
    if (!description) continue;
    const bonus = { description };
    const requiredCount = finiteNumber(effect?.required_count);
    if (requiredCount != null) bonus.requiredCount = Math.round(requiredCount);
    if (typeof effect?.is_active === "boolean") bonus.active = effect.is_active;
    bonuses.push(bonus);
  }
  if (bonuses.length > 0) set.bonuses = bonuses;
  return Object.keys(set).length > 0 ? set : null;
}

function tooltipSellPrice(price) {
  if (!price || typeof price !== "object") return null;
  const sellPrice = {};
  const value = finiteNumber(price.value);
  if (value != null) sellPrice.value = Math.round(value);
  const gold = displayText(price.display_strings?.gold);
  const silver = displayText(price.display_strings?.silver);
  const copper = displayText(price.display_strings?.copper);
  if (gold) sellPrice.gold = gold;
  if (silver) sellPrice.silver = silver;
  if (copper) sellPrice.copper = copper;
  return Object.keys(sellPrice).length > 0 ? sellPrice : null;
}

function tooltipWeapon(equipped) {
  const weapon = equipped?.weapon;
  if (!weapon) return {};
  const details = {};
  const min = finiteNumber(weapon.damage?.min_value);
  const max = finiteNumber(weapon.damage?.max_value);
  if (min != null && max != null) details.damage = { min: Math.round(min), max: Math.round(max) };
  const speed = finiteNumber(weapon.attack_speed?.value);
  if (speed != null) details.speed = speed >= 100 ? Math.round(speed / 10) / 100 : Math.round(speed * 100) / 100;
  const dps = finiteNumber(weapon.dps?.value);
  if (dps != null) details.dps = Math.round(dps * 100) / 100;
  return details;
}

function tooltipBase(equipped) {
  const tooltip = {};
  assignTooltip(tooltip, "quality", displayText(equipped?.quality?.name));
  const itemLevel = finiteNumber(equipped?.level?.value);
  if (itemLevel != null) assignTooltip(tooltip, "itemLevel", Math.round(itemLevel));
  assignTooltip(tooltip, "binding", displayText(equipped?.binding?.name));
  assignTooltip(tooltip, "itemClass", displayText(equipped?.item_class?.name));
  if (equipped?.is_subclass_hidden !== true) {
    assignTooltip(tooltip, "itemSubclass", displayText(equipped?.item_subclass?.name));
  }
  const armor = finiteNumber(equipped?.armor?.value);
  if (armor != null && armor > 0) assignTooltip(tooltip, "armor", Math.round(armor));
  assignTooltip(tooltip, "stats", tooltipStats(equipped));
  const weapon = tooltipWeapon(equipped);
  assignTooltip(tooltip, "damage", weapon.damage);
  assignTooltip(tooltip, "speed", weapon.speed);
  assignTooltip(tooltip, "dps", weapon.dps);
  assignTooltip(tooltip, "durability", displayText(equipped?.durability?.display_string));
  const requiredLevel = finiteNumber(equipped?.requirements?.level?.value);
  if (requiredLevel != null) assignTooltip(tooltip, "requiredLevel", Math.round(requiredLevel));
  return tooltip;
}

export function foreverTooltip(equipped) {
  const tooltip = tooltipBase(equipped);
  assignTooltip(tooltip, "set", tooltipSet(equipped));
  const enchant = (equipped?.enchantments ?? [])
    .map((enchantment) => displayText(enchantment?.display_string))
    .filter(Boolean);
  if (enchant.length > 0) assignTooltip(tooltip, "enchant", enchant.join("\n"));
  assignTooltip(tooltip, "sockets", tooltipSockets(equipped));
  assignTooltip(tooltip, "spells", tooltipSpells(equipped));
  const price = equipped?.sell_price;
  const copper = finiteNumber(price);
  assignTooltip(tooltip, "sellPrice", copper != null ? { value: Math.round(copper) } : tooltipSellPrice(price));
  return tooltip;
}

export function midnightTooltip(equipped) {
  const tooltip = tooltipBase(equipped);
  assignTooltip(tooltip, "set", tooltipSet(equipped));
  const enchant = (equipped?.enchantments ?? [])
    .map((enchantment) => displayText(enchantment?.display_string))
    .filter(Boolean);
  if (enchant.length > 0) assignTooltip(tooltip, "enchant", enchant.join("\n"));
  assignTooltip(tooltip, "sockets", tooltipSockets(equipped));
  assignTooltip(tooltip, "spells", tooltipSpells(equipped));
  assignTooltip(tooltip, "sellPrice", tooltipSellPrice(equipped?.sell_price));
  return tooltip;
}

function integerList(values) {
  const ids = [];
  for (const value of values ?? []) {
    const id = finiteNumber(value);
    if (id != null) ids.push(Math.round(id));
  }
  return ids;
}

function mapItems(equipment, game) {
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
    const bonusIds = integerList(equipped?.bonus_list);
    if (bonusIds.length > 0) item.bonusIds = bonusIds;
    const enchantIds = integerList((equipped?.enchantments ?? []).map((enchantment) => enchantment?.enchantment_id));
    if (enchantIds.length > 0) item.enchantIds = enchantIds;
    const gemIds = integerList((equipped?.sockets ?? []).map((socket) => socket?.item?.id));
    if (gemIds.length > 0) item.gemIds = gemIds;
    const craftedStats = integerList((equipped?.modified_crafting_stat ?? []).map((stat) => stat?.id));
    if (craftedStats.length > 0) item.craftedStats = craftedStats;
    const mediaId = finiteNumber(equipped?.media?.id) ?? itemId;
    item.iconId = Math.round(mediaId);
    const tooltip = game === "forever" ? foreverTooltip(equipped) : midnightTooltip(equipped);
    if (Object.keys(tooltip).length > 0) item.tooltip = tooltip;
    found[key] = item;
  }

  const items = {};
  for (const key of slotOrder) {
    if (found[key]) items[key] = found[key];
  }
  return items;
}

function activeTalentLoadout(specializations) {
  const activeName = specializations?.active_specialization?.name;
  const active = (specializations?.specializations ?? [])
    .find((entry) => entry?.specialization?.name === activeName);
  const current = (active?.loadouts ?? []).find((loadout) => loadout?.is_active === true);
  const code = current?.talent_loadout_code;
  return typeof code === "string" && code.length > 0 ? code : null;
}

function mapForeverSpecs(specializations) {
  const groups = specializations?.specialization_groups ?? [];
  const active = groups.find((group) => group?.is_active === true) ?? groups[0] ?? null;
  const trees = [];
  const talents = [];

  for (const tree of active?.specializations ?? []) {
    const name = displayText(tree?.specialization_name) || displayText(tree?.specialization?.name);
    if (!name) continue;
    const spent = finiteNumber(tree?.spent_points);
    const points = spent == null ? 0 : Math.round(spent);
    trees.push({ name, points });

    for (const talent of tree?.talents ?? []) {
      const talentId = finiteNumber(talent?.talent?.id);
      const spellId = finiteNumber(talent?.spell_tooltip?.spell?.id);
      const rank = finiteNumber(talent?.talent_rank);
      if (talentId == null || spellId == null || rank == null) continue;
      talents.push({
        tree: name,
        talentId: Math.round(talentId),
        spellId: Math.round(spellId),
        rank: Math.round(rank),
      });
    }
  }

  let activeSpec = "";
  let best = 0;
  for (const tree of trees) {
    if (tree.points > best) {
      best = tree.points;
      activeSpec = tree.name;
    }
  }

  return {
    activeSpec,
    specs: trees.filter((tree) => tree.points > 0).map((tree) => tree.name),
    foreverTalents: { trees, talents },
  };
}

function professionSkillPoints(entry) {
  const direct = finiteNumber(entry?.skill_points) ?? finiteNumber(entry?.skillPoints);
  if (direct != null) return Math.round(direct);
  let total = 0;
  let found = false;
  for (const tier of entry?.tiers ?? []) {
    const points = finiteNumber(tier?.skill_points) ?? finiteNumber(tier?.skillPoints);
    if (points == null) continue;
    total += points;
    found = true;
  }
  return found ? Math.round(total) : 0;
}

function mapProfessions(payload) {
  const primaries = Array.isArray(payload?.professions?.primaries)
    ? payload.professions.primaries
    : Array.isArray(payload?.primaries)
      ? payload.primaries
      : Array.isArray(payload?.professions)
        ? payload.professions
        : [];
  const professions = [];
  for (const entry of primaries) {
    const name = displayText(entry?.profession?.name) || displayText(entry?.name);
    if (!name) continue;
    professions.push({ name, skillPoints: professionSkillPoints(entry) });
  }
  return professions;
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

export function buildCharacter(summary, equipment, statistics, specializations, media, name, game, region, professions = [], resolvedSlug = null) {
  const className = summary?.character_class?.name ?? "";
  const forever = game === "forever";
  const specInfo = forever ? mapForeverSpecs(specializations) : mapSpecs(specializations, summary);
  const items = mapItems(equipment, game);
  const talentLoadout = forever ? null : activeTalentLoadout(specializations);
  const realmName = summary?.realm?.name;
  const slug = forever
    ? (typeof resolvedSlug === "string" && resolvedSlug.length > 0 ? resolvedSlug : foreverSlug(String(name ?? "")))
    : null;

  return {
    name: forever ? foreverLookupName(summary, name, slug) : (summary?.name ?? name),
    ...(forever ? { characterSlug: slug } : {}),
    level: finiteNumber(summary?.level) == null ? null : Math.round(summary.level),
    race: summary?.race?.name ?? "",
    class: className,
    activeSpec: specInfo.activeSpec,
    specs: specInfo.specs,
    game,
    region,
    ...(typeof realmName === "string" && realmName ? { realm: realmName } : {}),
    ...(talentLoadout ? { talentLoadout } : {}),
    ...(forever ? { foreverTalents: specInfo.foreverTalents, professions } : {}),
    averageItemLevel: averageItemLevel(summary, items),
    items,
    stats: forever
      ? classicStatBlock(statistics)
      : statBlock(statistics, className, specInfo.activeSpec),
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

  const professions = game === "forever"
    ? await loadForeverProfessions(region, path, token, namespace, summary)
    : [];
  const character = buildCharacter(
    summary,
    equipment,
    statistics,
    specializations,
    media,
    name,
    game,
    region,
    professions,
    game === "forever" ? path : null,
  );
  await addItemIcons(character.items, region, game, token);
  return character;
}

async function loadForeverProfessions(region, path, token, namespace, summary) {
  const embedded = mapProfessions(summary);
  if (embedded.length > 0) return embedded;
  try {
    const payload = await profileGet(region, `${path}/professions`, token, { namespace, notFound: "empty" });
    return mapProfessions(payload);
  } catch {
    return [];
  }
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
  if (!character.realm) character.realm = realm;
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
