import assert from "node:assert/strict";
import test from "node:test";
import { canReachRaidBonus } from "./season.js";

test("the last two encounters of any current raid can reach 344", () => {
  const flags = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
    canReachRaidBonus("Manaforge Omega", index, 8, true)
  ));
  assert.deepEqual(flags, [false, false, false, false, false, false, true, true]);
  assert.equal(canReachRaidBonus("A Dungeon", 7, 8, false), false);
  assert.equal(canReachRaidBonus("A Dungeon", 7, 8), false);
  assert.equal(canReachRaidBonus("The Venomous Abyss", 3, 4), true);
  assert.equal(canReachRaidBonus("The Venomous Abyss", 1, 4, true), false);
});
