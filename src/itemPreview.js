import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isItemSlot } from "./gearCandidates.js";
import { log } from "./logger.js";
import { simcRoleFor } from "./simcProfile.js";
import { listPlayableSpecializations } from "./specs.js";

const previewTtlMs = 60 * 60 * 1000;
const lookupTimeoutMs = 4000;
const previewCacheMax = 500;
const previewCache = new Map();

const simcSlots = new Map([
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
]);

const statNames = {
  str: "Strength",
  strength: "Strength",
  agi: "Agility",
  agility: "Agility",
  int: "Intellect",
  intellect: "Intellect",
  sta: "Stamina",
  stamina: "Stamina",
  crit: "Critical Strike",
  crit_rating: "Critical Strike",
  haste: "Haste",
  haste_rating: "Haste",
  mastery: "Mastery",
  mastery_rating: "Mastery",
  vers: "Versatility",
  versatility: "Versatility",
  versatility_rating: "Versatility",
  leech: "Leech",
  leech_rating: "Leech",
  speed: "Speed",
  speed_rating: "Speed",
  avoidance: "Avoidance",
  avoidance_rating: "Avoidance",
};

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function wholeNumber(value, max) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  if (!Number.isInteger(number) || number < 1 || number > max) return null;
  return number;
}

function queryText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeName(value) {
  return String(value ?? "").trim().toLowerCase().replaceAll("_", " ").replace(/\s+/g, " ");
}

function simcToken(value) {
  return String(value ?? "").trim().toLowerCase().replaceAll(" ", "_");
}

export function simcSlotFor(slot) {
  return simcSlots.get(slot) ?? null;
}

function resolveClassSpec(classText, specText) {
  const specs = listPlayableSpecializations();
  const classKey = classText ? normalizeName(classText) : "";
  const specKey = specText ? normalizeName(specText) : "";
  if (classKey && !specs.some((spec) => normalizeName(spec.className) === classKey)) {
    return { error: "Invalid class" };
  }
  if (specKey && !specs.some((spec) => normalizeName(spec.name) === specKey)) {
    return { error: "Invalid spec" };
  }
  const className = classKey
    ? specs.find((spec) => normalizeName(spec.className) === classKey).className
    : "Mage";
  const specName = specKey
    ? specs.find((spec) => spec.className === className && normalizeName(spec.name) === specKey)?.name
    : "Frost";
  if (!specName || !specs.some((spec) => spec.className === className && spec.name === specName)) {
    return { error: "Invalid spec" };
  }
  return { className, specName };
}

export function clearItemPreviewCache() {
  previewCache.clear();
}

function readPreviewCache(key, now) {
  const hit = previewCache.get(key);
  if (!hit) return null;
  if (now >= hit.expiresAt) {
    previewCache.delete(key);
    return null;
  }
  return hit.value;
}

function storePreviewCache(key, value, expiresAt) {
  if (previewCache.has(key)) previewCache.delete(key);
  previewCache.set(key, { value, expiresAt });
  while (previewCache.size > previewCacheMax) {
    const oldest = previewCache.keys().next().value;
    previewCache.delete(oldest);
  }
}

function namedStat(name, value) {
  const label = statNames[String(name ?? "").trim().toLowerCase()];
  const amount = finiteNumber(value);
  if (!label || amount == null || amount === 0) return null;
  return { name: label, value: amount };
}

function statsFromReport(raw) {
  const stats = [];
  if (Array.isArray(raw)) {
    for (const stat of raw) {
      const named = namedStat(stat?.name ?? stat?.type, stat?.value);
      if (named) stats.push(named);
    }
    return stats;
  }
  if (raw && typeof raw === "object") {
    for (const [name, value] of Object.entries(raw)) {
      const named = namedStat(name, value);
      if (named) stats.push(named);
    }
  }
  return stats;
}

function armorValue(item) {
  const direct = finiteNumber(item?.armor);
  if (direct != null) return direct;
  const stats = item?.stats;
  if (stats && typeof stats === "object" && !Array.isArray(stats)) return finiteNumber(stats.armor);
  return null;
}

