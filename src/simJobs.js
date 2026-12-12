import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BlizzardFailure, CharacterNotFound, fetchCharacter, validateCharacterQuery } from "./character.js";
import { isItemSlot } from "./gearCandidates.js";
import { buildForeverRequest, parseForeverResult, runForeverSim } from "./foreverSim.js";
import { buildSimcProfile, SimcProfileError } from "./simcProfile.js";

const waitingLimit = 5;
const reuseMs = 10 * 60 * 1000;
const expireMs = 30 * 60 * 1000;
const simTimeoutMs = 120 * 1000;

export class SimQueueFullError extends Error {
  constructor() {
    super("Sim queue is full, try again shortly");
    this.name = "SimQueueFullError";
    this.status = 429;
  }
}

class SimTimeoutError extends Error {
  constructor() {
    super("Sim timed out");
    this.name = "SimTimeoutError";
  }
}

function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function parseProgress(text) {
  const matches = [...String(text ?? "").matchAll(/(\d+)\s*\/\s*(\d+)/g)];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1];
  const current = Number(last[1]);
  const total = Number(last[2]);
  if (!Number.isFinite(current) || !Number.isFinite(total) || total <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((current / total) * 100)));
}

export function parseSimcReport(report) {
  const players = report?.sim?.players;
  const player = Array.isArray(players) ? players[0] : null;
  const dps = player?.collected_data?.dps;
  const mean = finiteNumber(dps?.mean);
  const dpsError = finiteNumber(dps?.mean_std_dev);
  if (mean == null || dpsError == null) return null;
  const iterations = finiteNumber(report?.sim?.options?.iterations) ?? finiteNumber(dps?.count);
  const fightLength = finiteNumber(player?.collected_data?.fight_length?.mean);
  const version = report?.version;
  return {
    dps: mean,
    dpsError,
    iterations: iterations == null ? null : Math.round(iterations),
    fightLength,
    simcVersion: typeof version === "string" && version ? version : null,
  };
}

function safeJobError(error) {
  if (error instanceof CharacterNotFound) return "Character not found";
  if (error instanceof BlizzardFailure) return "Blizzard request failed";
  if (error instanceof SimcProfileError && error.message === "Missing talent loadout") {
    return "Missing talent loadout";
  }
  if (error instanceof SimTimeoutError || error?.timedOut) return "Sim timed out";
  return "Sim failed";
}

function swapList(swaps) {
  if (swaps == null) return [];
  return Array.isArray(swaps) ? swaps.filter((swap) => swap) : [swaps];
}

export function simSwapKey(swaps) {
  const list = swapList(swaps);
  if (list.length === 0) return "baseline";
  return [...list]
    .sort((left, right) => String(left.slot).localeCompare(String(right.slot), "en"))
    .map((swap) => {
      const level = `${swap.slot}:${swap.itemId}:${swap.itemLevel ?? ""}`;
      if (!Object.hasOwn(swap, "enchantId") || swap.enchantId === undefined) return level;
      return `${level}:${swap.enchantId == null ? "none" : swap.enchantId}`;
    })
    .join(",");
}

function characterKey(region, realm, name, game, swaps) {
  return `${game}\n${region}\n${realm}\n${name}`.toLowerCase() + `\n${simSwapKey(swaps)}`;
}

export function normalizeSimSwap(swap, game) {
  if (swap == null) return { swap: null };
  if (typeof swap !== "object" || Array.isArray(swap)) return { error: "Invalid swap" };
  const slot = typeof swap.slot === "string" ? swap.slot.trim() : "";
  if (!isItemSlot(slot, game)) return { error: "Invalid swap slot" };
  if (!Number.isInteger(swap.itemId) || swap.itemId <= 0) return { error: "Invalid swap item" };
  const enchant = {};
  if (Object.hasOwn(swap, "enchantId") && swap.enchantId !== undefined) {
    if (swap.enchantId === null) enchant.enchantId = null;
    else if (!Number.isInteger(swap.enchantId) || swap.enchantId <= 0) return { error: "Invalid swap enchant" };
    else enchant.enchantId = swap.enchantId;
  }
  const normalized = { slot, itemId: swap.itemId, ...enchant };
  if (swap.itemLevel == null) return { swap: normalized };
  if (!Number.isInteger(swap.itemLevel) || swap.itemLevel < 1 || swap.itemLevel > 1000) {
    return { error: "Invalid swap item level" };
  }
  normalized.itemLevel = swap.itemLevel;
  return { swap: normalized };
}

