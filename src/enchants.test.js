import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import express from "express";
import { listEnchantsForSlot, readEnchantQuery } from "./enchants.js";
import { isItemSlot } from "./gearCandidates.js";

function names(rows) {
  return rows.map((row) => row.name);
}

test("listEnchantsForSlot returns Midnight rank 2 enchants and empty slots that Midnight does not enchant", () => {
  const mainHand = listEnchantsForSlot("midnight", "mainHand");
  const rite = mainHand.find((row) => row.name === "Rite of the Hash'ey");
  assert.equal(rite.enchantId, 8689);
  assert.match(rite.summary, /secondary stat/);
  assert.equal(mainHand.some((row) => row.enchantId === 1297652), false);
  assert.equal(mainHand.find((row) => row.name === "Akil'zon's Swiftness"), undefined);
  assert.equal(listEnchantsForSlot("midnight", "shoulders").find((row) => row.name === "Akil'zon's Swiftness").enchantId, 7973);
  assert.equal(listEnchantsForSlot("midnight", "chest").find((row) => row.name === "Mark of the Worldsoul").enchantId, 7987);
  assert.equal(listEnchantsForSlot("midnight", "ring1").find((row) => row.name === "Eyes of the Eagle").enchantId, 7967);
  assert.deepEqual(names(listEnchantsForSlot("midnight", "ring1")), names(listEnchantsForSlot("midnight", "ring2")));
  assert.deepEqual(listEnchantsForSlot("midnight", "back"), []);
  assert.deepEqual(listEnchantsForSlot("midnight", "wrist"), []);
  for (const slot of ["head", "shoulders", "chest", "legs", "feet", "ring1", "mainHand", "offHand"]) {
    for (const row of listEnchantsForSlot("midnight", slot)) {
      assert.equal(Number.isInteger(row.enchantId) && row.enchantId > 0, true, slot);
      assert.equal(typeof row.name, "string");
      assert.equal(row.name.length > 0, true);
      assert.equal(typeof row.summary, "string");
      assert.equal(Object.hasOwn(row, "restriction"), false);
    }
  }
  assert.equal(listEnchantsForSlot("midnight", "offHand").some((row) => row.name === "Farstrider's Hawkeye"), false);
  assert.equal(listEnchantsForSlot("midnight", "mainHand").some((row) => row.name === "Farstrider's Hawkeye"), true);
});

test("listEnchantsForSlot returns Classic enchants only for slots that can use them", () => {
  const head = listEnchantsForSlot("forever", "head");
  assert.equal(head.length > 0, true);
  assert.equal(head.every((row) => Number.isInteger(row.enchantId) && row.name && row.summary), true);
  const offHand = names(listEnchantsForSlot("forever", "offHand"));
  assert.equal(offHand.some((name) => name.startsWith("Enchant Shield")), true);
  assert.equal(offHand.some((name) => name.startsWith("Enchant 2H Weapon")), false);
  const mainHand = names(listEnchantsForSlot("forever", "mainHand"));
  assert.equal(mainHand.some((name) => name.startsWith("Enchant 2H Weapon")), true);
  assert.equal(mainHand.some((name) => name.startsWith("Enchant Shield")), false);
  assert.equal(names(listEnchantsForSlot("forever", "ranged")).includes("Accurate Scope"), true);
  assert.deepEqual(listEnchantsForSlot("forever", "neck"), []);
  assert.deepEqual(listEnchantsForSlot("other", "head"), []);
});

test("GET /api/enchants validates the game and slot and returns that slot's catalog", async () => {
  assert.deepEqual(readEnchantQuery({ game: "retail", slot: "head" }, isItemSlot), {
    status: 400,
    body: { error: "Invalid game" },
  });
  assert.deepEqual(readEnchantQuery({ game: "midnight", slot: "ranged" }, isItemSlot), {
    status: 400,
    body: { error: "Invalid slot" },
  });
  assert.deepEqual(readEnchantQuery({ game: "forever", slot: "bag" }, isItemSlot), {
    status: 400,
    body: { error: "Invalid slot" },
  });
  const listed = readEnchantQuery({ game: "midnight", slot: "mainHand" }, isItemSlot);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.enchants.some((row) => row.enchantId === 8689), true);

  const app = express();
  app.get("/api/enchants", (req, res) => {
    const result = readEnchantQuery(req.query, isItemSlot);
    res.status(result.status).json(result.body);
  });
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const port = server.address().port;
    const response = await fetch(`http://127.0.0.1:${port}/api/enchants?game=forever&slot=ranged`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.game, "forever");
    assert.equal(body.slot, "ranged");
    assert.equal(body.enchants.some((row) => row.name === "Accurate Scope"), true);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});
