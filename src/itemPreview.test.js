import assert from "node:assert/strict";
import { createServer, request as httpRequest } from "node:http";
import test from "node:test";
import express from "express";
import {
  clearItemPreviewCache,
  handleItemPreview,
  itemPreviewProfile,
  parseItemPreviewQuery,
  parseSimcItemReport,
  previewMidnightItem,
  simcSlotFor,
} from "./itemPreview.js";

const hourMs = 60 * 60 * 1000;

test("item preview query validation rejects a bad game, item, level, slot, class, or spec", () => {
  assert.deepEqual(parseItemPreviewQuery({ itemId: "12", itemLevel: "344" }), {
    itemId: 12,
    itemLevel: 344,
    slot: "head",
    className: "Mage",
    specName: "Frost",
  });
  assert.deepEqual(parseItemPreviewQuery({
    itemId: "12",
    itemLevel: "344",
    slot: "ring2",
    class: "death_knight",
    spec: "frost",
  }), {
    itemId: 12,
    itemLevel: 344,
    slot: "ring2",
    className: "Death Knight",
    specName: "Frost",
  });
  assert.equal(parseItemPreviewQuery({ game: "forever", itemId: "12", itemLevel: "344" }).error, "Invalid game");
  assert.equal(parseItemPreviewQuery({ itemId: "0", itemLevel: "344" }).error, "Invalid item");
  assert.equal(parseItemPreviewQuery({ itemId: "1.5", itemLevel: "344" }).error, "Invalid item");
  assert.equal(parseItemPreviewQuery({ itemId: "12", itemLevel: "0" }).error, "Invalid item level");
  assert.equal(parseItemPreviewQuery({ itemId: "12", itemLevel: "1001" }).error, "Invalid item level");
  assert.equal(parseItemPreviewQuery({ itemId: "12", itemLevel: "344", slot: "ranged" }).error, "Invalid slot");
  assert.equal(parseItemPreviewQuery({ itemId: "12", itemLevel: "344", slot: "main_hand" }).error, "Invalid slot");
  assert.equal(parseItemPreviewQuery({ itemId: "12", itemLevel: "344", class: "wizard", spec: "frost" }).error, "Invalid class");
  assert.equal(parseItemPreviewQuery({ itemId: "12", itemLevel: "344", class: "warrior", spec: "frost" }).error, "Invalid spec");
});

test("preview slots map onto SimulationCraft names and the profile uses the class and spec", () => {
  assert.equal(simcSlotFor("mainHand"), "main_hand");
  assert.equal(simcSlotFor("offHand"), "off_hand");
  assert.equal(simcSlotFor("ring1"), "finger1");
  assert.equal(simcSlotFor("ring2"), "finger2");
  assert.equal(simcSlotFor("shoulders"), "shoulder");
  assert.equal(simcSlotFor("back"), "back");
  assert.equal(simcSlotFor("head"), "head");
  assert.equal(itemPreviewProfile({
    itemId: 15,
    itemLevel: 344,
    slot: "mainHand",
    className: "Warrior",
    specName: "Arms",
  }), [
    "warrior=\"Preview\"",
    "level=90",
    "spec=arms",
    "role=attack",
    "main_hand=,id=15,ilevel=344",
    "",
  ].join("\n"));
  assert.equal(itemPreviewProfile({
    itemId: 15,
    itemLevel: 344,
    slot: "ring1",
    className: "Death Knight",
    specName: "Frost",
  }), [
    "death_knight=\"Preview\"",
    "level=90",
    "spec=frost",
    "role=attack",
    "finger1=,id=15,ilevel=344",
    "",
  ].join("\n"));
});

test("a simc report scales armor and stats for the requested item", () => {
  const parsed = parseSimcItemReport({
    sim: {
      players: [
        {
          gear: [
            { id: 9, armor: 10, stats: [{ name: "str", value: 1 }] },
            { id: 80, armor: 900, stats: { str: 420, sta: 0, haste: 88 } },
          ],
        },
      ],
    },
  }, 80);
  assert.equal(parsed.statsScaled, true);
  assert.equal(parsed.armor, 900);
  assert.deepEqual(parsed.stats, [
    { name: "Strength", value: 420 },
    { name: "Haste", value: 88 },
  ]);
  assert.equal(parseSimcItemReport({ sim: { players: [{ gear: [] }] } }, 80), null);
});

