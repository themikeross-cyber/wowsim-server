import assert from "node:assert/strict";
import test from "node:test";
import {
  buildForeverRequest,
  buildTalentsString,
  listForeverSpecs,
  mapEquipment,
  parseForeverProgress,
  parseForeverResult,
  wowsimBin,
} from "./foreverSim.js";
import { createSimJobs } from "./simJobs.js";

const classes = ["Warrior", "Rogue", "Mage", "Warlock", "Hunter", "Priest", "Paladin", "Druid", "Shaman"];

test("equipment mapping keeps 17 slots with ranged last and empty slots as objects", () => {
  const items = mapEquipment({
    head: { itemId: 1, enchantIds: [9] },
    mainHand: { itemId: 15 },
    ranged: { itemId: 16, enchantIds: [] },
  });
  assert.equal(items.length, 17);
  assert.deepEqual(items[0], { id: 1, enchant: 9 });
  assert.deepEqual(items[1], {});
  assert.deepEqual(items[14], { id: 15 });
  assert.deepEqual(items[15], {});
  assert.deepEqual(items[16], { id: 16 });
});

test("talentsString follows definitionId order", () => {
  const character = {
    class: "Mage",
    foreverTalents: {
      trees: [{ name: "Frost", points: 5 }],
      talents: [
        { tree: "Frost", talentId: 135309, spellId: 11070, rank: 5 },
      ],
    },
  };
  assert.equal(buildTalentsString(character), "--05");

  const bySpell = {
    class: "Mage",
    foreverTalents: {
      talents: [{ tree: "Frost", talentId: 0, spellId: 11070, rank: 5 }],
    },
  };
  assert.equal(buildTalentsString(bySpell), "--05");
});

test("every Forever class spec uses a TypeAPL rotation", () => {
  const specs = listForeverSpecs();
  for (const className of classes) {
    assert.ok(specs.some((spec) => spec.className === className), className);
  }
  assert.equal(new Set(specs.map((spec) => spec.className)).size, 9);
  for (const spec of specs) {
    assert.equal(spec.rotation.type, "TypeAPL", `${spec.className} ${spec.name} ${spec.rotationId}`);
  }
});

test("a Forever request uses the selected spec APL, 3000 iterations, and a 180s boss", () => {
  const previous = process.env.WOWSIM_BIN;
  process.env.WOWSIM_BIN = "custom-wowsimcli";
  assert.equal(wowsimBin(), "custom-wowsimcli");
  if (previous == null) delete process.env.WOWSIM_BIN;
  else process.env.WOWSIM_BIN = previous;
  assert.equal(wowsimBin(), "wowsimcli");

  const built = buildForeverRequest({
    name: "Xaryu",
    race: "Gnome",
    class: "Mage",
    items: { mainHand: { itemId: 18837 } },
    foreverTalents: {
      trees: [
        { name: "Frost", points: 31 },
        { name: "Arcane", points: 10 },
      ],
      talents: [{ tree: "Frost", talentId: 135309, spellId: 11070, rank: 5 }],
    },
  });
  assert.equal(built.spec, "Frost");
  const player = built.request.raid.parties[0].players[0];
  assert.equal(player.race, "RaceGnome");
  assert.equal(player.class, "ClassMage");
  assert.equal(player.rotation.type, "TypeAPL");
  assert.equal(player.talentsString, "--05");
  assert.equal(built.request.simOptions.iterations, 3000);
  assert.equal(built.request.encounter.duration, 180);
  assert.equal(built.request.encounter.targets[0].name, "Raid Target");
});