export function normalizeSimSwaps(swaps, game) {
  if (swaps == null) return { swaps: [] };
  if (!Array.isArray(swaps)) return { error: "Invalid swaps" };
  const normalized = [];
  const seen = new Set();
  for (const entry of swaps) {
    const parsed = normalizeSimSwap(entry, game);
    if (parsed.error) return { error: parsed.error };
    if (!parsed.swap) return { error: "Invalid swap" };
    if (seen.has(parsed.swap.slot)) return { error: "Duplicate swap slot" };
    seen.add(parsed.swap.slot);
    normalized.push(parsed.swap);
  }
  normalized.sort((left, right) => left.slot.localeCompare(right.slot, "en"));
  return { swaps: normalized };
}

export function validateSimPost(body) {
  const source = body ?? {};
  const region = typeof source.region === "string" ? source.region.trim().toLowerCase() : "";
  const realm = typeof source.realm === "string" ? source.realm.trim() : "";
  const name = typeof source.name === "string" ? source.name.trim() : "";
  const rawGame = typeof source.game === "string" ? source.game.trim().toLowerCase() : "";
  const game = rawGame || "midnight";
  if (game !== "midnight" && game !== "forever") return { region, game, error: "Invalid game" };
  const invalid = validateCharacterQuery({ region, realm, name, game });
  if (invalid) return { region, game, error: invalid };
  const parsed = source.swaps !== undefined
    ? normalizeSimSwaps(source.swaps, game)
    : normalizeSimSwap(source.swap, game);
  if (parsed.error) return { region, game, error: parsed.error };
  const swaps = parsed.swaps ?? (parsed.swap ? [parsed.swap] : []);
  return { region, realm, name, game, swaps };
}

async function removeTemp(path) {
  try {
    await rm(path, { force: true });
  } catch {
    // The process may still be exiting. The client still gets the safe job error.
  }
}

export function runSimcProfile(profileText, onProgress) {
  const id = randomUUID();
  const profilePath = join(tmpdir(), `wowsim-${id}.simc`);
  const jsonPath = join(tmpdir(), `wowsim-${id}.json`);

  return (async () => {
    await writeFile(profilePath, profileText, "utf8");
    await new Promise((resolve, reject) => {
      const child = spawn("simc", [
        profilePath,
        "iterations=1000",
        "threads=1",
        `json2=${jsonPath}`,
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
        finish(reject, new SimTimeoutError());
      }, simTimeoutMs);
      const takeProgress = (chunk) => {
        pending = `${pending}${chunk}`.slice(-200);
        const progress = parseProgress(pending);
        if (progress != null) onProgress(progress);
      };
      child.stdout.on("data", takeProgress);
      child.stderr.on("data", takeProgress);
      child.on("error", () => finish(reject, new Error("Sim failed")));
      child.on("close", (code) => {
        if (code === 0) finish(resolve, undefined);
        else finish(reject, new Error("Sim failed"));
      });
    });
    return JSON.parse(await readFile(jsonPath, "utf8"));
  })().finally(() => Promise.all([removeTemp(profilePath), removeTemp(jsonPath)]));
}

function positiveUserId(value) {
  return Number.isInteger(value) && value > 0 ? value : null;
}

