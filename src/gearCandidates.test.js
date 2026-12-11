import assert from "node:assert/strict";
import test from "node:test";
import { matchJournalInstances } from "./gearCatalog.js";
import { selectGearCandidates } from "./gearCandidates.js";
import { canReachRaidBonus, fetchCurrentDungeonNames, levelOptions } from "./season.js";
import { simcRoleFor } from "./simcProfile.js";
import { specsMissingFromWeaponTable } from "./specs.js";

const optionsFrom280 = [
  279, 280, 282, 285, 289, 292, 295, 298, 302, 305, 308, 311, 315, 318, 321, 324, 328, 331, 334,
];

const optionsFrom300 = [
  292, 295, 298, 300, 302, 305, 308, 311, 315, 318, 321, 324, 328, 331, 334,
];

function piece(fields) {
  return {
    iconUrl: null,
    playableClasses: null,
    canReach344: false,
    primaryStats: [],
    itemClass: "Armor",
    itemSubclass: "Miscellaneous",
    ...fields,
  };
}

const catalog = [
  piece({
    id: 10,
    name: "Cloth Robe",
    iconUrl: "https://example.test/robe.jpg",
    inventoryType: "ROBE",
    itemSubclass: "Cloth",
    primaryStats: ["Intellect"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 11,
    name: "Plate Chest",
    inventoryType: "CHEST",
    itemSubclass: "Plate",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 12,
    name: "Mage Tier",
    inventoryType: "CHEST",
    itemSubclass: "Cloth",
    primaryStats: ["Intellect"],
    playableClasses: ["Mage"],
    source: { instance: "Dungeon B", encounter: "Boss", encounterIndex: 1 },
  }),
  piece({
    id: 13,
    name: "Intellect Neck",
    inventoryType: "NECK",
    primaryStats: ["Intellect"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 14,
    name: "Agility Neck",
    inventoryType: "NECK",
    primaryStats: ["Agility"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 15,
    name: "Open Trinket",
    inventoryType: "TRINKET",
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 1 },
  }),
  piece({
    id: 16,
    name: "Strength Trinket",
    inventoryType: "TRINKET",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 1 },
  }),
  piece({
    id: 17,
    name: "Strength Cloak",
    inventoryType: "CLOAK",
    itemSubclass: "Cloth",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 18,
    name: "Two-Hand Sword",
    inventoryType: "TWOHWEAPON",
    itemClass: "Weapon",
    itemSubclass: "Sword",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 2 },
  }),
  piece({
    id: 19,
    name: "One-Hand Sword",
    inventoryType: "WEAPON",
    itemClass: "Weapon",
    itemSubclass: "Sword",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 2 },
  }),
  piece({
    id: 20,
    name: "Intellect Sword",
    inventoryType: "WEAPON",
    itemClass: "Weapon",
    itemSubclass: "Sword",
    primaryStats: ["Intellect"],
    source: { instance: "Dungeon B", encounter: "Caster", encounterIndex: 0 },
  }),
  piece({
    id: 21,
    name: "Agility Warglaive",
    inventoryType: "WEAPON",
    itemClass: "Weapon",
    itemSubclass: "Warglaive",
    primaryStats: ["Agility"],
    source: { instance: "Dungeon B", encounter: "Caster", encounterIndex: 1 },
  }),
  piece({
    id: 22,
    name: "Shield",
    inventoryType: "SHIELD",
    itemSubclass: "Shield",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 3 },
  }),
  piece({
    id: 23,
    name: "Staff",
    inventoryType: "TWOHWEAPON",
    itemClass: "Weapon",
    itemSubclass: "Staff",
    primaryStats: ["Intellect"],
    source: { instance: "Dungeon B", encounter: "Caster", encounterIndex: 2 },
  }),
  piece({
    id: 24,
    name: "Plate-Looking Neck",
    inventoryType: "NECK",
    itemSubclass: "Plate",
    primaryStats: ["Intellect"],
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 30,
    name: "Strength Cloth",
    inventoryType: "CHEST",
    itemSubclass: "Cloth",
    primaryStats: ["Strength"],
    source: { instance: "Dungeon C", encounter: "Boss", encounterIndex: 0 },
  }),
  piece({
    id: 31,
    name: "Intellect Plate",
    inventoryType: "CHEST",
    itemSubclass: "Plate",
    primaryStats: ["Intellect"],
    source: { instance: "Dungeon C", encounter: "Boss", encounterIndex: 0 },
  }),
];

