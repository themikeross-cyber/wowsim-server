import assert from "node:assert/strict";
import test from "node:test";
import { canReachRaidBonus, levelOptions } from "./season.js";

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

test("level options stay at or above the equipped item level", () => {
  assert.deepEqual(levelOptions(300, false), [
    300, 302, 305, 308, 311, 315, 318, 321, 324, 328, 331, 334,
  ]);
  assert.deepEqual(levelOptions(341, false), [341]);
  assert.deepEqual(levelOptions(341, true), [341, 344]);
  assert.equal(levelOptions(280, false).includes(279), false);
  assert.equal(levelOptions(280, false).every((level) => level >= 280), true);
  assert.equal(levelOptions(350, true).includes(344), false);
});
