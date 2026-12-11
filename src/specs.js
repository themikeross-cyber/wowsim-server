import { BlizzardFailure, fetchGameData } from "./character.js";

const specTtlMs = 24 * 60 * 60 * 1000;
const specCache = new Map();
const specRequests = new Map();

const oneHandMain = ["WEAPON", "WEAPONMAINHAND"];
const oneHandOff = ["WEAPON", "WEAPONOFFHAND"];
const twoHand = ["TWOHWEAPON"];
const shield = ["SHIELD"];
const holdable = ["HOLDABLE"];
const ranged = ["RANGED", "RANGEDRIGHT"];
const casterMain = ["WEAPON", "WEAPONMAINHAND", "TWOHWEAPON", "RANGEDRIGHT"];
const casterOff = ["HOLDABLE"];
const hybridMain = ["WEAPON", "WEAPONMAINHAND", "TWOHWEAPON"];
const shieldOff = ["SHIELD", "HOLDABLE"];
const furyMain = ["WEAPON", "WEAPONMAINHAND", "TWOHWEAPON"];
const furyOff = ["WEAPON", "WEAPONOFFHAND", "TWOHWEAPON"];

function rule(mainHand, offHand) {
  return { mainHand, offHand };
}

// Inventory types each spec can equip. Every playable specialization needs an entry.
const weaponRules = {
  "Death Knight|Blood": rule(twoHand, []),
  "Death Knight|Frost": rule(furyMain, oneHandOff),
  "Death Knight|Unholy": rule(twoHand, []),
  "Demon Hunter|Havoc": rule(oneHandMain, oneHandOff),
  "Demon Hunter|Vengeance": rule(oneHandMain, oneHandOff),
  "Demon Hunter|Devourer": rule(oneHandMain, oneHandOff),
  "Druid|Balance": rule(hybridMain, holdable),
  "Druid|Feral": rule(twoHand, []),
  "Druid|Guardian": rule(twoHand, []),
  "Druid|Restoration": rule(hybridMain, holdable),
  "Evoker|Augmentation": rule(hybridMain, holdable),
  "Evoker|Devastation": rule(hybridMain, holdable),
  "Evoker|Preservation": rule(hybridMain, holdable),
  "Hunter|Beast Mastery": rule(ranged, []),
  "Hunter|Marksmanship": rule(ranged, []),
  "Hunter|Survival": rule(twoHand, []),
  "Mage|Arcane": rule(casterMain, casterOff),
  "Mage|Fire": rule(casterMain, casterOff),
  "Mage|Frost": rule(casterMain, casterOff),
  "Monk|Brewmaster": rule(twoHand, []),
  "Monk|Mistweaver": rule(hybridMain, holdable),
  "Monk|Windwalker": rule(oneHandMain, oneHandOff),
  "Paladin|Holy": rule(oneHandMain, shieldOff),
  "Paladin|Protection": rule(oneHandMain, shield),
  "Paladin|Retribution": rule(twoHand, []),
  "Priest|Discipline": rule(casterMain, casterOff),
  "Priest|Holy": rule(casterMain, casterOff),
  "Priest|Shadow": rule(casterMain, casterOff),
  "Rogue|Assassination": rule(oneHandMain, oneHandOff),
  "Rogue|Outlaw": rule(oneHandMain, oneHandOff),
  "Rogue|Subtlety": rule(oneHandMain, oneHandOff),
  "Shaman|Elemental": rule(hybridMain, shieldOff),
  "Shaman|Enhancement": rule(oneHandMain, oneHandOff),
  "Shaman|Restoration": rule(hybridMain, shieldOff),
  "Warlock|Affliction": rule(casterMain, casterOff),
  "Warlock|Demonology": rule(casterMain, casterOff),
  "Warlock|Destruction": rule(casterMain, casterOff),
  "Warrior|Arms": rule(twoHand, []),
  "Warrior|Fury": rule(furyMain, furyOff),
  "Warrior|Protection": rule(oneHandMain, shield),
};

export function weaponRule(className, specName) {
  return weaponRules[`${className}|${specName}`] ?? null;
}

export function specsMissingFromWeaponTable(specializations) {
  const missing = [];
  for (const spec of specializations ?? []) {
    if (!weaponRule(spec?.className, spec?.name)) {
      missing.push({ className: spec?.className, name: spec?.name });
    }
  }
  return missing;
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function text(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function createLimiter(limit) {
  let active = 0;
  const waiting = [];

  function pump() {
    while (active < limit && waiting.length > 0) {
      const run = waiting.shift();
      active += 1;
      run();
    }
  }

  return function limitRun(work) {
    return new Promise((resolve, reject) => {
      waiting.push(() => {
        Promise.resolve()
          .then(work)
          .then(resolve, reject)
          .finally(() => {
            active -= 1;
            pump();
          });
      });
      pump();
    });
  };
}

function mapSpec(payload) {
  const id = finiteNumber(payload?.id);
  const name = text(payload?.name);
  const className = text(payload?.playable_class?.name);
  const primaryStat = text(payload?.primary_stat_type?.name);
  if (id == null || !name || !className || !primaryStat) return null;
  return { id: Math.round(id), name, className, primaryStat };
}

async function loadSpecializations(region) {
  const limitRun = createLimiter(5);
  const namespace = `static-${region}`;
  const fetchData = (path) => limitRun(() => fetchGameData(region, path, namespace));
  const index = await fetchData("/data/wow/playable-specialization/index");
  const listed = index?.character_specializations;
  if (!Array.isArray(listed) || listed.length === 0) throw new BlizzardFailure();

  return Promise.all(listed.map(async (entry) => {
    const id = finiteNumber(entry?.id);
    if (id == null) throw new BlizzardFailure();
    const payload = await fetchData(`/data/wow/playable-specialization/${Math.round(id)}`);
    const spec = mapSpec(payload);
    if (!spec) throw new BlizzardFailure();
    return spec;
  }));
}

function readSpecCache(region) {
  const hit = specCache.get(region);
  if (!hit) return null;
  if (Date.now() >= hit.expiresAt) {
    specCache.delete(region);
    return null;
  }
  return hit.specs;
}

export async function fetchSpecializations(region) {
  const cached = readSpecCache(region);
  if (cached) return cached;
  const existing = specRequests.get(region);
  if (existing) return existing;

  const request = loadSpecializations(region)
    .then((specs) => {
      specCache.set(region, { specs, expiresAt: Date.now() + specTtlMs });
      return specs;
    })
    .finally(() => {
      specRequests.delete(region);
    });
  specRequests.set(region, request);
  return request;
}

export function findSpecialization(specializations, className, specName) {
  return specializations.find((spec) => spec.className === className && spec.name === specName) ?? null;
}
