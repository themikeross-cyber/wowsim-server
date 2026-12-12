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

const statLabels = {
  armor: "Armor",
  str: "Strength",
  strength: "Strength",
  agi: "Agility",
  agility: "Agility",
  int: "Intellect",
  intellect: "Intellect",
  sta: "Stamina",
  stamina: "Stamina",
  crit: "Critical Strike",
  critrating: "Critical Strike",
  criticalstrike: "Critical Strike",
  haste: "Haste",
  hasterating: "Haste",
  mastery: "Mastery",
  masteryrating: "Mastery",
  vers: "Versatility",
  versatility: "Versatility",
  versatilityrating: "Versatility",
  leech: "Leech",
  leechrating: "Leech",
  speed: "Speed",
  speedrating: "Speed",
  avoidance: "Avoidance",
  avoidancerating: "Avoidance",
};

const encodedStat = /(-?\d+(?:\.\d+)?)(avoidance|mastery|haste|leech|speed|armor|vers|crit|sta|str|int|agi)/gi;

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

function statLabel(name) {
  const key = String(name ?? "").trim().toLowerCase().replace(/[^a-z]/g, "");
  return statLabels[key] ?? null;
}

function parseAmount(value) {
  const amount = Number(String(value ?? "").replace(/,/g, "").trim());
  return Number.isFinite(amount) ? amount : null;
}

function statBag() {
  const stats = [];
  const seen = new Set();
  let armor = null;
  return {
    add(name, rawAmount) {
      const label = statLabel(name);
      const amount = parseAmount(rawAmount);
      if (!label || amount == null || amount === 0 || seen.has(label)) return;
      seen.add(label);
      if (label === "Armor") {
        armor = amount;
        return;
      }
      stats.push({ name: label, value: amount });
    },
    result() {
      if (stats.length === 0 && armor == null) return null;
      return { armor, stats, spells: [], statsScaled: true };
    },
  };
}

function addStatPiece(piece, bag) {
  const labeled = piece.match(/^([A-Za-z][A-Za-z ]+?)\s*[:=]\s*([+-]?[\d,]+(?:\.\d+)?)$/);
  if (labeled) {
    bag.add(labeled[1], labeled[2]);
    return true;
  }
  const named = piece.match(/^[+]?\s*([+-]?[\d,]+(?:\.\d+)?)\s+([A-Za-z][A-Za-z ]+)$/);
  if (named) {
    bag.add(named[2], named[1]);
    return true;
  }
  return false;
}

function addDisplayLine(line, bag) {
  const pieces = line.split(",").map((part) => part.trim()).filter(Boolean);
  if (pieces.length > 1 && pieces.every((piece) => addStatPiece(piece, { add() {} }))) {
    for (const piece of pieces) addStatPiece(piece, bag);
    return;
  }
  addStatPiece(line, bag);
}

function slotComments(profile, simcSlot) {
  const lines = String(profile ?? "").split(/\r?\n/);
  const prefix = `${String(simcSlot ?? "").trim().toLowerCase()}=`;
  if (!prefix || prefix === "=") return "";
  const start = lines.findIndex((line) => line.trim().toLowerCase().startsWith(prefix));
  if (start < 0) return "";
  const comments = [];
  const skipSummary = (line) => /^#\s*gear summary\b/i.test(line) || /^#\s*gear_/i.test(line);
  for (let index = start - 1; index >= 0; index -= 1) {
    const line = lines[index].trim();
    if (!line.startsWith("#") || skipSummary(line)) break;
    comments.unshift(line);
  }
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line || skipSummary(line)) break;
    if (line.startsWith("#")) {
      comments.push(line);
      continue;
    }
    break;
  }
  return comments.join("\n");
}