test("object-keyed json2 gear maps rating stats and stats.armor", () => {
  const parsed = parseSimcItemReport({
    sim: {
      players: [
        {
          gear: {
            neck: { id: 9, stats: { strength: 1 } },
            head: {
              encoded_item: "head=,id=80,ilevel=344",
              stats: {
                intellect: 1200,
                crit_rating: 450,
                haste_rating: 300,
                mastery_rating: 200,
                versatility_rating: 100,
                leech_rating: 15,
                speed_rating: 10,
                avoidance_rating: 8,
                stamina: 0,
                armor: 910,
                bonus_armor: 4,
              },
            },
          },
        },
      ],
    },
  }, 80, "head");
  assert.equal(parsed.armor, 910);
  assert.deepEqual(parsed.stats, [
    { name: "Intellect", value: 1200 },
    { name: "Critical Strike", value: 450 },
    { name: "Haste", value: 300 },
    { name: "Mastery", value: 200 },
    { name: "Versatility", value: 100 },
    { name: "Leech", value: 15 },
    { name: "Speed", value: 10 },
    { name: "Avoidance", value: 8 },
  ]);
  const preferred = parseSimcItemReport({
    sim: {
      players: [
        {
          gear: {
            main_hand: {
              item_id: 15,
              armor: 40,
              stats: { strength: 500, armor: 12 },
            },
          },
        },
      ],
    },
  }, 15, "main_hand");
  assert.equal(preferred.armor, 40);
  assert.deepEqual(preferred.stats, [{ name: "Strength", value: 500 }]);
  const encoded = parseSimcItemReport({
    sim: {
      players: [
        {
          gear: {
            finger1: { encoded_item: "finger1=,id=80,ilevel=344", stats: { agility: 50 } },
            head: { encoded_item: "head=,id=800,ilevel=344", stats: { intellect: 9 } },
          },
        },
      ],
    },
  }, 80, "chest");
  assert.equal(encoded.armor, null);
  assert.deepEqual(encoded.stats, [{ name: "Agility", value: 50 }]);
});

