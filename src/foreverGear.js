import { readFileSync } from "node:fs";
import { listEnchantsForSlot } from "./enchants.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const armorRank = { 1: 1, 2: 2, 3: 3, 4: 4 };
const dualWield = new Set(["Warrior", "Rogue", "Hunter"]);
const shieldClasses = new Set(["Warrior", "Paladin", "Shaman"]);
const holdableClasses = new Set(["Warrior", "Paladin", "Rogue", "Priest", "Shaman", "Mage", "Warlock", "Druid"]);
const casterClasses = new Set(["Mage", "Priest", "Warlock"]);
const casterSpecs = new Set(["holy", "restoration", "discipline", "elemental", "balance"]);
const tankSpecs = new Set(["protection", "guardian"]);

const classSkills = {
  Warrior: ["axe", "2haxe", "mace", "2hmace", "sword", "2hsword", "polearm", "staff", "dagger", "fist", "bow", "crossbow", "gun", "thrown", "shield"],
  Paladin: ["axe", "2haxe", "mace", "2hmace", "sword", "2hsword", "polearm", "shield", "libram"],
  Hunter: ["axe", "2haxe", "sword", "2hsword", "dagger", "fist", "polearm", "staff", "bow", "crossbow", "gun", "thrown"],
  Rogue: ["sword", "mace", "dagger", "fist", "bow", "crossbow", "gun", "thrown"],
  Priest: ["mace", "staff", "dagger", "wand"],
  Shaman: ["axe", "2haxe", "mace", "2hmace", "dagger", "fist", "staff", "shield", "totem"],
  Mage: ["sword", "dagger", "staff", "wand"],
  Warlock: ["sword", "dagger", "staff", "wand"],
  Druid: ["mace", "2hmace", "dagger", "fist", "staff", "idol"],
};

const preferredStats = {
  caster: new Set(["intellect", "spellDamage", "healing", "spirit"]),
  melee: new Set(["strength", "agility", "attackPower", "crit", "hit"]),
  tank: new Set(["defense", "stamina", "armor", "strength"]),
};

const opposingStats = {
  caster: new Set(["strength", "agility", "attackPower"]),
  melee: new Set(["intellect", "spellDamage", "healing", "spirit"]),
  tank: new Set(["intellect", "spellDamage", "healing", "spirit"]),
};

const slotTypes = {
  head: 1,
  neck: 2,
  shoulders: 3,
  back: 4,
  chest: 5,
  wrist: 6,
  hands: 7,
  waist: 8,
  legs: 9,
  feet: 10,
  ring1: 11,
  ring2: 11,
  trinket1: 12,
  trinket2: 12,
  mainHand: 13,
  offHand: 13,
  ranged: 14,
};

const armorSlots = new Set(["head", "shoulders", "chest", "wrist", "hands", "waist", "legs", "feet", "back"]);

let cachedItems = null;

