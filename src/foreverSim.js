import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "foreverSimData");
const talents = JSON.parse(readFileSync(join(dataDir, "talents.json"), "utf8"));
const specCatalog = JSON.parse(readFileSync(join(dataDir, "specs.json"), "utf8"));

const engineVersion = "1.0.38";
const iterations = 3000;
const simTimeoutMs = 180 * 1000;
const equipmentSlots = [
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

const races = {
  human: "RaceHuman",
  gnome: "RaceGnome",
  dwarf: "RaceDwarf",
  "night elf": "RaceNightElf",
  orc: "RaceOrc",
  undead: "RaceUndead",
  tauren: "RaceTauren",
  troll: "RaceTroll",
  "blood elf": "RaceBloodElf",
  "high order skyborne": "RaceHighOrderSkyborne",
  "windshaper skyborne": "RaceWindshaperSkyborne",
};

const classes = {
  Warrior: "ClassWarrior",
  Paladin: "ClassPaladin",
  Hunter: "ClassHunter",
  Rogue: "ClassRogue",
  Priest: "ClassPriest",
  Shaman: "ClassShaman",
  Mage: "ClassMage",
  Warlock: "ClassWarlock",
  Druid: "ClassDruid",
};

const professions = {
  alchemy: "Alchemy",
  blacksmithing: "Blacksmithing",
  enchanting: "Enchanting",
  engineering: "Engineering",
  herbalism: "Herbalism",
  inscription: "Inscription",
  leatherworking: "Leatherworking",
  mining: "Mining",
  skinning: "Skinning",
  tailoring: "Tailoring",
};

const raidBuffs = {
  arcaneIntellect: true,
  prayerOfSpirit: true,
  markOfTheWild: true,
  powerWordFortitude: true,
  moonkinAura: true,
  strengthOfEarthTotem: 1,
  graceOfAirTotem: 1,
  battleShout: 1,
  leaderOfThePack: true,
  windfuryTotem: true,
  trueshotAura: true,
};

const partyBuffs = {
  manaSpringTotem: "TristateEffectImproved",
  manaTideTotems: 1,
};

const individualBuffs = {
  greaterBlessingOfKings: true,
  greaterBlessingOfMight: 1,
  greaterBlessingOfWisdom: 1,
};

const debuffs = {
  curseOfElements: true,
  judgementOfWisdom: true,
  faerieFire: true,
  sunderArmor: true,
  exposeArmor: true,
};

const raidTarget = {
  id: 31146,
  name: "Raid Target",
  level: 63,
  mobType: "MobTypeDragonkin",
  stats: [
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 320, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 54, 0, 0, 3731, 0, 1428900,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  minBaseDamage: 2601,
  damageSpread: 0.5,
  swingSpeed: 2,
  parryHaste: true,
  canCrush: true,
};

const damageKeys = [
  "damage",
  "resistedDamage",
  "piercedDamage",
  "critDamage",
  "resistedCritDamage",
  "piercedCritDamage",
  "tickDamage",
  "resistedTickDamage",
  "piercedTickDamage",
  "critTickDamage",
  "resistedCritTickDamage",
  "piercedCritTickDamage",
  "glanceDamage",
  "glanceBlockDamage",
  "crushDamage",
  "blockDamage",
  "blockedCritDamage",
];
const healingKeys = ["healing", "critHealing", "shielding"];

const rotationCache = new Map();
let cachedVersion;
let pendingVersion;

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function rotationFor(id) {
  if (!rotationCache.has(id)) {
    rotationCache.set(id, readJson(join(dataDir, "rotations", `${id}.json`)));
  }
  return rotationCache.get(id);
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function sameName(left, right) {
  return String(left ?? "").trim().toLowerCase() === String(right ?? "").trim().toLowerCase();
}

export function wowsimBin() {
  const configured = process.env.WOWSIM_BIN;
  return typeof configured === "string" && configured.trim() ? configured.trim() : "wowsimcli";
}

export function listForeverSpecs() {
  return Object.entries(specCatalog).flatMap(([className, specs]) => specs.flatMap((spec) => {
    const rotationIds = [spec.rotation, spec.twoHandRotation].filter(Boolean);
    return rotationIds.map((rotationId) => ({
      className,
      name: spec.name,
      rotationId,
      rotation: rotationFor(rotationId),
    }));
  }));
}

export function buildTalentsString(character) {
  const trees = talents[character?.class];
  if (!trees) return "";
  const known = character?.foreverTalents?.talents ?? [];
  const parts = trees.map((tree) => tree.talents.map((talent) => {
    const found = known.find((entry) => sameName(entry?.tree, tree.name)
      && (entry?.talentId === talent.definitionId || entry?.spellId === talent.spellId));
    const rank = found ? Math.min(talent.maxPoints, Math.max(0, Math.round(found.rank))) : 0;
    return String(rank);
  }).join("").replace(/0+$/g, ""));
  return parts.join("-").replace(/-+$/g, "");
}

function chooseSpec(matches, character) {
  if (matches.length === 1) return matches[0];
  const bear = matches.find((spec) => spec.name === "Feral Bear");
  const cat = matches.find((spec) => spec.name === "Feral Cat");
  if (bear && cat) return character?.items?.offHand?.itemId == null ? bear : cat;
  return matches[0];
}

export function selectForeverSpec(character) {
  const options = specCatalog[character?.class] ?? [];
  if (options.length === 0) return null;
  let bestName = "";
  let bestPoints = 0;
  for (const tree of character?.foreverTalents?.trees ?? []) {
    const points = finiteNumber(tree?.points) ?? 0;
    if (points > bestPoints) {
      bestPoints = points;
      bestName = typeof tree?.name === "string" ? tree.name : "";
    }
  }
  const matches = bestName
    ? options.filter((spec) => sameName(spec.tree, bestName))
    : [];
  return chooseSpec(matches.length > 0 ? matches : [options[0]], character);
}

function equipmentItem(item) {
  if (!item || finiteNumber(item.itemId) == null) return {};
  const enchant = Array.isArray(item.enchantIds) ? item.enchantIds.find((id) => finiteNumber(id) != null) : null;
  const equipped = { id: Math.round(item.itemId) };
  if (enchant != null) equipped.enchant = Math.round(enchant);
  return equipped;
}

function swapEntries(swaps) {
  if (swaps == null) return [];
  const list = Array.isArray(swaps) ? swaps : [swaps];
  return list.filter((swap) => swap && swap.slot);
}

export function mapEquipment(items, swaps = null) {
  const replacements = new Map(swapEntries(swaps).map((swap) => [swap.slot, swap]));
  return equipmentSlots.map((slot) => {
    const swap = replacements.get(slot);
    if (swap) {
      const equipped = { id: swap.itemId };
      if (Object.hasOwn(swap, "enchantId") && swap.enchantId !== undefined) {
        if (Number.isInteger(swap.enchantId) && swap.enchantId > 0) equipped.enchant = swap.enchantId;
        return equipped;
      }
      const carried = equipmentItem(items?.[slot]).enchant;
      if (carried != null) equipped.enchant = carried;
      return equipped;
    }
    return equipmentItem(items?.[slot]);
  });
}

function characterWithSwaps(character, swaps) {
  const list = swapEntries(swaps);
  if (list.length === 0) return character;
  const items = { ...character?.items };
  for (const swap of list) items[swap.slot] = { itemId: swap.itemId };
  return { ...character, items };
}

function professionFields(character) {
  const learned = (character?.professions ?? [])
    .map((entry) => ({
      name: professions[String(entry?.name ?? "").trim().toLowerCase()],
      rank: finiteNumber(entry?.skillPoints),
    }))
    .filter((entry) => entry.name);
  const fields = {};
  if (learned[0]) {
    fields.profession1 = learned[0].name;
    if (learned[0].rank != null) fields.prof1Rank = Math.round(learned[0].rank);
  }
  if (learned[1]) {
    fields.profession2 = learned[1].name;
    if (learned[1].rank != null) fields.prof2Rank = Math.round(learned[1].rank);
  }
  return fields;
}

export function buildForeverRequest(character, swaps = null) {
  const equipped = characterWithSwaps(character, swaps);
  const spec = selectForeverSpec(equipped);
  if (!spec) {
    const error = new Error("Sim failed");
    error.safeMessage = "Sim failed";
    throw error;
  }
  const rotationId = spec.twoHandRotation && equipped?.items?.offHand?.itemId == null
    ? spec.twoHandRotation
    : spec.rotation;
  const raceName = String(character?.race ?? "").trim().toLowerCase();
  const player = {
    name: character?.name || "Player",
    race: races[raceName] ?? "RaceHuman",
    class: classes[character?.class] ?? "ClassUnknown",
    equipment: { items: mapEquipment(character?.items, swaps) },
    buffs: individualBuffs,
    talentsString: buildTalentsString(character),
    rotation: rotationFor(rotationId),
    reactionTimeMs: 150,
    reactionTimeMaxMs: 350,
    channelClipDelayMs: 100,
    channelClipDelayMaxMs: 250,
    distanceFromTarget: 20,
    ...professionFields(character),
    [spec.field]: spec.options,
  };

  return {
    spec: spec.name,
    request: {
      raid: {
        parties: [
          { players: [player], buffs: partyBuffs },
          {},
          {},
          {},
          {},
        ],
        buffs: raidBuffs,
        debuffs,
      },
      encounter: {
        duration: 180,
        durationVariation: 5,
        executeProportion20: 0.2,
        executeProportion35: 0.35,
        targets: [raidTarget],
      },
      simOptions: {
        iterations,
        randomSeed: 1,
      },
      type: "SimTypeIndividual",
    },
  };
}

export function parseForeverProgress(text) {
  const matches = [...String(text ?? "").matchAll(/Sim Progress:\s*(\d+)\s*\/\s*(\d+)/g)];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1];
  const current = Number(last[1]);
  const total = Number(last[2]);
  if (!Number.isFinite(current) || !Number.isFinite(total) || total <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((current / total) * 100)));
}

function sumFields(target, keys) {
  let total = 0;
  for (const key of keys) {
    const value = finiteNumber(target?.[key]);
    if (value != null) total += value;
  }
  return total;
}

function actionName(action) {
  if (typeof action?.name === "string" && action.name) return action.name;
  const id = action?.id ?? {};
  if (typeof id.name === "string" && id.name) return id.name;
  if (id.spellId != null) return `Spell ${id.spellId}`;
  if (id.itemId != null) return `Item ${id.itemId}`;
  if (id.otherId) return String(id.otherId);
  return "Unknown";
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

export function parseForeverResult(report, spec) {
  if (report?.error?.message) return null;
  const player = report?.raidMetrics?.parties?.[0]?.players?.[0];
  const dps = finiteNumber(player?.dps?.avg);
  const dpsError = finiteNumber(player?.dps?.stdev);
  if (dps == null || dpsError == null) return null;
  const hps = finiteNumber(player?.hps?.avg) ?? 0;
  const iterationsDone = finiteNumber(report?.iterationsDone);
  const fightLength = finiteNumber(report?.avgIterationDuration);
  const seconds = fightLength != null && fightLength > 0 ? fightLength : 1;
  const rows = [];
  for (const action of player?.actions ?? []) {
    const targets = action?.targets ?? [];
    const damage = targets.reduce((sum, target) => sum + sumFields(target, damageKeys), 0);
    const healing = targets.reduce((sum, target) => sum + sumFields(target, healingKeys), 0);
    if (damage <= 0 && healing <= 0) continue;
    const healingRate = healing / seconds;
    const damageRate = damage / seconds;
    if (healing > damage) rows.push({ name: actionName(action), kind: "hps", rate: healingRate });
    else rows.push({ name: actionName(action), kind: "dps", rate: damageRate });
  }
  const damageTotal = rows.filter((row) => row.kind === "dps").reduce((sum, row) => sum + row.rate, 0);
  const healingTotal = rows.filter((row) => row.kind === "hps").reduce((sum, row) => sum + row.rate, 0);
  const breakdown = rows
    .sort((left, right) => right.rate - left.rate)
    .slice(0, 8)
    .map((row) => {
      const total = row.kind === "hps" ? healingTotal : damageTotal;
      const entry = {
        name: row.name,
        percent: total > 0 ? round2((row.rate / total) * 100) : 0,
      };
      entry[row.kind] = round2(row.rate);
      return entry;
    });
  const secondsOom = finiteNumber(player?.secondsOomAvg) ?? 0;
  return {
    dps,
    dpsError,
    hps,
    iterations: iterationsDone == null ? null : Math.round(iterationsDone),
    fightLength,
    engine: "wowsims",
    engineVersion,
    spec: spec ?? "",
    breakdown,
    secondsOom,
  };
}

async function removeTemp(path) {
  try {
    await rm(path, { force: true });
  } catch {
    // The process may still be exiting. The job still reports a safe error.
  }
}

export function runForeverSim(request, onProgress) {
  const id = randomUUID();
  const inPath = join(tmpdir(), `wowsim-forever-${id}.json`);
  const outPath = join(tmpdir(), `wowsim-forever-${id}-out.json`);
  return (async () => {
    await writeFile(inPath, JSON.stringify(request), "utf8");
    await new Promise((resolve, reject) => {
      const child = spawn(wowsimBin(), [
        "sim",
        "--infile",
        inPath,
        "--outfile",
        outPath,
        "--verbose",
      ], { shell: false, windowsHide: true });
      let settled = false;
      let pending = "";
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(value);
      };
      const timer = setTimeout(() => {
        child.kill();
        const error = new Error("Sim timed out");
        error.timedOut = true;
        finish(reject, error);
      }, simTimeoutMs);
      const takeProgress = (chunk) => {
        pending = `${pending}${chunk}`.slice(-400);
        const progress = parseForeverProgress(pending);
        if (progress != null) onProgress?.(progress);
      };
      child.stdout.on("data", takeProgress);
      child.stderr.on("data", takeProgress);
      child.on("error", () => finish(reject, new Error("Sim failed")));
      child.on("close", (code) => {
        if (code === 0) finish(resolve, undefined);
        else finish(reject, new Error("Sim failed"));
      });
    });
    return JSON.parse(await readFile(outPath, "utf8"));
  })().finally(() => Promise.all([removeTemp(inPath), removeTemp(outPath)]));
}

export function getWowsimVersion() {
  if (cachedVersion !== undefined) return Promise.resolve(cachedVersion);
  if (!pendingVersion) {
    pendingVersion = new Promise((resolve) => {
      execFile(wowsimBin(), ["version"], { timeout: 5000, windowsHide: true }, (error, stdout) => {
        if (error) {
          resolve(null);
          return;
        }
        const version = String(stdout ?? "").trim().split(/\s+/)[0] || null;
        resolve(version);
      });
    }).then((version) => {
      if (version !== null) cachedVersion = version;
      return version;
    }).finally(() => {
      pendingVersion = null;
    });
  }
  return pendingVersion;
}