test("a gear swap replaces one Forever slot and fills an empty slot", () => {
  const character = {
    name: "Xaryu",
    race: "Gnome",
    class: "Mage",
    items: {
      head: { itemId: 5, enchantIds: [9] },
      mainHand: { itemId: 18837, enchantIds: [123] },
    },
    foreverTalents: {
      trees: [{ name: "Frost", points: 31 }],
      talents: [{ tree: "Frost", talentId: 135309, spellId: 11070, rank: 5 }],
    },
  };
  const replaced = buildForeverRequest(character, { slot: "mainHand", itemId: 999 });
  const replacedPlayer = replaced.request.raid.parties[0].players[0];
  assert.deepEqual(replacedPlayer.equipment.items[14], { id: 999, enchant: 123 });
  assert.deepEqual(replacedPlayer.equipment.items[0], { id: 5, enchant: 9 });
  assert.equal(replacedPlayer.talentsString, "--05");

  const filled = buildForeverRequest(character, { slot: "offHand", itemId: 77 });
  const filledItems = filled.request.raid.parties[0].players[0].equipment.items;
  assert.deepEqual(filledItems[15], { id: 77 });
  assert.deepEqual(filledItems[14], { id: 18837, enchant: 123 });
  assert.deepEqual(filledItems[16], {});

  const many = buildForeverRequest(character, [
    { slot: "offHand", itemId: 77 },
    { slot: "mainHand", itemId: 999 },
  ]);
  const manyItems = many.request.raid.parties[0].players[0].equipment.items;
  assert.deepEqual(manyItems[14], { id: 999, enchant: 123 });
  assert.deepEqual(manyItems[15], { id: 77 });
  assert.deepEqual(manyItems[0], { id: 5, enchant: 9 });
  assert.equal(many.request.raid.parties[0].players[0].talentsString, "--05");

  const override = buildForeverRequest(character, { slot: "mainHand", itemId: 18837, enchantId: 1900 });
  assert.deepEqual(override.request.raid.parties[0].players[0].equipment.items[14], { id: 18837, enchant: 1900 });
  const cleared = buildForeverRequest(character, { slot: "mainHand", itemId: 999, enchantId: null });
  assert.deepEqual(cleared.request.raid.parties[0].players[0].equipment.items[14], { id: 999 });
});

test("progress lines and the wowsims result parse into dps, error, breakdown, and seconds oom", () => {
  assert.equal(parseForeverProgress("Sim Progress: 1500 / 3000\n"), 50);
  assert.equal(parseForeverProgress("other 1/2\nSim Progress: 3000 / 3000\n"), 100);
  assert.equal(parseForeverProgress("nothing"), null);

  const parsed = parseForeverResult({
    iterationsDone: 3000,
    avgIterationDuration: 180,
    raidMetrics: {
      parties: [
        {
          players: [
            {
              dps: { avg: 1200.5, stdev: 15.2 },
              hps: { avg: 40 },
              secondsOomAvg: 1.5,
              actions: [
                { name: "Frostbolt", targets: [{ damage: 180000 }] },
                { name: "Ice Lance", targets: [{ damage: 36000 }] },
                { name: "Evocation", targets: [{ healing: 7200 }] },
              ],
            },
          ],
        },
      ],
    },
  }, "Frost");

  assert.equal(parsed.dps, 1200.5);
  assert.equal(parsed.dpsError, 15.2);
  assert.equal(parsed.secondsOom, 1.5);
  assert.equal(parsed.engine, "wowsims");
  assert.equal(parsed.engineVersion, "1.0.38");
  assert.equal(parsed.spec, "Frost");
  assert.deepEqual(parsed.breakdown, [
    { name: "Frostbolt", percent: 83.33, dps: 1000 },
    { name: "Ice Lance", percent: 16.67, dps: 200 },
    { name: "Evocation", percent: 100, hps: 40 },
  ]);
});

test("midnight and forever jobs do not reuse each other", () => {
  const jobs = createSimJobs({
    fetchCharacter: () => new Promise(() => {}),
    buildSimcProfile: () => "profile",
    runSimulation: async () => ({}),
    buildForeverRequest: () => ({ spec: "Frost", request: {} }),
    runForeverSimulation: async () => ({}),
  });
  const midnight = jobs.enqueue({ region: "us", realm: "Area 52", name: "Xaryu", game: "midnight" });
  const forever = jobs.enqueue({ region: "us", realm: "", name: "Xaryu", game: "forever" });
  assert.notEqual(forever.jobId, midnight.jobId);
  assert.equal(jobs.enqueue({ region: "us", realm: "", name: "xaryu", game: "forever" }).jobId, forever.jobId);
  assert.equal(jobs.get(midnight.jobId).game, "midnight");
  assert.equal(jobs.get(forever.jobId).game, "forever");
});
