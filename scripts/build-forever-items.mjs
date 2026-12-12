import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const sources = [
  "https://raw.githubusercontent.com/wowsims/forever/master/assets/database/db.json",
  "https://raw.githubusercontent.com/wowsims/forever/master/assets/database/leftover_db.json",
];

const classNames = {
  1: "Warrior",
  2: "Paladin",
  3: "Hunter",
  4: "Rogue",
  5: "Priest",
  7: "Shaman",
  8: "Mage",
  9: "Warlock",
  11: "Druid",
  ClassWarrior: "Warrior",
  ClassPaladin: "Paladin",
  ClassHunter: "Hunter",
  ClassRogue: "Rogue",
  ClassPriest: "Priest",
  ClassShaman: "Shaman",
  ClassMage: "Mage",
  ClassWarlock: "Warlock",
  ClassDruid: "Druid",
};

const statNames = {
  0: "strength",
  1: "agility",
  2: "stamina",
  3: "intellect",
  4: "healing",
  5: "spellDamage",
  6: "spellDamage",
  7: "spellDamage",
  8: "spellDamage",
  9: "spellDamage",
  10: "spellDamage",
  11: "spellDamage",
  13: "spirit",
  14: "attackPower",
  15: "attackPower",
  16: "attackPower",
  17: "hit",
  18: "crit",
  22: "defense",
  23: "defense",
  24: "defense",
  25: "defense",
  26: "defense",
  27: "armor",
  28: "armor",
};

function number(value) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function itemList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function bestScaling(item) {
  const options = item?.scalingOptions;
  if (!options || typeof options !== "object") return {};
  let best = null;
  for (const option of Object.values(options)) {
    if (!option || typeof option !== "object") continue;
    if (!best || (number(option.ilvl) ?? -1) > (number(best.ilvl) ?? -1)) best = option;
  }
  return best ?? {};
}

function classAllowlist(value) {
  if (!Array.isArray(value)) return [];
  const names = [];
  for (const entry of value) {
    const name = classNames[entry] ?? classNames[String(entry).replace(/\s+/g, "")];
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

function statsOf(scaling) {
  const raw = scaling?.stats;
  if (!raw || typeof raw !== "object") return {};
  const stats = {};
  for (const [key, value] of Object.entries(raw)) {
    const amount = number(value);
    const name = statNames[key];
    if (!name || amount == null || amount === 0) continue;
    stats[name] = (stats[name] ?? 0) + amount;
  }
  return stats;
}

function sourceLabel(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return "";
  const source = sources[0];
  if (!source || typeof source !== "object") return "";
  if (typeof source.quest?.name === "string" && source.quest.name) return source.quest.name;
  if (typeof source.crafted?.name === "string" && source.crafted.name) return source.crafted.name;
  if (typeof source.rep?.name === "string" && source.rep.name) return source.rep.name;
  if (source.drop) return "Drop";
  const key = Object.keys(source)[0];
  if (!key) return "";
  return key.charAt(0).toUpperCase() + key.slice(1);
}

function compactItem(item) {
  const id = number(item?.id);
  const quality = number(item?.quality);
  const type = number(item?.type);
  const name = typeof item?.name === "string" ? item.name.trim() : "";
  if (id == null || id <= 0 || !name || quality == null || quality < 2 || type == null || type < 1 || type > 14) {
    return null;
  }
  const scaling = bestScaling(item);
  const compact = {
    id: Math.round(id),
    name,
    type: Math.round(type),
    reqLvl: Math.max(0, Math.round(number(item.reqLvl) ?? 0)),
    ilvl: Math.max(0, Math.round(number(scaling.ilvl) ?? 0)),
    quality: Math.round(quality),
  };
  if (typeof item.icon === "string" && item.icon.trim()) compact.icon = item.icon.trim();
  for (const field of ["armorType", "weaponType", "handType", "rangedWeaponType"]) {
    const value = number(item[field]);
    if (value != null && value > 0) compact[field] = Math.round(value);
  }
  const allow = classAllowlist(item.classAllowlist);
  if (allow.length > 0) compact.classAllowlist = allow;
  const stats = statsOf(scaling);
  if (Object.keys(stats).length > 0) compact.stats = stats;
  const source = sourceLabel(item.sources);
  if (source) compact.source = source;
  return compact;
}

function prefer(current, next) {
  if (!current) return next;
  if (next.quality !== current.quality) return next.quality > current.quality ? next : current;
  if (next.ilvl !== current.ilvl) return next.ilvl > current.ilvl ? next : current;
  return current;
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to download item database (${response.status})`);
  return response.json();
}

const lists = await Promise.all(sources.map(download));
const byId = new Map();
let seen = 0;
for (const payload of lists) {
  for (const item of itemList(payload)) {
    seen += 1;
    const compact = compactItem(item);
    if (!compact) continue;
    byId.set(compact.id, prefer(byId.get(compact.id), compact));
  }
}

const items = [...byId.values()].sort((left, right) => left.id - right.id);
const destination = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "foreverSimData", "items.json");
await writeFile(destination, JSON.stringify(items));
console.log(`Wrote ${items.length} equippable items from ${seen} records to src/foreverSimData/items.json`);