test("GET /api/items/preview validates input, caches scaled lookups, and does not cache failures", async () => {
  clearItemPreviewCache();
  let calls = 0;
  let seen = null;
  let clock = 1_000;
  const lookup = async (itemId, itemLevel, context) => {
    calls += 1;
    seen = { itemId, itemLevel, context };
    return {
      statsScaled: true,
      armor: 900,
      stats: [{ name: "Strength", value: 420 }],
      spells: ["Equip: Scaled."],
    };
  };
  const first = await previewMidnightItem({
    itemId: 80,
    itemLevel: 344,
    slot: "mainHand",
    className: "Warrior",
    specName: "Arms",
    lookup,
    now: () => clock,
  });
  const second = await previewMidnightItem({
    itemId: 80,
    itemLevel: 344,
    slot: "mainHand",
    className: "Warrior",
    specName: "Arms",
    lookup,
    now: () => clock,
  });
  assert.equal(calls, 1);
  assert.deepEqual(seen.context, {
    slot: "mainHand",
    simcSlot: "main_hand",
    className: "Warrior",
    specName: "Arms",
  });
  assert.deepEqual(first, second);
  assert.equal(first.statsScaled, true);
  assert.equal(first.armor, 900);
  await previewMidnightItem({
    itemId: 80,
    itemLevel: 344,
    slot: "head",
    className: "Mage",
    specName: "Frost",
    lookup,
    now: () => clock,
  });
  assert.equal(calls, 2);
  clock += hourMs;
  await previewMidnightItem({
    itemId: 80,
    itemLevel: 344,
    slot: "mainHand",
    className: "Warrior",
    specName: "Arms",
    lookup,
    now: () => clock,
  });
  assert.equal(calls, 3);

  clearItemPreviewCache();
  const fallback = await previewMidnightItem({
    itemId: 81,
    itemLevel: 344,
    lookup: async () => {
      throw new Error("simc missing");
    },
    catalogItem: {
      stats: [{ name: "Strength", value: 7 }],
      armor: 17,
      spells: ["Equip: Spark."],
    },
    now: () => 5_000,
  });
  assert.deepEqual(fallback, {
    itemId: 81,
    itemLevel: 344,
    armor: null,
    stats: [{ name: "Strength" }],
    spells: ["Equip: Spark."],
    statsScaled: false,
  });
  let fallbackCalls = 0;
  await previewMidnightItem({
    itemId: 81,
    itemLevel: 344,
    lookup: async () => {
      fallbackCalls += 1;
      throw new Error("simc missing");
    },
    now: () => 5_000,
  });
  assert.equal(fallbackCalls, 1);

  clearItemPreviewCache();
  let capped = 0;
  const cappedLookup = async (itemId) => {
    capped += 1;
    return { statsScaled: true, armor: itemId, stats: [{ name: "Strength", value: 1 }] };
  };
  for (let id = 1; id <= 500; id += 1) {
    await previewMidnightItem({ itemId: id, itemLevel: 344, lookup: cappedLookup, now: () => 1 });
  }
  assert.equal(capped, 500);
  await previewMidnightItem({ itemId: 1, itemLevel: 344, lookup: cappedLookup, now: () => 1 });
  assert.equal(capped, 500);
  await previewMidnightItem({ itemId: 501, itemLevel: 344, lookup: cappedLookup, now: () => 1 });
  assert.equal(capped, 501);
  await previewMidnightItem({ itemId: 1, itemLevel: 344, lookup: cappedLookup, now: () => 1 });
  assert.equal(capped, 502);

  function getPreview(port, path) {
    return new Promise((resolve, reject) => {
      const req = httpRequest({ hostname: "127.0.0.1", port, path, method: "GET" }, (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          resolve({ status: res.statusCode, json: text ? JSON.parse(text) : null });
        });
      });
      req.on("error", reject);
      req.end();
    });
  }

  clearItemPreviewCache();
  let httpCalls = 0;
  const app = express();
  app.get("/api/items/preview", (req, res) => {
    handleItemPreview(req, res, {
      lookup: async () => {
        httpCalls += 1;
        return null;
      },
      now: () => 9_000,
    });
  });
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const port = server.address().port;
    const missing = await getPreview(port, "/api/items/preview?itemLevel=344");
    const badLevel = await getPreview(port, "/api/items/preview?itemId=80&itemLevel=1001");
    const forever = await getPreview(port, "/api/items/preview?game=forever&itemId=80&itemLevel=344");
    const badSlot = await getPreview(port, "/api/items/preview?itemId=80&itemLevel=344&slot=ranged");
    const badClass = await getPreview(port, "/api/items/preview?itemId=80&itemLevel=344&class=wizard");
    assert.deepEqual(missing, { status: 400, json: { error: "Invalid item" } });
    assert.deepEqual(badLevel, { status: 400, json: { error: "Invalid item level" } });
    assert.deepEqual(forever, { status: 400, json: { error: "Invalid game" } });
    assert.deepEqual(badSlot, { status: 400, json: { error: "Invalid slot" } });
    assert.deepEqual(badClass, { status: 400, json: { error: "Invalid class" } });

    const first = await getPreview(port, "/api/items/preview?game=midnight&itemId=180&itemLevel=344&slot=offHand&class=rogue&spec=assassination");
    const second = await getPreview(port, "/api/items/preview?itemId=180&itemLevel=344&slot=offHand&class=rogue&spec=assassination");
    assert.equal(httpCalls, 2);
    assert.deepEqual(first, {
      status: 200,
      json: {
        itemId: 180,
        itemLevel: 344,
        armor: null,
        stats: [],
        spells: [],
        statsScaled: false,
      },
    });
    assert.deepEqual(second.json, first.json);
  } finally {
    clearItemPreviewCache();
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});
