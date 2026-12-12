const slots = [
  ["head", "head"],
  ["neck", "neck"],
  ["shoulders", "shoulder"],
  ["back", "back"],
  ["chest", "chest"],
  ["wrist", "wrist"],
  ["hands", "hands"],
  ["waist", "waist"],
  ["legs", "legs"],
  ["feet", "feet"],
  ["ring1", "finger1"],
  ["ring2", "finger2"],
  ["trinket1", "trinket1"],
  ["trinket2", "trinket2"],
  ["mainHand", "main_hand"],
  ["offHand", "off_hand"],
];

const roles = {
  Blood: "tank",
  Unholy: "attack",
  Havoc: "attack",
  Vengeance: "tank",
  Devourer: "spell",
  Balance: "spell",
  Feral: "attack",
  Guardian: "tank",
  Restoration: "heal",
  Devastation: "spell",
  Preservation: "heal",
  Augmentation: "spell",
  "Beast Mastery": "attack",
  Marksmanship: "attack",
  Survival: "attack",
  Arcane: "spell",
  Fire: "spell",
  Brewmaster: "tank",
  Mistweaver: "heal",
  Windwalker: "attack",
  Discipline: "heal",
  Holy: "heal",
  Shadow: "spell",
  Protection: "tank",
  Retribution: "attack",
  Assassination: "attack",
  Outlaw: "attack",
  Subtlety: "attack",
  Elemental: "spell",
  Enhancement: "attack",
  Affliction: "spell",
  Demonology: "spell",
  Destruction: "spell",
  Arms: "attack",
  Fury: "attack",
};

export class SimcProfileError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "SimcProfileError";
    this.status = status;
  }
}

function simcToken(value) {
  const lower = String(value ?? "").toLowerCase().replaceAll(" ", "_");
  let token = "";
  for (const char of lower) {
    const code = char.codePointAt(0);
    const keep = (code >= 48 && code <= 57)
      || (code >= 97 && code <= 122)
      || char === "%"
      || char === "+"
      || char === "."
      || char === "_";
    if (keep || code > 127) token += char;
  }
  if (token.endsWith("_")) token = token.slice(0, -1);
  return token;
}

export function simcRoleFor(className, specName) {
  if (specName === "Frost" && className === "Mage") return "spell";
  if (specName === "Frost" && className === "Death Knight") return "attack";
  return roles[specName] ?? null;
}

function roleFor(className, specName) {
  return simcRoleFor(className, specName) ?? "attack";
}

function itemLine(slot, item) {
  const parts = [`${slot}=`, `id=${item.itemId}`];
  if (item.bonusIds?.length) parts.push(`bonus_id=${item.bonusIds.join("/")}`);
  if (item.enchantIds?.length) parts.push(`enchant_id=${item.enchantIds.join("/")}`);
  if (item.gemIds?.length) parts.push(`gem_id=${item.gemIds.join("/")}`);
  const crafted = item.craftedStats?.length > 0;
  const bonusIdsCoverLevel = item.bonusIds?.length > 0;
  if (crafted && !bonusIdsCoverLevel && item.itemLevel != null) {
    parts.push(`ilevel=${item.itemLevel}`);
  }
  if (crafted) parts.push(`crafted_stats=${item.craftedStats.join("/")}`);
  return parts.join(",");
}

function positiveIds(values) {
  if (!Array.isArray(values)) return [];
  return values.filter((id) => Number.isInteger(id) && id > 0);
}

function carriedEnchantId(swap, equipped) {
  if (Object.hasOwn(swap, "enchantId") && swap.enchantId !== undefined) {
    return Number.isInteger(swap.enchantId) && swap.enchantId > 0 ? swap.enchantId : null;
  }
  return positiveIds(equipped?.enchantIds)[0] ?? null;
}

function swappedItemLine(slot, swap, equipped) {
  const parts = [`${slot}=`, `id=${swap.itemId}`];
  if (swap.itemLevel != null) parts.push(`ilevel=${swap.itemLevel}`);
  const enchantId = carriedEnchantId(swap, equipped);
  if (enchantId != null) parts.push(`enchant_id=${enchantId}`);
  if (!Object.hasOwn(swap, "enchantId") || swap.enchantId === undefined) {
    const gems = positiveIds(equipped?.gemIds);
    if (gems.length > 0) parts.push(`gem_id=${gems.join("/")}`);
  }
  return parts.join(",");
}

function swapEntries(swaps) {
  if (swaps == null) return [];
  const list = Array.isArray(swaps) ? swaps : [swaps];
  return list.filter((swap) => swap && swap.slot);
}

export function buildSimcProfile(character, swaps = null) {
  if (character?.game === "forever") {
    throw new SimcProfileError("SimulationCraft profiles are retail only", 400);
  }

  const talents = character?.talentLoadout;
  if (typeof talents !== "string" || talents.length === 0) {
    throw new SimcProfileError("Missing talent loadout", 502);
  }

  const lines = [
    `${simcToken(character.class)}="${character.name}"`,
    `level=${character.level}`,
    `race=${simcToken(character.race)}`,
    `region=${simcToken(character.region)}`,
    `server=${simcToken(character.realm)}`,
    `role=${roleFor(character.class, character.activeSpec)}`,
    `spec=${simcToken(character.activeSpec)}`,
    `talents=${talents}`,
  ];

  const replacements = new Map(swapEntries(swaps).map((swap) => [swap.slot, swap]));
  for (const [key, slot] of slots) {
    const swap = replacements.get(key);
    if (swap) {
      lines.push(swappedItemLine(slot, swap, character.items?.[key]));
      continue;
    }
    const item = character.items?.[key];
    if (!item || item.itemId == null) continue;
    lines.push(itemLine(slot, item));
  }

  return `${lines.join("\n")}\n`;
}
