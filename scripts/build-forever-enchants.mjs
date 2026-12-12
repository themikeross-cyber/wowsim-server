import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const sources = [
  "https://raw.githubusercontent.com/wowsims/forever/master/assets/database/db.json",
  "https://raw.githubusercontent.com/wowsims/forever/master/assets/database/leftover_db.json",
];

const slotByType = {
  1: "head",
  3: "shoulders",
  4: "back",
  5: "chest",
  6: "wrist",
  7: "hands",
  9: "legs",
  10: "feet",
};

const statLabels = {
  0: "Strength",
  1: "Agility",
  2: "Stamina",
  3: "Intellect",
  4: "Healing",
  5: "Spell Damage",
  6: "Arcane Damage",
  7: "Fire Damage",
  8: "Frost Damage",
  9: "Holy Damage",
  10: "Nature Damage",
  11: "Shadow Damage",
  12: "Spell Penetration",
  13: "Spirit",
  14: "Attack Power",
  15: "Ranged Attack Power",
  16: "Feral Attack Power",
  17: "Hit",
  18: "Crit",
  19: "Haste",
  20: "Armor Penetration",
  21: "Expertise",
  22: "Defense",
  23: "Block",
  24: "Block Value",
  25: "Dodge",
  26: "Parry",
  27: "Armor",
  28: "Bonus Armor",
  29: "Health",
  30: "Mana",
  31: "Mana per 5",
  32: "Arcane Resistance",
  33: "Fire Resistance",
  34: "Frost Resistance",
  35: "Nature Resistance",
  36: "Shadow Resistance",
  37: "Physical Damage",
  38: "Armor",
  39: "Health per 5",
};

const percentLabels = {
  4: "Dodge",
  12: "Melee Hit",
  13: "Spell Hit",
  14: "Melee Crit",
  15: "Spell Crit",
  16: "Block",
  20: "Melee Haste",
  21: "Ranged Haste",
  22: "Spell Haste",
  24: "Ranged Hit",
  25: "Ranged Crit",
};

function amount(value) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed !== 0 ? parsed : 0;
}

function signed(value, label) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value} ${label}`;
}

function summaryOf(enchant) {
  const parts = [];
  const stats = Array.isArray(enchant.stats) ? enchant.stats : [];
  for (let index = 0; index < stats.length; index += 1) {
    const value = amount(stats[index]);
    const label = statLabels[index];
    if (!value || !label) continue;
    parts.push(signed(value, label));
  }
  const damage = amount(enchant.weaponDamage);
  if (damage) parts.push(signed(damage, "Weapon Damage"));
  const percents = Array.isArray(enchant.pseudoStats) ? enchant.pseudoStats : [];
  const haste = [20, 21, 22].map((index) => amount(percents[index]));
  const sharedHaste = haste[0] && haste.every((value) => value === haste[0]);
  for (const [index, label] of Object.entries(percentLabels)) {
    if (sharedHaste && ["20", "21", "22"].includes(index)) continue;
    const value = amount(percents[Number(index)]);
    if (value) parts.push(`${value > 0 ? "+" : ""}${value}% ${label}`);
  }
  if (sharedHaste) parts.push(`${haste[0] > 0 ? "+" : ""}${haste[0]}% Haste`);
  if (parts.length > 0) return parts.join(", ");
  if (enchant.procKind === 1) return "Combat proc";
  if (enchant.procKind === 2) return "Absorption or healing proc";
  return String(enchant.name ?? "").replace(/^Enchant (?:2H Weapon|Weapon|Shield|Off-Hand|Chest|Bracer|Cloak|Boots|Gloves|Head|Legs|Shoulder) - /i, "");
}

function slotsFor(enchant) {
  const slots = new Set();
  const primary = slotByType[enchant.type];
  if (primary) slots.add(primary);
  for (const extra of enchant.extraTypes ?? []) {
    const slot = slotByType[extra];
    if (slot) slots.add(slot);
  }
  if (enchant.type === 14) slots.add("ranged");
  if (enchant.type === 13) {
    const name = String(enchant.name ?? "");
    const twoHand = enchant.enchantType === 1 || /^Enchant 2H Weapon\b/i.test(name);
    const shield = enchant.enchantType === 2 || /^Enchant Shield\b/i.test(name);
    const offHand = enchant.enchantType === 5 || /^Enchant Off-Hand\b/i.test(name);
    const staff = enchant.enchantType === 4 || /^Enchant Staff\b/i.test(name);
    if (twoHand || staff) slots.add("mainHand");
    else if (shield || offHand) slots.add("offHand");
    else {
      slots.add("mainHand");
      slots.add("offHand");
    }
  }
  return [...slots];
}

function restrictionFor(enchant, slot) {
  const name = String(enchant.name ?? "");
  if (slot === "ranged") return "ranged";
  if (enchant.enchantType === 1 || /^Enchant 2H Weapon\b/i.test(name)) return "2H weapon";
  if (enchant.enchantType === 4 || /^Enchant Staff\b/i.test(name)) return "staff";
  if (enchant.enchantType === 2 || /^Enchant Shield\b/i.test(name)) return "shield";
  if (enchant.enchantType === 5 || /^Enchant Off-Hand\b/i.test(name)) return "off-hand";
  return "";
}

function record(enchant, slot) {
  const row = {
    enchantId: Math.round(enchant.effectId),
    name: String(enchant.name).trim(),
    slot,
    summary: summaryOf(enchant),
  };
  const restriction = restrictionFor(enchant, slot);
  if (restriction) row.restriction = restriction;
  return row;
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to download enchant database (${response.status})`);
  return response.json();
}

const payloads = await Promise.all(sources.map(download));
const seen = new Set();
const enchants = [];
for (const payload of payloads) {
  for (const enchant of payload?.enchants ?? []) {
    const effectId = Number(enchant?.effectId);
    const name = typeof enchant?.name === "string" ? enchant.name.trim() : "";
    if (!Number.isInteger(effectId) || effectId <= 0 || !name) continue;
    for (const slot of slotsFor(enchant)) {
      const key = `${effectId}:${slot}:${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      enchants.push(record({ ...enchant, name, effectId }, slot));
    }
  }
}

enchants.sort((left, right) => left.slot.localeCompare(right.slot, "en")
  || left.name.localeCompare(right.name, "en")
  || left.enchantId - right.enchantId);

const destination = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "foreverSimData", "enchants.json");
await writeFile(destination, JSON.stringify(enchants));
console.log(`Wrote ${enchants.length} Classic enchants to src/foreverSimData/enchants.json`);