export function parseSavedGearComments(profile, simcSlot = "head") {
  const comments = slotComments(profile, simcSlot);
  if (!comments) return null;
  const bag = statBag();
  const encoded = comments.match(/(?:^|[\s,])stats=([^\s,#]+)/i);
  if (encoded) {
    encodedStat.lastIndex = 0;
    for (const match of encoded[1].matchAll(encodedStat)) bag.add(match[2], match[1]);
    return bag.result();
  }
  for (const raw of comments.split(/\r?\n/)) addDisplayLine(raw.replace(/^#\s*/, "").trim(), bag);
  return bag.result();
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

function slotSnippet(saveText, simcSlot) {
  const text = String(saveText ?? "");
  const needle = `${String(simcSlot ?? "").toLowerCase()}=`;
  const at = text.toLowerCase().indexOf(needle);
  const start = at < 0 ? 0 : Math.max(0, at - 120);
  return text.slice(start, start + 300).replace(/\s+/g, " ").trim();
}

const maceClasses = new Set(["priest", "druid", "shaman", "evoker"]);

function dummyMainHand(className) {
  const kind = maceClasses.has(String(className ?? "").trim().toLowerCase()) ? "mace_1h" : "sword_1h";
  return `main_hand=dummy,weapon=${kind}_2.60speed_100min_200max`;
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
  const lines = [
    `${simcToken(className)}="Preview"`,
    "level=90",
    `spec=${simcToken(specName)}`,
    `role=${role}`,
    `${simcSlot}=,id=${itemId},ilevel=${itemLevel}`,
  ];
  if (simcSlot !== "main_hand") lines.push(dummyMainHand(className));
  lines.push("");
  return lines.join("\n");
}

export function itemPreviewSimcArgs(profilePath, savePath) {
  return [
    profilePath,
    "iterations=0",
    "threads=1",
    `save=${savePath}`,
    "save_gear_comments=1",
    "use_item_verification=0",
  ];
}

function runSimc(args) {
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const child = spawn("simc", args, { shell: false, windowsHide: true });
    const timer = setTimeout(() => {
      child.kill();
      finish({ code: null, stdout, stderr, error: new Error("simc item lookup timed out") });
    }, lookupTimeoutMs);
    child.stdout?.on("data", (chunk) => {
      if (stdout.length < 20000) stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk) => {
      if (stderr.length < 2000) stderr += chunk.toString();
    });
    child.on("error", (error) => finish({ code: null, stdout, stderr, error }));
    child.on("close", (code) => finish({ code, stdout, stderr, error: null }));
  });
}

function simcFailure(run) {
  if (run.error) return { reason: "spawn" };
  if (typeof run.code === "number" && run.code !== 0) return { reason: "exit", code: run.code };
  return { reason: "unparsed" };
}

export function lookupSimcItem(itemId, itemLevel, context = {}) {
  const slot = context.slot || "head";
  const simcSlot = context.simcSlot || simcSlotFor(slot) || "head";
  const className = context.className || "Mage";
  const specName = context.specName || "Frost";
  const id = randomUUID();
  const profilePath = join(tmpdir(), `wowsim-item-${id}.simc`);
  const savePath = join(tmpdir(), `wowsim-item-${id}.save.simc`);
  const profile = itemPreviewProfile({ itemId, itemLevel, slot, className, specName });
  return (async () => {
    await writeFile(profilePath, profile, "utf8");
    const saved = await runSimc(itemPreviewSimcArgs(profilePath, savePath));
    let saveText = "";
    try {
      saveText = await readFile(savePath, "utf8");
    } catch {
      saveText = "";
    }
    const fromSave = parseSavedGearComments(saveText, simcSlot);
    if (fromSave) return fromSave;
    log.warn("items_preview_simc", {
      method: "save",
      ...simcFailure(saved),
      itemId,
      slot: simcSlot,
      detail: slotSnippet(saveText, simcSlot) || briefDetail(saved.stderr || saved.error?.message),
    });
    throw new Error("simc item lookup failed");
  })().finally(() => Promise.all([removeTemp(profilePath), removeTemp(savePath)]));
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