function number(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function foreverIconUrl(icon) {
  if (typeof icon !== "string" || !icon.trim()) return "";
  return `https://wow.zamimg.com/images/wow/icons/large/${icon.trim()}.jpg`;
}

export function loadForeverItems() {
  if (cachedItems) return cachedItems;
  const path = join(dirname(fileURLToPath(import.meta.url)), "foreverSimData", "items.json");
  const parsed = JSON.parse(readFileSync(path, "utf8"));
  cachedItems = Array.isArray(parsed) ? parsed : [];
  return cachedItems;
}

export function foreverLevelWindow(level) {
  const value = number(level) ?? 1;
  return {
    min: Math.max(1, value - 5),
    max: Math.min(60, value + 10),
  };
}

export function foreverGateLevel(item) {
  const required = number(item?.reqLvl);
  if (required != null && required > 0) return required;
  const ilvl = number(item?.ilvl);
  if (ilvl != null && ilvl > 0) return Math.min(60, ilvl);
  return 0;
}

function skillKey(item) {
  if (item?.type === 14) {
    return {
      1: "bow",
      2: "crossbow",
      3: "gun",
      4: "thrown",
      5: "wand",
      6: "idol",
      7: "libram",
      8: "totem",
    }[item.rangedWeaponType] ?? "";
  }
  const twoHand = item?.handType === 4 || item?.weaponType === 6 || item?.weaponType === 8;
  switch (item?.weaponType) {
    case 1: return twoHand ? "2haxe" : "axe";
    case 2: return "dagger";
    case 3: return "fist";
    case 4: return twoHand ? "2hmace" : "mace";
    case 5: return "offhand";
    case 6: return "polearm";
    case 7: return "shield";
    case 8: return "staff";
    case 9: return twoHand ? "2hsword" : "sword";
    default: return "";
  }
}

function classCanLearn(className, skill) {
  if (!skill || skill === "offhand") return skill === "offhand";
  return (classSkills[className] ?? []).includes(skill);
}

export function maxArmorType(className, level) {
  const value = number(level) ?? 1;
  if (className === "Warrior" || className === "Paladin") return value >= 40 ? 4 : 3;
  if (className === "Hunter" || className === "Shaman") return value >= 40 ? 3 : 2;
  if (className === "Rogue" || className === "Druid") return 2;
  return 1;
}

function canWearArmor(item, className, level, slot) {
  if (!armorSlots.has(slot)) return true;
  const armorType = number(item.armorType) ?? 0;
  if (armorType === 0) return true;
  const rank = armorRank[armorType];
  if (!rank) return false;
  return rank <= armorRank[maxArmorType(className, level)];
}

function classAllowed(item, className) {
  const allow = item.classAllowlist;
  if (!Array.isArray(allow) || allow.length === 0) return true;
  return allow.some((name) => String(name).toLowerCase() === String(className).toLowerCase());
}

function fitsHand(item, slot, className) {
  if (item.type !== 13) return slot === "ranged" && item.type === 14;
  const skill = skillKey(item);
  if (slot === "mainHand") {
    if (skill === "shield" || skill === "offhand" || item.handType === 3) return false;
    return classCanLearn(className, skill);
  }
  if (slot !== "offHand") return false;
  if (skill === "shield") return shieldClasses.has(className);
  if (skill === "offhand") return holdableClasses.has(className);
  if (item.handType === 4 || skill === "polearm" || skill === "staff") return false;
  if (!dualWield.has(className)) return false;
  return classCanLearn(className, skill);
}

export function canEquipForeverItem(item, { slot, className, level }) {
  if (!item || item.type !== slotTypes[slot]) return false;
  const quality = number(item.quality);
  if (quality == null || quality < 2) return false;
  if (!classAllowed(item, className)) return false;
  const gate = foreverGateLevel(item);
  const window = foreverLevelWindow(level);
  if (gate < window.min || gate > window.max) return false;
  if (!canWearArmor(item, className, level, slot)) return false;
  if (slot === "mainHand" || slot === "offHand" || slot === "ranged") {
    if (slot === "ranged") return classCanLearn(className, skillKey(item));
    return fitsHand(item, slot, className);
  }
  return true;
}

function foreverRole(className, specName) {
  const spec = String(specName ?? "").trim().toLowerCase();
  if (tankSpecs.has(spec) && (className === "Warrior" || className === "Paladin" || className === "Druid")) {
    return "tank";
  }
  if (casterClasses.has(className) || casterSpecs.has(spec)) return "caster";
  return "melee";
}

function prefersWeapon(item, className, specName) {
  if (item.type !== 13 && item.type !== 14) return false;
  const spec = String(specName ?? "").trim().toLowerCase();
  const skill = skillKey(item);
  const twoHand = item.handType === 4 || skill === "polearm" || skill === "staff";
  if ((className === "Warrior" && spec === "arms") || (className === "Paladin" && spec === "retribution")) {
    return twoHand && skill !== "staff";
  }
  if (className === "Hunter" && (spec === "beast mastery" || spec === "marksmanship")) {
    return item.type === 14 && skill !== "thrown";
  }
  if (className === "Warrior" && spec === "protection") return skill === "shield" || (!twoHand && skill !== "staff");
  if (className === "Mage" || className === "Warlock" || className === "Priest") {
    return skill === "staff" || skill === "wand" || skill === "sword" || skill === "dagger" || skill === "offhand";
  }
  return classCanLearn(className, skill);
}

export function foreverRecommended(item, { className, specName, level }) {
  const role = foreverRole(className, specName);
  const names = Object.keys(item.stats ?? {});
  const preferred = names.some((name) => preferredStats[role].has(name));
  const opposing = names.some((name) => opposingStats[role].has(name));
  if (opposing && !preferred) return false;
  if (preferred) return true;
  if (names.length > 0) return false;
  if (armorSlots.has(slotOf(item)) && item.armorType) return item.armorType === maxArmorType(className, level);
  return prefersWeapon(item, className, specName);
}

function slotOf(item) {
  const found = Object.entries(slotTypes).find(([, type]) => type === item.type);
  return found ? found[0] : "";
}

function rankScore(item, context) {
  const armorType = number(item.armorType) ?? 0;
  const maxArmor = maxArmorType(context.className, context.level);
  const armor = armorType === 0 ? 0 : armorType === maxArmor ? 2 : 1;
  const weapon = prefersWeapon(item, context.className, context.specName) ? 1 : 0;
  return { armor, weapon, ilvl: number(item.ilvl) ?? 0, quality: number(item.quality) ?? 0 };
}

function equippedField(character, slot, field) {
  const value = number(character?.items?.[slot]?.[field]);
  if (value != null) return Math.round(value);
  const tooltip = number(character?.items?.[slot]?.tooltip?.[field]);
  return tooltip == null ? null : Math.round(tooltip);
}

export function selectForeverCandidates({ character, slot, catalog = null }) {
  const className = character?.class ?? "";
  const level = number(character?.level);
  const items = catalog ?? loadForeverItems();
  const equippedItemId = number(character?.items?.[slot]?.itemId);
  const equipped = {
    itemId: equippedItemId == null ? null : Math.round(equippedItemId),
    itemLevel: equippedField(character, slot, "itemLevel"),
    requiredLevel: equippedField(character, slot, "requiredLevel"),
  };
  if (level == null) {
    return { slot, game: "forever", equipped, candidates: [], enchants: listEnchantsForSlot("forever", slot) };
  }

  const context = { className, specName: character?.activeSpec ?? "", level };
  const candidates = [];
  for (const item of items) {
    if (equipped.itemId != null && item.id === equipped.itemId) continue;
    if (!canEquipForeverItem(item, { slot, className, level })) continue;
    const recommended = foreverRecommended(item, context);
    candidates.push({
      itemId: item.id,
      name: item.name,
      iconUrl: foreverIconUrl(item.icon),
      quality: number(item.quality) ?? 0,
      requiredLevel: foreverGateLevel(item),
      itemLevel: number(item.ilvl) ?? 0,
      source: typeof item.source === "string" ? item.source : "",
      stats: item.stats ?? {},
      recommended,
      rank: rankScore(item, context),
    });
  }

  candidates.sort((left, right) => {
    if (left.recommended !== right.recommended) return left.recommended ? -1 : 1;
    if (left.rank.armor !== right.rank.armor) return right.rank.armor - left.rank.armor;
    if (left.rank.weapon !== right.rank.weapon) return right.rank.weapon - left.rank.weapon;
    if (left.rank.ilvl !== right.rank.ilvl) return right.rank.ilvl - left.rank.ilvl;
    if (left.rank.quality !== right.rank.quality) return right.rank.quality - left.rank.quality;
    return left.name.localeCompare(right.name, "en");
  });

  return {
    slot,
    game: "forever",
    equipped,
    candidates: candidates.map(({ rank, ...candidate }) => candidate),
    enchants: listEnchantsForSlot("forever", slot),
  };
}