function choose(className, specName, primaryStat, slot) {
  return selectGearCandidates({
    character: {
      level: 90,
      class: className,
      activeSpec: specName,
      averageItemLevel: 300,
      items: { [slot]: { itemId: 9999, itemLevel: 300 } },
    },
    slot,
    spec: { className, name: specName, primaryStat },
    catalog,
  });
}

function ids(className, specName, primaryStat, slot) {
  return choose(className, specName, primaryStat, slot).candidates.map((candidate) => candidate.itemId);
}

test("filters catalog items by slot, armor, weapon, primary stat, and class", () => {
  const mageChest = choose("Mage", "Frost", "Intellect", "chest");
  assert.equal(mageChest.message, undefined);
  assert.deepEqual(mageChest.candidates[0], {
    itemId: 10,
    name: "Cloth Robe",
    iconUrl: "https://example.test/robe.jpg",
    source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
    levelOptions: optionsFrom300,
  });
  assert.deepEqual(mageChest.candidates.map((candidate) => candidate.itemId), [10, 12]);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "chest"), [11]);
  assert.deepEqual(ids("Priest", "Holy", "Intellect", "chest"), [10]);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "neck"), [13, 24]);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "trinket1"), [15]);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "trinket1"), [15, 16]);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "back"), [17]);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "neck").includes(14), false);
});

test("weapon rules distinguish two-hand, shield, and Devourer", () => {
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "mainHand"), [18]);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "offHand"), []);
  assert.deepEqual(ids("Warrior", "Fury", "Strength", "mainHand"), [19, 18]);
  assert.deepEqual(ids("Warrior", "Fury", "Strength", "offHand"), [19, 18]);
  assert.deepEqual(ids("Warrior", "Protection", "Strength", "mainHand"), [19]);
  assert.deepEqual(ids("Warrior", "Protection", "Strength", "offHand"), [22]);
  assert.deepEqual(ids("Demon Hunter", "Devourer", "Intellect", "mainHand"), [20]);
  assert.deepEqual(ids("Demon Hunter", "Devourer", "Intellect", "offHand"), [20]);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "mainHand"), [20, 23]);
});

const blizzardSpecs = [
  ["Death Knight", "Blood"],
  ["Death Knight", "Frost"],
  ["Death Knight", "Unholy"],
  ["Demon Hunter", "Havoc"],
  ["Demon Hunter", "Vengeance"],
  ["Demon Hunter", "Devourer"],
  ["Druid", "Balance"],
  ["Druid", "Feral"],
  ["Druid", "Guardian"],
  ["Druid", "Restoration"],
  ["Evoker", "Augmentation"],
  ["Evoker", "Devastation"],
  ["Evoker", "Preservation"],
  ["Hunter", "Beast Mastery"],
  ["Hunter", "Marksmanship"],
  ["Hunter", "Survival"],
  ["Mage", "Arcane"],
  ["Mage", "Fire"],
  ["Mage", "Frost"],
  ["Monk", "Brewmaster"],
  ["Monk", "Mistweaver"],
  ["Monk", "Windwalker"],
  ["Paladin", "Holy"],
  ["Paladin", "Protection"],
  ["Paladin", "Retribution"],
  ["Priest", "Discipline"],
  ["Priest", "Holy"],
  ["Priest", "Shadow"],
  ["Rogue", "Assassination"],
  ["Rogue", "Outlaw"],
  ["Rogue", "Subtlety"],
  ["Shaman", "Elemental"],
  ["Shaman", "Enhancement"],
  ["Shaman", "Restoration"],
  ["Warlock", "Affliction"],
  ["Warlock", "Demonology"],
  ["Warlock", "Destruction"],
  ["Warrior", "Arms"],
  ["Warrior", "Fury"],
  ["Warrior", "Protection"],
].map(([className, name]) => ({ className, name }));

