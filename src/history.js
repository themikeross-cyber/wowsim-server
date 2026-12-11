import { sql } from "drizzle-orm";

const historyLimit = 25;
let lastHistoryMs = 0;

function nextTimestamp() {
  const ms = Math.max(Date.now(), lastHistoryMs + 1);
  lastHistoryMs = ms;
  return new Date(ms);
}

function userIdOf(value) {
  return Number.isInteger(value) && value > 0 ? value : null;
}

function textOrNull(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function finiteOrNull(value) {
  const number = typeof value === "number" ? value : null;
  return number != null && Number.isFinite(number) ? number : null;
}

function integerOrNull(value) {
  const number = finiteOrNull(value);
  return number == null ? null : Math.round(number);
}

function gameOf(value) {
  return value === "midnight" || value === "forever" ? value : null;
}

function regionOf(value) {
  return value === "us" || value === "eu" ? value : null;
}

function identity(row) {
  return [
    row.userId,
    row.game,
    row.region,
    row.realm ?? "",
    row.name.toLowerCase(),
  ].join("\0");
}

function timeValue(value) {
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

function keepLatest(rows, timeKey) {
  return [...rows]
    .sort((left, right) => {
      const byTime = timeValue(right[timeKey]) - timeValue(left[timeKey]);
      if (byTime !== 0) return byTime;
      return (right.id ?? 0) - (left.id ?? 0);
    })
    .slice(0, historyLimit);
}

function mergeSearch(rows, incoming) {
  const key = identity(incoming);
  const index = rows.findIndex((row) => identity(row) === key);
  if (index === -1) return [...rows, incoming];
  const next = rows.slice();
  next[index] = {
    ...rows[index],
    realm: incoming.realm,
    name: incoming.name,
    className: incoming.className,
    level: incoming.level,
    searchedAt: incoming.searchedAt,
  };
  return next;
}

function dateOf(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? nextTimestamp() : parsed;
}

function mapSearch(row) {
  return {
    id: row.id,
    userId: row.user_id,
    game: row.game,
    region: row.region,
    realm: row.realm ?? null,
    name: row.name,
    className: row.class_name ?? null,
    level: row.level ?? null,
    searchedAt: dateOf(row.searched_at),
  };
}

function mapSim(row) {
  return {
    id: row.id,
    userId: row.user_id,
    game: row.game,
    region: row.region,
    realm: row.realm ?? null,
    name: row.name,
    spec: row.spec ?? null,
    dps: row.dps,
    hps: row.hps ?? null,
    engine: row.engine,
    engineVersion: row.engine_version ?? null,
    iterations: row.iterations ?? null,
    createdAt: dateOf(row.created_at),
  };
}

function rowsFrom(result) {
  if (Array.isArray(result?.rows)) return result.rows;
  if (Array.isArray(result)) return result;
  return [];
}

async function withDb(db, run) {
  if (typeof db.transaction === "function") return db.transaction((tx) => run(tx));
  return run(db);
}

async function selectSearches(db, userId) {
  const result = await db.execute(sql`
    select id, user_id, game, region, realm, name, class_name, level, searched_at
    from user_search_history
    where user_id = ${userId}
  `);
  return rowsFrom(result).map(mapSearch);
}

async function selectSims(db, userId) {
  const result = await db.execute(sql`
    select id, user_id, game, region, realm, name, spec, dps, hps, engine, engine_version, iterations, created_at
    from user_sim_history
    where user_id = ${userId}
  `);
  return rowsFrom(result).map(mapSim);
}

async function replaceSearches(db, userId, rows) {
  await withDb(db, async (tx) => {
    await tx.execute(sql`delete from user_search_history where user_id = ${userId}`);
    for (const row of rows) {
      await tx.execute(sql`
        insert into user_search_history
          (user_id, game, region, realm, name, class_name, level, searched_at)
        values
          (${row.userId}, ${row.game}, ${row.region}, ${row.realm}, ${row.name}, ${row.className}, ${row.level}, ${row.searchedAt})
      `);
    }
  });
}

async function replaceSims(db, userId, rows) {
  await withDb(db, async (tx) => {
    await tx.execute(sql`delete from user_sim_history where user_id = ${userId}`);
    for (const row of rows) {
      await tx.execute(sql`
        insert into user_sim_history
          (user_id, game, region, realm, name, spec, dps, hps, engine, engine_version, iterations, created_at)
        values
          (${row.userId}, ${row.game}, ${row.region}, ${row.realm}, ${row.name}, ${row.spec}, ${row.dps}, ${row.hps}, ${row.engine}, ${row.engineVersion}, ${row.iterations}, ${row.createdAt})
      `);
    }
  });
}

function searchRow(userId, character) {
  const game = gameOf(character?.game);
  const region = regionOf(character?.region);
  const name = textOrNull(character?.name);
  if (!game || !region || !name) return null;
  return {
    userId,
    game,
    region,
    realm: textOrNull(character?.realm),
    name,
    className: textOrNull(character?.class) ?? textOrNull(character?.className),
    level: integerOrNull(character?.level),
    searchedAt: nextTimestamp(),
  };
}

function simRow(userId, job, result) {
  const game = gameOf(job?.game);
  const region = regionOf(job?.region);
  const name = textOrNull(job?.name);
  const dps = finiteOrNull(result?.dps);
  if (!game || !region || !name || dps == null) return null;
  const engine = textOrNull(result?.engine) ?? (game === "forever" ? "wowsims" : "simc");
  return {
    userId,
    game,
    region,
    realm: textOrNull(job?.realm),
    name,
    spec: textOrNull(result?.spec),
    dps,
    hps: finiteOrNull(result?.hps),
    engine,
    engineVersion: textOrNull(result?.engineVersion) ?? textOrNull(result?.simcVersion),
    iterations: integerOrNull(result?.iterations),
    createdAt: nextTimestamp(),
  };
}

function publicSearch(row) {
  return {
    id: row.id,
    game: row.game,
    region: row.region,
    realm: row.realm,
    name: row.name,
    className: row.className,
    level: row.level,
    searchedAt: row.searchedAt.toISOString(),
  };
}

function publicSim(row) {
  return {
    id: row.id,
    game: row.game,
    region: row.region,
    realm: row.realm,
    name: row.name,
    spec: row.spec,
    dps: row.dps,
    hps: row.hps,
    engine: row.engine,
    engineVersion: row.engineVersion,
    iterations: row.iterations,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function recordSearchHistory(db, userId, character) {
  const id = userIdOf(userId);
  const incoming = id == null ? null : searchRow(id, character);
  if (!incoming) return;
  try {
    const existing = await selectSearches(db, id);
    const next = keepLatest(mergeSearch(existing, incoming), "searchedAt");
    await replaceSearches(db, id, next);
  } catch {
    // A history write must not fail character lookup.
  }
}

export async function recordSimHistory(db, userId, job, result) {
  const id = userIdOf(userId);
  const incoming = id == null ? null : simRow(id, job, result);
  if (!incoming) return;
  try {
    const existing = await selectSims(db, id);
    const next = keepLatest([...existing, incoming], "createdAt");
    await replaceSims(db, id, next);
  } catch {
    // A history write must not fail a finished sim.
  }
}

export async function getUserHistory(db, userId) {
  const id = userIdOf(userId);
  if (id == null) return { searches: [], sims: [] };
  const [searches, sims] = await Promise.all([
    selectSearches(db, id),
    selectSims(db, id),
  ]);
  return {
    searches: keepLatest(searches, "searchedAt").map(publicSearch),
    sims: keepLatest(sims, "createdAt").map(publicSim),
  };
}

export async function clearUserHistory(db, userId) {
  const id = userIdOf(userId);
  if (id == null) return;
  await db.execute(sql`delete from user_search_history where user_id = ${id}`);
  await db.execute(sql`delete from user_sim_history where user_id = ${id}`);
}
