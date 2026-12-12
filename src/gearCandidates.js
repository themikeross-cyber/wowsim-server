import { listEnchantsForSlot } from "./enchants.js";
import { levelOptions } from "./season.js";
import { weaponRule } from "./specs.js";

const level90Message = "Gear swap is available for level 90 characters";

const itemSlots = new Set([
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
]);

const armorSlots = new Set([
  "head",
  "shoulders",
  "chest",
  "wrist",
  "hands",
  "waist",
  "legs",
  "feet",
]);

const slotInventoryTypes = {
  head: ["HEAD"],
  neck: ["NECK"],
  shoulders: ["SHOULDER"],
  back: ["CLOAK"],
  chest: ["CHEST", "ROBE"],
  wrist: ["WRIST"],
  hands: ["HAND", "HANDS"],
  waist: ["WAIST"],
  legs: ["LEGS"],
  feet: ["FEET"],
  ring1: ["FINGER"],
  ring2: ["FINGER"],
  trinket1: ["TRINKET"],
  trinket2: ["TRINKET"],
};

const armorByClass = {
  "Death Knight": "Plate",
  "Demon Hunter": "Leather",
  Druid: "Leather",
  Evoker: "Mail",
  Hunter: "Mail",
  Mage: "Cloth",
  Monk: "Leather",
  Paladin: "Plate",
  Priest: "Cloth",
  Rogue: "Leather",
  Shaman: "Mail",
  Warlock: "Cloth",
  Warrior: "Plate",
};

export function isItemSlot(slot, game = "midnight") {
  if (itemSlots.has(slot)) return true;
  return game === "forever" && slot === "ranged";
}

function sameText(left, right) {
  return String(left ?? "").trim().toLowerCase() === String(right ?? "").trim().toLowerCase();
}

function inventoryTypesFor(slot, className, specName) {
  if (slot === "mainHand" || slot === "offHand") {
    const rule = weaponRule(className, specName);
    if (!rule) return [];
    return rule[slot] ?? [];
  }
  return slotInventoryTypes[slot] ?? [];
}

function primaryMatches(item, primaryStat) {
  const stats = item.primaryStats ?? [];
  if (stats.length === 0) return true;
  if (!primaryStat) return false;
  return stats.some((stat) => sameText(stat, primaryStat));
}

function classAllowed(item, className) {
  const classes = item.playableClasses;
  if (!Array.isArray(classes) || classes.length === 0) return true;
  return classes.some((name) => sameText(name, className));
}

function canEquip(item, { slot, className, specName }) {
  const inventoryType = String(item.inventoryType ?? "").trim().toUpperCase();
  if (!inventoryTypesFor(slot, className, specName).includes(inventoryType)) return false;
  if (armorSlots.has(slot)) {
    const expected = armorByClass[className];
    if (!expected) return false;
    if (!sameText(item.itemClass, "Armor")) return false;
    if (!sameText(item.itemSubclass, expected)) return false;
  }
  if (!classAllowed(item, className)) return false;
  return true;
}

function isRecommended(item, primaryStat) {
  return primaryMatches(item, primaryStat);
}

function finiteBaseLevel(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

function statsMatchLevel(baseItemLevel, itemLevel) {
  return Boolean(baseItemLevel && itemLevel && baseItemLevel === itemLevel);
}

function compareCandidates(a, b) {
  const instance = a.source.instance.localeCompare(b.source.instance, "en");
  if (instance !== 0) return instance;
  const index = a.source.encounterIndex - b.source.encounterIndex;
  if (index !== 0) return index;
  const encounter = a.source.encounter.localeCompare(b.source.encounter, "en");
  if (encounter !== 0) return encounter;
  return a.name.localeCompare(b.name, "en");
}

export function selectGearCandidates({ character, slot, catalog = [], spec = null }) {
  if (typeof character?.level !== "number" || character.level < 90) {
    return {
      slot,
      game: "midnight",
      candidates: [],
      enchants: listEnchantsForSlot("midnight", slot),
      message: level90Message,
    };
  }

  const equippedItem = character.items?.[slot] ?? null;
  const equippedLevel = typeof equippedItem?.itemLevel === "number"
    ? equippedItem.itemLevel
    : typeof character.averageItemLevel === "number"
      ? character.averageItemLevel
      : null;
  const equippedItemId = typeof equippedItem?.itemId === "number" ? equippedItem.itemId : null;
  const candidates = [];

  for (const item of catalog) {
    if (equippedItemId != null && item.id === equippedItemId) continue;
    if (!canEquip(item, {
      slot,
      className: character.class,
      specName: character.activeSpec,
    })) continue;
    const options = levelOptions(equippedLevel, item.canReach344 === true);
    if (options.length === 0) continue;
    candidates.push({
      itemId: item.id,
      name: item.name,
      iconUrl: item.iconUrl ?? null,
      source: {
        instance: item.source.instance,
        encounter: item.source.encounter,
        encounterIndex: item.source.encounterIndex,
      },
      levelOptions: options,
      recommended: isRecommended(item, spec?.primaryStat),
      quality: typeof item.quality === "string" ? item.quality : "",
      stats: Array.isArray(item.stats) ? item.stats : [],
      armor: typeof item.armor === "number" && Number.isFinite(item.armor) ? item.armor : null,
      spells: Array.isArray(item.spells) ? item.spells : [],
      itemSubclass: item.itemSubclass ?? "",
      baseItemLevel: finiteBaseLevel(item.baseItemLevel),
      statsScaled: statsMatchLevel(item.baseItemLevel, equippedLevel),
    });
  }

  candidates.sort((left, right) => {
    if (left.recommended !== right.recommended) return left.recommended ? -1 : 1;
    return compareCandidates(left, right);
  });
  return {
    slot,
    game: "midnight",
    equipped: { itemId: equippedItemId, itemLevel: equippedLevel },
    candidates,
    enchants: listEnchantsForSlot("midnight", slot),
  };
}