test("weapon usability and simc roles cover every spec", () => {
  assert.equal(blizzardSpecs.length, 40);
  assert.deepEqual(specsMissingFromWeaponTable(blizzardSpecs), []);
  assert.deepEqual(
    specsMissingFromWeaponTable([{ className: "Mage", name: "Glacial" }]),
    [{ className: "Mage", name: "Glacial" }],
  );
  assert.deepEqual(specsMissingFromWeaponTable([{ className: "Demon Hunter", name: "Devourer" }]), []);
  const missingRoles = blizzardSpecs.filter((spec) => simcRoleFor(spec.className, spec.name) == null);
  assert.deepEqual(missingRoles, []);
  assert.equal(simcRoleFor("Demon Hunter", "Devourer"), "spell");
  assert.equal(simcRoleFor("Mage", "Frost"), "spell");
  assert.equal(simcRoleFor("Death Knight", "Frost"), "attack");
});

function mageCharacter(overrides = {}) {
  return {
    level: 90,
    class: "Mage",
    activeSpec: "Frost",
    averageItemLevel: 280,
    items: {},
    ...overrides,
  };
}

const mageSpec = { className: "Mage", name: "Frost", primaryStat: "Intellect" };

function chest(id, extras = {}) {
  return piece({
    id,
    name: `Chest ${id}`,
    inventoryType: "CHEST",
    itemSubclass: "Cloth",
    primaryStats: ["Intellect"],
    source: { instance: "The Venomous Abyss", encounter: "First", encounterIndex: 0 },
    ...extras,
  });
}

test("level options follow the equipped item, an empty slot, and raid bonus", () => {
  const equipped341 = selectGearCandidates({
    character: mageCharacter({
      averageItemLevel: 280,
      items: { chest: { itemId: 1, itemLevel: 341 } },
    }),
    slot: "chest",
    spec: mageSpec,
    catalog: [chest(2)],
  });
  assert.deepEqual(equipped341.equipped, { itemId: 1, itemLevel: 341 });
  assert.deepEqual(equipped341.candidates[0].levelOptions, [331, 334, 341]);

  const equipped280 = selectGearCandidates({
    character: mageCharacter({
      averageItemLevel: 310,
      items: { chest: { itemId: 9, itemLevel: 280 } },
    }),
    slot: "chest",
    spec: mageSpec,
    catalog: [chest(8)],
  });
  assert.deepEqual(equipped280.equipped, { itemId: 9, itemLevel: 280 });
  assert.deepEqual(equipped280.candidates[0].levelOptions, optionsFrom280);

  const onTrack = levelOptions(292, false);
  assert.equal(onTrack.filter((level) => level === 292).length, 1);
  assert.equal(onTrack.includes(279), false);
  assert.deepEqual(onTrack, [...onTrack].sort((a, b) => a - b));

  const emptySlot = selectGearCandidates({
    character: mageCharacter({ averageItemLevel: 280, items: {} }),
    slot: "chest",
    spec: mageSpec,
    catalog: [chest(8)],
  });
  assert.deepEqual(emptySlot.equipped, { itemId: null, itemLevel: 280 });
  assert.deepEqual(emptySlot.candidates[0].levelOptions, optionsFrom280);

  const raidItems = selectGearCandidates({
    character: mageCharacter({
      items: { chest: { itemId: 1, itemLevel: 341 } },
    }),
    slot: "chest",
    spec: mageSpec,
    catalog: [
      chest(4, {
        name: "Early",
        canReach344: false,
        source: { instance: "The Venomous Abyss", encounter: "First", encounterIndex: 0 },
      }),
      chest(3, {
        name: "Late",
        canReach344: true,
        source: { instance: "The Venomous Abyss", encounter: "Last", encounterIndex: 7 },
      }),
    ],
  });
  assert.deepEqual(raidItems.candidates.map((candidate) => candidate.name), ["Early", "Late"]);
  assert.deepEqual(raidItems.candidates[0].levelOptions, [331, 334, 341]);
  assert.deepEqual(raidItems.candidates[1].levelOptions, [331, 334, 341, 344]);

  const noLevel = selectGearCandidates({
    character: mageCharacter({ averageItemLevel: null, items: {} }),
    slot: "chest",
    spec: mageSpec,
    catalog: [chest(8)],
  });
  assert.deepEqual(noLevel.candidates, []);
  assert.deepEqual(noLevel.equipped, { itemId: null, itemLevel: null });
});