function encodedItemId(encoded) {
  if (typeof encoded !== "string") return null;
  const match = encoded.match(/(?:^|[,])id=(\d+)(?:$|[,])/);
  return match ? Number(match[1]) : null;
}

function entryItemId(entry) {
  const id = Number(entry?.id ?? entry?.item_id);
  if (Number.isInteger(id) && id > 0) return id;
  return encodedItemId(entry?.encoded_item);
}

function gearEntries(gear) {
  if (Array.isArray(gear)) {
    return gear.filter((entry) => entry && typeof entry === "object");
  }
  if (gear && typeof gear === "object") {
    return Object.entries(gear)
      .filter(([, entry]) => entry && typeof entry === "object")
      .map(([slot, entry]) => ({ ...entry, slot: entry.slot ?? slot }));
  }
  return [];
}

export function parseSimcItemReport(report, itemId, simcSlot = "head") {
  const players = report?.sim?.players;
  const player = Array.isArray(players) ? players[0] : null;
  const entries = gearEntries(player?.gear);
  const wantedSlot = String(simcSlot ?? "").toLowerCase();
  const slotted = entries.find((entry) => String(entry.slot ?? "").toLowerCase() === wantedSlot);
  const identified = entries.find((entry) => entryItemId(entry) === itemId);
  let item = null;
  if (slotted) {
    const slottedId = entryItemId(slotted);
    if (slottedId == null || slottedId === itemId) item = slotted;
  }
  if (!item) item = identified ?? null;
  if (!item) return null;
  const stats = statsFromReport(item.stats);
  const armor = armorValue(item);
  if (stats.length === 0 && armor == null) return null;
  return {
    armor,
    stats,
    spells: [],
    statsScaled: true,
  };
}

function fallbackPreview(itemId, itemLevel, catalogItem) {
  const stats = Array.isArray(catalogItem?.stats)
    ? catalogItem.stats
      .map((stat) => (typeof stat?.name === "string" && stat.name.trim() ? { name: stat.name.trim() } : null))
      .filter(Boolean)
    : [];
  return {
    itemId,
    itemLevel,
    armor: null,
    stats,
    spells: Array.isArray(catalogItem?.spells) ? catalogItem.spells : [],
    statsScaled: false,
  };
}

async function removeTemp(path) {
  try {
    await rm(path, { force: true });
  } catch {
    // The lookup can fail before simc creates the file.
  }
}

function briefDetail(text) {
  return String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 180);
}

export function itemPreviewProfile({
  itemId,
  itemLevel,
  slot = "head",
  className = "Mage",
  specName = "Frost",
} = {}) {
  const simcSlot = simcSlotFor(slot) ?? "head";
  const role = simcRoleFor(className, specName) ?? "attack";
  return [
    `${simcToken(className)}="Preview"`,
    "level=90",
    `spec=${simcToken(specName)}`,
    `role=${role}`,
    `${simcSlot}=,id=${itemId},ilevel=${itemLevel}`,
    "",
  ].join("\n");
}

