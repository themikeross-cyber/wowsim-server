import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const foreverEnchants = JSON.parse(readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "foreverSimData", "enchants.json"),
  "utf8",
));

const rings = [
  { enchantId: 7965, name: "Amani Mastery", summary: "Mastery" },
  { enchantId: 7967, name: "Eyes of the Eagle", summary: "+2% critical damage and healing" },
  { enchantId: 7997, name: "Nature's Fury", summary: "Critical Strike" },
  { enchantId: 7995, name: "Nature's Wrath", summary: "Critical Strike" },
  { enchantId: 8025, name: "Silvermoon's Alacrity", summary: "Haste" },
  { enchantId: 8027, name: "Silvermoon's Tenacity", summary: "Versatility" },
  { enchantId: 8021, name: "Thalassian Haste", summary: "Haste" },
  { enchantId: 8023, name: "Thalassian Versatility", summary: "Versatility" },
  { enchantId: 7969, name: "Zul'jin's Mastery", summary: "Mastery" },
];

const weapons = [
  { enchantId: 8039, name: "Acuity of the Ren'dorei", summary: "Primary stat" },
  { enchantId: 8041, name: "Arcane Mastery", summary: "Mastery" },
  { enchantId: 7983, name: "Berserker's Rage", summary: "Haste" },
  { enchantId: 8037, name: "Flames of the Sin'dorei", summary: "Fire damage" },
  { enchantId: 7981, name: "Jan'alai's Precision", summary: "Critical Strike" },
  { enchantId: 8689, name: "Rite of the Hash'ey", summary: "Random secondary stat, favors your highest above 80% health" },
  { enchantId: 7979, name: "Strength of Halazzi", summary: "Damage over time" },
  { enchantId: 8009, name: "Worldsoul Aegis", summary: "Damage taken can grant a barrier that erupts" },
  { enchantId: 8007, name: "Worldsoul Cradle", summary: "Healing can grant the target a barrier" },
  { enchantId: 8011, name: "Worldsoul Tenacity", summary: "Versatility" },
];

const rangedWeapons = [
  { enchantId: 8615, name: "Farstrider's Hawkeye", summary: "Ranged weapon stat proc" },
  { enchantId: 8613, name: "Smuggler's Lynxeye", summary: "Ranged weapon stat proc" },
];

function byName(left, right) {
  return left.name.localeCompare(right.name, "en") || left.enchantId - right.enchantId;
}

const midnightEnchants = {
  head: [
    { enchantId: 7989, name: "Blessing of Speed", summary: "Speed" },
    { enchantId: 7991, name: "Empowered Blessing of Speed", summary: "Speed" },
    { enchantId: 7961, name: "Empowered Hex of Leeching", summary: "Leech" },
    { enchantId: 8017, name: "Empowered Rune of Avoidance", summary: "Avoidance" },
    { enchantId: 7959, name: "Hex of Leeching", summary: "Leech" },
    { enchantId: 8015, name: "Rune of Avoidance", summary: "Avoidance" },
  ],
  shoulders: [
    { enchantId: 7973, name: "Akil'zon's Swiftness", summary: "Speed" },
    { enchantId: 8001, name: "Amirdrassil's Grace", summary: "Avoidance" },
    { enchantId: 7971, name: "Flight of the Eagle", summary: "Speed" },
    { enchantId: 7999, name: "Nature's Grace", summary: "Avoidance" },
    { enchantId: 8031, name: "Silvermoon's Mending", summary: "Leech" },
    { enchantId: 8029, name: "Thalassian Recovery", summary: "Leech" },
  ],
  chest: [
    { enchantId: 8013, name: "Mark of the Magister", summary: "Intellect" },
    { enchantId: 7957, name: "Mark of Nalorakk", summary: "Strength and Stamina" },
    { enchantId: 7985, name: "Mark of the Rootwarden", summary: "Agility and Speed" },
    { enchantId: 7987, name: "Mark of the Worldsoul", summary: "Primary stat" },
  ],
  legs: [
    { enchantId: 7937, name: "Arcanoweave Spellthread", summary: "Intellect and mana" },
    { enchantId: 8163, name: "Blood Knight's Armor Kit", summary: "Agility or Strength and Armor" },
    { enchantId: 7939, name: "Bright Linen Spellthread", summary: "Intellect" },
    { enchantId: 8159, name: "Forest Hunter's Armor Kit", summary: "Agility or Strength and Stamina" },
    { enchantId: 7935, name: "Sunfire Silk Spellthread", summary: "Intellect and Stamina" },
    { enchantId: 8161, name: "Thalassian Scout Armor Kit", summary: "Agility or Strength" },
  ],
  feet: [
    { enchantId: 8019, name: "Farstrider's Hunt", summary: "Speed and Stamina" },
    { enchantId: 7963, name: "Lynx's Dexterity", summary: "Avoidance and Stamina" },
    { enchantId: 7993, name: "Shaladrassil's Roots", summary: "Leech and Stamina" },
  ],
  ring1: rings,
  ring2: rings,
  mainHand: [...weapons, ...rangedWeapons],
  offHand: weapons,
};

for (const rows of Object.values(midnightEnchants)) rows.sort(byName);

function publicEnchant(row) {
  return { enchantId: row.enchantId, name: row.name, summary: row.summary };
}

export function listEnchantsForSlot(game, slot) {
  const world = String(game ?? "").trim().toLowerCase();
  const name = String(slot ?? "").trim();
  if (world === "forever") {
    return foreverEnchants.filter((row) => row.slot === name).map(publicEnchant);
  }
  if (world === "midnight") return (midnightEnchants[name] ?? []).map(publicEnchant);
  return [];
}

export function readEnchantQuery(source, isSlot) {
  const query = source ?? {};
  const rawGame = typeof query.game === "string" ? query.game.trim().toLowerCase() : "";
  const game = rawGame || "midnight";
  const slot = typeof query.slot === "string" ? query.slot.trim() : "";
  if (game !== "midnight" && game !== "forever") return { status: 400, body: { error: "Invalid game" } };
  if (typeof isSlot !== "function" || !isSlot(slot, game)) return { status: 400, body: { error: "Invalid slot" } };
  return { status: 200, body: { game, slot, enchants: listEnchantsForSlot(game, slot) } };
}