export function createSimJobs({
  fetchCharacter: loadCharacter,
  buildSimcProfile: buildProfile,
  runSimulation,
  buildForeverRequest: buildForever = buildForeverRequest,
  runForeverSimulation = runForeverSim,
  onSimFinished,
  now = () => Date.now(),
} = {}) {
  const jobs = new Map();
  const waiting = [];
  let activeId = null;

  function purge(at) {
    for (const [id, job] of jobs) {
      if (job.finishedAtMs != null && at - job.finishedAtMs >= expireMs) jobs.delete(id);
    }
  }

  function queuePosition(job) {
    if (job.status === "running") return 0;
    if (job.status === "queued") {
      const index = waiting.indexOf(job.id);
      return index === -1 ? null : index + 1;
    }
    return null;
  }

  function view(job) {
    return {
      status: job.status,
      stage: job.stage,
      progress: job.progress,
      queuePosition: queuePosition(job),
      result: job.result,
      error: job.error,
      swaps: job.swaps ?? [],
    };
  }

  function findReusable(key, at) {
    let recent = null;
    for (const job of jobs.values()) {
      if (job.key !== key) continue;
      if (job.status === "queued" || job.status === "running") return job;
      if (
        job.status === "done"
        && job.finishedAtMs != null
        && at - job.finishedAtMs <= reuseMs
        && (recent == null || job.finishedAtMs > recent.finishedAtMs)
      ) {
        recent = job;
      }
    }
    return recent;
  }

  function pump() {
    if (activeId) return;
    const nextId = waiting.shift();
    if (!nextId) return;
    const job = jobs.get(nextId);
    if (!job || job.status !== "queued") {
      pump();
      return;
    }
    activeId = job.id;
    runJob(job).finally(() => {
      if (activeId === job.id) activeId = null;
      pump();
    });
  }

  async function runJob(job) {
    job.status = "running";
    job.stage = "Fetching character";
    try {
      const character = await loadCharacter({
        region: job.region,
        realm: job.realm,
        name: job.name,
        game: job.game,
      });
      job.stage = "Building profile";
      const reportProgress = (progress) => {
        if (job.status === "running" && job.stage === "Simulating" && progress > job.progress) {
          job.progress = progress;
        }
      };
      let parsed;
      if (job.game === "forever") {
        const built = buildForever(character, job.swaps);
        job.stage = "Simulating";
        const report = await runForeverSimulation(built.request, reportProgress);
        job.stage = "Finalizing";
        parsed = parseForeverResult(report, built.spec);
      } else {
        const profile = buildProfile(character, job.swaps);
        job.stage = "Simulating";
        const report = await runSimulation(profile, reportProgress);
        job.stage = "Finalizing";
        parsed = parseSimcReport(report);
      }
      if (!parsed) throw new Error("Sim failed");
      job.result = {
        ...parsed,
        finishedAt: new Date(now()).toISOString(),
        swaps: job.swaps ?? [],
      };
      job.status = "done";
      job.progress = 100;
      job.error = null;
      job.finishedAtMs = now();
      publishSim(job);
    } catch (error) {
      job.status = "error";
      job.error = safeJobError(error);
      job.result = null;
      job.finishedAtMs = now();
    }
  }

  function publishSim(job, userIds = job.userIds) {
    const ids = [...userIds];
    if (ids.length === 0 || typeof onSimFinished !== "function") return;
    const snapshot = {
      userIds: ids,
      game: job.game,
      region: job.region,
      realm: job.realm,
      name: job.name,
      result: job.result,
    };
    void Promise.resolve()
      .then(() => onSimFinished(snapshot))
      .catch(() => {
        // Saving history must not change the sim result.
      });
  }

  return {
    enqueue(input) {
      const at = now();
      purge(at);
      const swaps = Array.isArray(input.swaps)
        ? input.swaps
        : (input.swap ? [input.swap] : []);
      const key = characterKey(input.region, input.realm, input.name, input.game, swaps);
      const userId = positiveUserId(input.userId);
      const existing = findReusable(key, at);
      if (existing) {
        const seen = userId != null && existing.userIds.has(userId);
        if (userId != null) existing.userIds.add(userId);
        if (!seen && userId != null && existing.status === "done" && existing.result) {
          publishSim(existing, new Set([userId]));
        }
        return { jobId: existing.id };
      }
      if (waiting.length >= waitingLimit) throw new SimQueueFullError();
      const job = {
        id: randomUUID(),
        key,
        region: input.region,
        realm: input.realm,
        name: input.name,
        game: input.game,
        swaps,
        userIds: new Set(userId == null ? [] : [userId]),
        status: "queued",
        stage: "Queued",
        progress: 0,
        result: null,
        error: null,
        finishedAtMs: null,
      };
      jobs.set(job.id, job);
      waiting.push(job.id);
      pump();
      return { jobId: job.id };
    },
    get(id) {
      const at = now();
      purge(at);
      const job = jobs.get(id);
      if (!job) return null;
      return { region: job.region, game: job.game, body: view(job) };
    },
  };
}

let simFinished = async () => {};

export function setSimFinishedHandler(handler) {
  simFinished = typeof handler === "function" ? handler : async () => {};
}

const simJobs = createSimJobs({
  fetchCharacter,
  buildSimcProfile,
  runSimulation: runSimcProfile,
  onSimFinished: (job) => simFinished(job),
});

export function startSim(input) {
  return simJobs.enqueue(input);
}

export function getSimJob(id) {
  return simJobs.get(id);
}
