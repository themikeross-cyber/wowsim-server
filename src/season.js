import { BlizzardFailure } from "./character.js";

// Midnight Season 2 upgrade tracks.
// Warcraft Wiki / Method Season 2 chart:
// https://app.hideboost.com/blog/wow-midnight-gearing-guide
export const raidName = "The Venomous Abyss";
export const trackMax = 334;
export const raidBonusMax = 344;

export const upgradeTracks = {
  Veteran: [279, 282, 285, 289, 292, 295],
  Champion: [292, 295, 298, 302, 305, 308],
  Hero: [305, 308, 311, 315, 318, 321],
  Myth: [318, 321, 324, 328, 331, 334],
};

const trackLevels = [...new Set(Object.values(upgradeTracks).flat())].sort((a, b) => a - b);

export function normalizeInstanceName(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function text(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

export function levelOptions(equippedItemLevel, canReach344 = false) {
  if (typeof equippedItemLevel !== "number" || !Number.isFinite(equippedItemLevel)) return [];
  const options = new Set();
  for (const level of trackLevels) {
    if (level >= equippedItemLevel && level <= trackMax) options.add(level);
  }
  if (canReach344 && raidBonusMax >= equippedItemLevel) options.add(raidBonusMax);
  options.add(equippedItemLevel);
  return [...options].sort((a, b) => a - b);
}

export function canReachRaidBonus(instanceName, encounterIndex, encounterCount, isRaid = false) {
  const namedRaid = normalizeInstanceName(instanceName) === normalizeInstanceName(raidName);
  if (!isRaid && !namedRaid) return false;
  if (!Number.isInteger(encounterCount) || encounterCount < 1) return false;
  if (!Number.isInteger(encounterIndex) || encounterIndex < 0) return false;
  return encounterIndex >= encounterCount - 2;
}

export async function fetchCurrentDungeonNames(region, fetchData) {
  const namespace = `dynamic-${region}`;
  const index = await fetchData("/data/wow/mythic-keystone/season/index", namespace);
  const seasonId = finiteNumber(index?.current_season?.id);
  if (seasonId == null) throw new BlizzardFailure();

  const season = await fetchData(`/data/wow/mythic-keystone/season/${Math.round(seasonId)}`, namespace);
  const listed = season?.dungeons;
  if (!Array.isArray(listed) || listed.length === 0) throw new BlizzardFailure();

  const names = await Promise.all(listed.map(async (entry) => {
    const id = finiteNumber(entry?.id);
    if (id == null) throw new BlizzardFailure();
    const dungeon = await fetchData(`/data/wow/mythic-keystone/dungeon/${Math.round(id)}`, namespace);
    const name = text(dungeon?.name);
    if (!name) throw new BlizzardFailure();
    return name;
  }));
  return names;
}