test("below level 90 returns an empty candidate list", () => {
  assert.deepEqual(selectGearCandidates({
    character: {
      level: 89,
      class: "Mage",
      activeSpec: "Frost",
      items: { chest: { itemId: 10, itemLevel: 300 } },
    },
    slot: "chest",
    spec: mageSpec,
    catalog,
  }), {
    slot: "chest",
    candidates: [],
    message: "Gear swap is available for level 90 characters",
  });
});

test("excludes the item equipped in the requested slot", () => {
  const rings = [
    piece({
      id: 50,
      name: "Ring of A",
      inventoryType: "FINGER",
      primaryStats: ["Intellect"],
      source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 0 },
    }),
    piece({
      id: 51,
      name: "Ring of B",
      inventoryType: "FINGER",
      primaryStats: ["Intellect"],
      source: { instance: "Dungeon A", encounter: "Boss", encounterIndex: 1 },
    }),
  ];
  const character = {
    level: 90,
    class: "Mage",
    activeSpec: "Frost",
    averageItemLevel: 300,
    items: {
      ring1: { itemId: 50, itemLevel: 300 },
      ring2: { itemId: 51, itemLevel: 290 },
    },
  };
  const ring2 = selectGearCandidates({ character, slot: "ring2", spec: mageSpec, catalog: rings });
  assert.deepEqual(ring2.equipped, { itemId: 51, itemLevel: 290 });
  assert.deepEqual(ring2.candidates.map((candidate) => candidate.itemId), [50]);
  const ring1 = selectGearCandidates({ character, slot: "ring1", spec: mageSpec, catalog: rings });
  assert.deepEqual(ring1.candidates.map((candidate) => candidate.itemId), [51]);
});

test("only the last two raid encounters can reach 344", () => {
  const raid = "The Venomous Abyss";
  const flags = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => canReachRaidBonus(raid, index, 8));
  assert.deepEqual(flags, [false, false, false, false, false, false, true, true]);
  assert.deepEqual(
    [0, 1, 2, 3].map((index) => canReachRaidBonus(raid, index, 4)),
    [false, false, true, true],
  );
  assert.equal(canReachRaidBonus(raid, 0, 1), true);
  assert.equal(canReachRaidBonus("A Dungeon", 7, 8), false);
});

test("dungeon names come from the mythic keystone endpoints", async () => {
  const calls = [];
  const fetchData = async (path, namespace) => {
    calls.push([path, namespace]);
    if (path === "/data/wow/mythic-keystone/season/index") return { current_season: { id: 15 } };
    if (path === "/data/wow/mythic-keystone/season/15") return { dungeons: [{ id: 1 }, { id: 2 }] };
    if (path === "/data/wow/mythic-keystone/dungeon/1") return { name: "First Dungeon" };
    if (path === "/data/wow/mythic-keystone/dungeon/2") return { name: "Second Dungeon" };
    throw new Error(`unexpected ${path}`);
  };

  const names = await fetchCurrentDungeonNames("us", fetchData);
  assert.deepEqual(names, ["First Dungeon", "Second Dungeon"]);
  assert.deepEqual(calls, [
    ["/data/wow/mythic-keystone/season/index", "dynamic-us"],
    ["/data/wow/mythic-keystone/season/15", "dynamic-us"],
    ["/data/wow/mythic-keystone/dungeon/1", "dynamic-us"],
    ["/data/wow/mythic-keystone/dungeon/2", "dynamic-us"],
  ]);

  await assert.rejects(
    () => fetchCurrentDungeonNames("eu", async () => ({ seasons: [] })),
    { name: "BlizzardFailure" },
  );
});

test("journal instances match by normalized name", () => {
  const instances = [
    { id: 9, name: "The Venomous Abyss" },
    { id: 4, name: "Eco-Dome Al’dani" },
    { id: 5, name: "Other" },
  ];
  assert.deepEqual(
    matchJournalInstances(["The Venomous Abyss", "Eco-Dome Al'dani", "Eco-Dome Al'dani"], instances),
    [
      { id: 9, name: "The Venomous Abyss" },
      { id: 4, name: "Eco-Dome Al’dani" },
    ],
  );
  assert.equal(matchJournalInstances(["Missing Dungeon"], instances), null);
});
