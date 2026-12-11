import assert from "node:assert/strict";
import test from "node:test";
import { clearUserHistory, getUserHistory, recordSearchHistory, recordSimHistory } from "./history.js";

function readQuery(query) {
  const text = [];
  const params = [];
  for (const chunk of query?.queryChunks ?? []) {
    if (Array.isArray(chunk?.value) && chunk.value.every((part) => typeof part === "string")) {
      text.push(chunk.value.join(""));
    } else if (chunk && typeof chunk === "object" && "encoder" in chunk) {
      params.push(chunk.value);
    } else {
      params.push(chunk);
    }
  }
  return { text: text.join(" ").replace(/\s+/g, " ").trim().toLowerCase(), params };
}

function createHistoryDb() {
  const searches = [];
  const sims = [];
  let nextId = 1;
  let failures = 0;
  const db = {
    searches,
    sims,
    failNext() {
      failures += 1;
    },
    async transaction(run) {
      return run(db);
    },
    async execute(query) {
      if (failures > 0) {
        failures -= 1;
        throw new Error("db down");
      }
      const { text, params } = readQuery(query);
      const table = text.includes("user_search_history") ? searches : sims;
      if (text.startsWith("select")) {
        return { rows: table.filter((row) => row.user_id === params[0]) };
      }
      if (text.startsWith("delete")) {
        for (let index = table.length - 1; index >= 0; index -= 1) {
          if (table[index].user_id === params[0]) table.splice(index, 1);
        }
        return { rows: [] };
      }
      if (text.startsWith("insert") && table === searches) {
        const [userId, game, region, realm, name, className, level, searchedAt] = params;
        table.push({
          id: nextId,
          user_id: userId,
          game,
          region,
          realm,
          name,
          class_name: className,
          level,
          searched_at: searchedAt,
        });
        nextId += 1;
        return { rows: [] };
      }
      if (text.startsWith("insert")) {
        const [userId, game, region, realm, name, spec, dps, hps, engine, engineVersion, iterations, createdAt] = params;
        table.push({
          id: nextId,
          user_id: userId,
          game,
          region,
          realm,
          name,
          spec,
          dps,
          hps,
          engine,
          engine_version: engineVersion,
          iterations,
          created_at: createdAt,
        });
        nextId += 1;
        return { rows: [] };
      }
      throw new Error(`unexpected sql: ${text}`);
    },
  };
  return db;
}

test("repeat searches update one row and history keeps the latest 25", async () => {
  const db = createHistoryDb();
  await recordSearchHistory(db, 3, {
    game: "midnight",
    region: "us",
    realm: "Area 52",
    name: "Liadra",
    class: "Paladin",
    level: 80,
  });
  await recordSearchHistory(db, 3, {
    game: "midnight",
    region: "us",
    realm: "Area 52",
    name: "liadra",
    class: "Mage",
    level: 90,
  });
  await recordSearchHistory(db, 3, {
    game: "forever",
    region: "us",
    realm: "",
    name: "Xaryu",
    className: "Mage",
    level: 70,
  });
  await recordSearchHistory(db, 3, {
    game: "forever",
    region: "us",
    name: "xaryu",
    class: "Warlock",
  });

  let history = await getUserHistory(db, 3);
  assert.deepEqual(history.searches.map((row) => [row.name, row.game, row.className, row.level, row.realm]), [
    ["xaryu", "forever", "Warlock", null, null],
    ["liadra", "midnight", "Mage", 90, "Area 52"],
  ]);
  assert.equal(history.sims.length, 0);
  assert.ok(history.searches[0].searchedAt > history.searches[1].searchedAt);

  for (let index = 0; index < 26; index += 1) {
    await recordSearchHistory(db, 3, {
      game: "midnight",
      region: "eu",
      realm: "Silvermoon",
      name: `Toon${index}`,
      class: "Hunter",
      level: index,
    });
  }
  history = await getUserHistory(db, 3);
  assert.equal(history.searches.length, 25);
  assert.equal(history.searches[0].name, "Toon25");
  assert.equal(history.searches.some((row) => row.name === "Toon0"), false);
  assert.equal(history.searches.some((row) => row.name === "liadra"), false);

  db.failNext();
  await recordSearchHistory(db, 3, {
    game: "midnight",
    region: "eu",
    realm: "Silvermoon",
    name: "Broken",
    class: "Rogue",
    level: 1,
  });
  history = await getUserHistory(db, 3);
  assert.equal(history.searches.some((row) => row.name === "Broken"), false);
  assert.equal(history.searches.length, 25);
});

test("finished sims are stored newest-first and can be cleared", async () => {
  const db = createHistoryDb();
  await recordSimHistory(db, 8, {
    game: "midnight",
    region: "us",
    realm: "Area 52",
    name: "Liadra",
  }, {
    dps: 100,
    iterations: 1000.2,
    simcVersion: "1210-01",
    spec: "Retribution",
  });
  await recordSimHistory(db, 8, {
    game: "forever",
    region: "eu",
    realm: "",
    name: "Xaryu",
  }, {
    dps: 1200.5,
    hps: 40,
    engine: "wowsims",
    engineVersion: "1.0.38",
    iterations: 3000,
    spec: "Frost",
  });
  await recordSimHistory(db, 8, {
    game: "midnight",
    region: "us",
    realm: "Area 52",
    name: "Liadra",
  }, { spec: "Retribution" });
  await recordSimHistory(db, null, {
    game: "midnight",
    region: "us",
    name: "Skip",
  }, { dps: 1 });

  const history = await getUserHistory(db, 8);
  assert.equal(history.sims.length, 2);
  assert.equal(history.sims[0].name, "Xaryu");
  assert.equal(history.sims[0].engine, "wowsims");
  assert.equal(history.sims[0].hps, 40);
  assert.equal(history.sims[0].realm, null);
  assert.equal(history.sims[1].engine, "simc");
  assert.equal(history.sims[1].engineVersion, "1210-01");
  assert.equal(history.sims[1].iterations, 1000);
  assert.equal(history.sims[1].dps, 100);
  assert.ok(history.sims[0].createdAt > history.sims[1].createdAt);

  for (let index = 0; index < 24; index += 1) {
    await recordSimHistory(db, 8, {
      game: "midnight",
      region: "us",
      realm: "Area 52",
      name: `Sim${index}`,
    }, { dps: index + 1, simcVersion: "1210-01" });
  }
  const pruned = await getUserHistory(db, 8);
  assert.equal(pruned.sims.length, 25);
  assert.equal(pruned.sims.some((row) => row.name === "Liadra"), false);
  assert.equal(pruned.sims[0].name, "Sim23");

  db.failNext();
  await recordSimHistory(db, 8, {
    game: "midnight",
    region: "us",
    realm: "Area 52",
    name: "Broken",
  }, { dps: 5 });
  assert.equal((await getUserHistory(db, 8)).sims.some((row) => row.name === "Broken"), false);

  await clearUserHistory(db, 8);
  assert.deepEqual(await getUserHistory(db, 8), { searches: [], sims: [] });
  assert.equal(db.searches.length, 0);
  assert.equal(db.sims.length, 0);
});