export function lookupSimcItem(itemId, itemLevel, context = {}) {
  const slot = context.slot || "head";
  const simcSlot = context.simcSlot || simcSlotFor(slot) || "head";
  const className = context.className || "Mage";
  const specName = context.specName || "Frost";
  const id = randomUUID();
  const profilePath = join(tmpdir(), `wowsim-item-${id}.simc`);
  const jsonPath = join(tmpdir(), `wowsim-item-${id}.json`);
  const profile = itemPreviewProfile({ itemId, itemLevel, slot, className, specName });
  return (async () => {
    await writeFile(profilePath, profile, "utf8");
    await new Promise((resolve, reject) => {
      const child = spawn("simc", [
        profilePath,
        "iterations=0",
        "threads=1",
        `json2=${jsonPath}`,
      ], {
        shell: false,
        windowsHide: true,
      });
      let settled = false;
      let stderr = "";
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(value);
      };
      const timer = setTimeout(() => {
        child.kill();
        finish(reject, new Error("simc item lookup timed out"));
      }, lookupTimeoutMs);
      child.stdout?.on("data", () => {});
      child.stderr?.on("data", (chunk) => {
        if (stderr.length < 400) stderr += chunk.toString();
      });
      child.on("error", (error) => finish(reject, error));
      child.on("close", (code) => {
        if (code === 0) {
          finish(resolve, undefined);
          return;
        }
        if (typeof code === "number") {
          log.warn("items_preview_simc", {
            reason: "exit",
            code,
            detail: briefDetail(stderr),
          });
        }
        finish(reject, new Error("simc item lookup failed"));
      });
    });
    const report = JSON.parse(await readFile(jsonPath, "utf8"));
    const parsed = parseSimcItemReport(report, itemId, simcSlot);
    if (!parsed) {
      log.warn("items_preview_simc", { reason: "unparsed", itemId, slot: simcSlot });
      throw new Error("simc item lookup failed");
    }
    return parsed;
  })().finally(() => Promise.all([removeTemp(profilePath), removeTemp(jsonPath)]));
}

export function parseItemPreviewQuery(query) {
  const source = query ?? {};
  const rawGame = queryText(source.game).toLowerCase();
  const game = rawGame || "midnight";
  if (game !== "midnight") return { error: "Invalid game" };
  const itemId = wholeNumber(source.itemId, 100_000_000);
  if (itemId == null) return { error: "Invalid item" };
  const itemLevel = wholeNumber(source.itemLevel, 1000);
  if (itemLevel == null) return { error: "Invalid item level" };
  const slot = queryText(source.slot) || "head";
  if (!isItemSlot(slot, "midnight")) return { error: "Invalid slot" };
  const classSpec = resolveClassSpec(queryText(source.class), queryText(source.spec));
  if (classSpec.error) return classSpec;
  return { itemId, itemLevel, slot, className: classSpec.className, specName: classSpec.specName };
}

export async function previewMidnightItem({
  itemId,
  itemLevel,
  slot = "head",
  className = "Mage",
  specName = "Frost",
  lookup = lookupSimcItem,
  catalogItem = null,
  now = () => Date.now(),
} = {}) {
  const simcSlot = simcSlotFor(slot) ?? "head";
  const key = `${itemId}:${itemLevel}:${slot}:${className}:${specName}`;
  const at = now();
  const cached = readPreviewCache(key, at);
  if (cached) return cached;
  let preview = fallbackPreview(itemId, itemLevel, catalogItem);
  let scaled = false;
  try {
    const resolved = await lookup(itemId, itemLevel, { slot, simcSlot, className, specName });
    if (resolved?.statsScaled === true && (Array.isArray(resolved.stats) || resolved.armor != null)) {
      preview = {
        itemId,
        itemLevel,
        armor: finiteNumber(resolved.armor),
        stats: Array.isArray(resolved.stats) ? resolved.stats : [],
        spells: Array.isArray(resolved.spells) ? resolved.spells : [],
        statsScaled: true,
      };
      scaled = true;
    }
  } catch {
    preview = fallbackPreview(itemId, itemLevel, catalogItem);
  }
  if (scaled) storePreviewCache(key, preview, at + previewTtlMs);
  return preview;
}

export function handleItemPreview(req, res, deps = {}) {
  const started = Date.now();
  const parsed = parseItemPreviewQuery(req.query ?? {});
  const finish = (status, payload) => {
    log.info("items_preview_request", {
      route: "/api/items/preview",
      status,
      ms: Math.round(Date.now() - started),
      statsScaled: payload?.statsScaled === true,
    });
    res.status(status).json(payload);
  };
  if (parsed.error) {
    finish(400, { error: parsed.error });
    return;
  }
  previewMidnightItem({ ...parsed, ...deps })
    .then((body) => finish(200, body))
    .catch(() => finish(200, fallbackPreview(parsed.itemId, parsed.itemLevel, null)));
}
