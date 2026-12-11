const strippedCharacters = /[\u0000-\u001F\u007F\u2028\u2029\u202A-\u202E\u2066-\u2069]/g;

export const characterContextLimits = {
  name: 40,
  realm: 48,
  className: 32,
  specName: 40,
  race: 24,
  statLabel: 24,
  statValue: 24,
  stats: 16,
  equipped: 20,
  slot: 24,
  itemName: 80,
  quality: 16,
  enchant: 60,
  gem: 40,
  gemCount: 4,
  fightStyle: 32,
  durationText: 16,
  levelMin: 1,
  levelMax: 90,
  itemLevelMin: 1,
  itemLevelMax: 9999,
  dpsMax: 99999999,
  durationMax: 36000,
  targetsMin: 1,
  targetsMax: 40,
};

const scalarFields = [
  ["name", characterContextLimits.name],
  ["realm", characterContextLimits.realm],
  ["className", characterContextLimits.className],
  ["specName", characterContextLimits.specName],
  ["race", characterContextLimits.race],
];

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function sanitizeCharacterText(value, maxLength) {
  if (typeof value !== "string" || maxLength < 1) return null;
  const cleaned = value
    .replace(strippedCharacters, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : null;
}

function integerInRange(value, min, max) {
  if (typeof value !== "number" || !Number.isInteger(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

function decimalInRange(value, min, max) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

function cleanStatValue(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || Math.abs(value) > 1e7) return null;
    if (Number.isInteger(value)) return value;
    return Math.round(value * 100) / 100;
  }
  return sanitizeCharacterText(value, characterContextLimits.statValue);
}

function cleanStats(value) {
  if (!isPlainObject(value)) return null;
  const stats = {};
  for (const key of Object.keys(value)) {
    if (Object.keys(stats).length >= characterContextLimits.stats) break;
    const label = sanitizeCharacterText(key, characterContextLimits.statLabel);
    if (!label || Object.hasOwn(stats, label)) continue;
    const statValue = cleanStatValue(value[key]);
    if (statValue == null) continue;
    stats[label] = statValue;
  }
  return Object.keys(stats).length > 0 ? stats : null;
}

function cleanList(value, itemMax, count) {
  if (typeof value === "string") {
    return sanitizeCharacterText(value, itemMax) ?? "none";
  }
  if (!Array.isArray(value)) return null;
  const parts = [];
  for (const entry of value) {
    if (parts.length >= count) break;
    const text = sanitizeCharacterText(entry, itemMax);
    if (text) parts.push(text);
  }
  return parts.length > 0 ? parts.join(", ") : "none";
}

function cleanEquippedItem(value) {
  if (!isPlainObject(value)) return null;
  const item = {};
  const slot = sanitizeCharacterText(value.slot, characterContextLimits.slot);
  const name = sanitizeCharacterText(value.name, characterContextLimits.itemName);
  const quality = sanitizeCharacterText(value.quality, characterContextLimits.quality);
  const itemLevel = integerInRange(
    value.itemLevel,
    characterContextLimits.itemLevelMin,
    characterContextLimits.itemLevelMax,
  );
  if (slot) item.slot = slot;
  if (name) item.name = name;
  if (itemLevel != null) item.itemLevel = itemLevel;
  if (quality) item.quality = quality;
  if (Object.hasOwn(value, "enchants")) {
    const enchants = cleanList(value.enchants, characterContextLimits.enchant, characterContextLimits.gemCount);
    if (enchants) item.enchants = enchants;
  }
  if (Object.hasOwn(value, "gems")) {
    const gems = cleanList(value.gems, characterContextLimits.gem, characterContextLimits.gemCount);
    if (gems) item.gems = gems;
  }
  return Object.keys(item).length > 0 ? item : null;
}

function cleanEquipped(value) {
  if (!Array.isArray(value)) return null;
  const equipped = [];
  for (const entry of value) {
    if (equipped.length >= characterContextLimits.equipped) break;
    const item = cleanEquippedItem(entry);
    if (item) equipped.push(item);
  }
  return equipped.length > 0 ? equipped : null;
}

function cleanSim(value) {
  if (!isPlainObject(value)) return null;
  const sim = {};
  const dps = decimalInRange(value.dps, 0, characterContextLimits.dpsMax);
  const fightStyle = sanitizeCharacterText(value.fightStyle, characterContextLimits.fightStyle);
  const targets = integerInRange(value.targets, characterContextLimits.targetsMin, characterContextLimits.targetsMax);
  if (dps != null) sim.dps = dps;
  if (fightStyle) sim.fightStyle = fightStyle;
  if (typeof value.duration === "number") {
    const duration = decimalInRange(value.duration, 1, characterContextLimits.durationMax);
    if (duration != null) sim.duration = duration;
  } else if (typeof value.duration === "string") {
    const duration = sanitizeCharacterText(value.duration, characterContextLimits.durationText);
    if (duration) sim.duration = duration;
  }
  if (targets != null) sim.targets = targets;
  return Object.keys(sim).length > 0 ? sim : null;
}

export function sanitizeCharacterContext(value) {
  if (!isPlainObject(value)) return null;

  const character = {};
  for (const [field, maxLength] of scalarFields) {
    const text = sanitizeCharacterText(value[field], maxLength);
    if (text) character[field] = text;
  }

  const region = sanitizeCharacterText(value.region, 8)?.toLowerCase() ?? null;
  const game = sanitizeCharacterText(value.game, 16)?.toLowerCase() ?? null;
  if (region === "us" || region === "eu") character.region = region;
  if (game === "midnight" || game === "forever") character.game = game;

  const level = integerInRange(value.level, characterContextLimits.levelMin, characterContextLimits.levelMax);
  const itemLevel = integerInRange(
    value.itemLevel,
    characterContextLimits.itemLevelMin,
    characterContextLimits.itemLevelMax,
  );
  if (level != null) character.level = level;
  if (itemLevel != null) character.itemLevel = itemLevel;

  const stats = cleanStats(value.stats);
  const equipped = cleanEquipped(value.equipped);
  const sim = cleanSim(value.sim);
  if (stats) character.stats = stats;
  if (equipped) character.equipped = equipped;
  if (sim) character.sim = sim;

  return Object.keys(character).length > 0 ? character : null;
}

export function worldLabel(game) {
  if (game === "midnight") return "Retail Midnight";
  if (game === "forever") return "WoW Forever";
  return "";
}

export function buildRetrievalQuery(question, character, game) {
  if (!character?.className && !character?.specName) return question;
  const parts = [question];
  if (character.className) parts.push(character.className);
  if (character.specName) parts.push(character.specName);
  const world = worldLabel(game);
  if (world) parts.push(world);
  return parts.join(" ");
}

function formatAmount(value) {
  if (typeof value !== "number") return String(value);
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100);
}

export function formatCharacterBlock(character) {
  const lines = ["<loaded_character_data>"];
  for (const field of ["name", "realm", "region", "game", "level", "className", "specName", "race", "itemLevel"]) {
    if (character[field] != null) lines.push(`${field}: ${formatAmount(character[field])}`);
  }
  if (character.stats) {
    lines.push("stats:");
    for (const [label, statValue] of Object.entries(character.stats)) {
      lines.push(`- ${label}: ${formatAmount(statValue)}`);
    }
  }
  if (character.equipped) {
    lines.push("equipped:");
    for (const item of character.equipped) {
      const bits = [];
      for (const field of ["slot", "name", "itemLevel", "quality", "enchants", "gems"]) {
        if (item[field] != null) bits.push(`${field}: ${formatAmount(item[field])}`);
      }
      lines.push(`- ${bits.join("; ")}`);
    }
  }
  if (character.sim) {
    lines.push("sim:");
    for (const field of ["dps", "fightStyle", "duration", "targets"]) {
      if (character.sim[field] != null) lines.push(`- ${field}: ${formatAmount(character.sim[field])}`);
    }
  }
  lines.push("</loaded_character_data>");
  return lines.join("\n");
}
