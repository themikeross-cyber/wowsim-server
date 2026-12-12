import assert from "node:assert/strict";
import test from "node:test";
import { matchJournalInstances } from "./gearCatalog.js";
import { listEnchantsForSlot } from "./enchants.js";
import { selectGearCandidates } from "./gearCandidates.js";
import {
  canEquipForeverItem,
  foreverGateLevel,
  foreverLevelWindow,
  selectForeverCandidates,
} from "./foreverGear.js";
import { canReachRaidBonus, fetchCurrentDungeonNames, levelOptions } from "./season.js";
import { simcRoleFor } from "./simcProfile.js";
import { fetchSpecializations, findSpecialization, specsMissingFromWeaponTable } from "./specs.js";

const optionsFrom280 = [
  280, 282, 285, 289, 292, 295, 298, 302, 305, 308, 311, 315, 318, 321, 324, 328, 331, 334,
];

const optionsFrom300 = [
  300, 302, 305, 308, 311, 315, 318, 321, 324, 328, 331, 334,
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
    recommended: true,
    quality: "",
    stats: [],
    armor: null,
    spells: [],
    itemSubclass: "Cloth",
    baseItemLevel: null,
    statsScaled: false,
  });
  assert.equal(mageChest.game, "midnight");
  assert.deepEqual(mageChest.candidates.map((candidate) => candidate.itemId), [10, 12, 30]);
  assert.equal(mageChest.candidates.find((candidate) => candidate.itemId === 30).recommended, false);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "chest"), [11, 31]);
  assert.equal(choose("Warrior", "Arms", "Strength", "chest").candidates.find((candidate) => candidate.itemId === 31).recommended, false);
  assert.deepEqual(ids("Priest", "Holy", "Intellect", "chest"), [10, 30]);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "neck"), [13, 24, 14]);
  assert.equal(choose("Mage", "Frost", "Intellect", "neck").candidates.find((candidate) => candidate.itemId === 14).recommended, false);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "trinket1"), [15, 16]);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "trinket1"), [15, 16]);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "back"), [17]);
  assert.equal(ids("Mage", "Frost", "Intellect", "chest").includes(11), false);
});

test("midnight candidates include tooltip quality, stats, armor, and spells", () => {
  const result = selectGearCandidates({
    character: {
      level: 90,
      class: "Mage",
      activeSpec: "Frost",
      averageItemLevel: 300,
      items: {},
    },
    slot: "trinket1",
    spec: { className: "Mage", name: "Frost", primaryStat: "Intellect" },
    catalog: [
      piece({
        id: 70,
        name: "Ember Trinket",
        inventoryType: "TRINKET",
        itemSubclass: "Miscellaneous",
        primaryStats: ["Intellect"],
        quality: "epic",
        stats: [{ name: "Intellect", value: 12 }],
        armor: 4,
        spells: ["Equip: Your spells have a chance to explode."],
        source: { instance: "Raid", encounter: "Boss", encounterIndex: 7 },
      }),
    ],
  });
  const candidate = result.candidates[0];
  assert.equal(candidate.quality, "epic");
  assert.deepEqual(candidate.stats, [{ name: "Intellect", value: 12 }]);
  assert.equal(candidate.armor, 4);
  assert.deepEqual(candidate.spells, ["Equip: Your spells have a chance to explode."]);
  assert.equal(candidate.itemSubclass, "Miscellaneous");
});

test("midnight candidate stats are scaled only when the base item level matches", () => {
  const character = {
    level: 90,
    class: "Mage",
    activeSpec: "Frost",
    items: { head: { itemId: 1, itemLevel: 344 } },
  };
  const spec = { className: "Mage", name: "Frost", primaryStat: "Intellect" };
  const shared = {
    inventoryType: "HEAD",
    itemSubclass: "Cloth",
    primaryStats: ["Intellect"],
    stats: [{ name: "Intellect", value: 7 }],
    armor: 17,
    source: { instance: "Raid", encounter: "Boss", encounterIndex: 0 },
  };
  const low = selectGearCandidates({
    character,
    slot: "head",
    spec,
    catalog: [piece({ id: 80, name: "Base Helm", baseItemLevel: 17, ...shared })],
  });
  assert.equal(low.candidates[0].baseItemLevel, 17);
  assert.equal(low.candidates[0].statsScaled, false);
  assert.deepEqual(low.candidates[0].stats, [{ name: "Intellect", value: 7 }]);
  const matched = selectGearCandidates({
    character,
    slot: "head",
    spec,
    catalog: [piece({ id: 81, name: "Matched Helm", baseItemLevel: 344, ...shared })],
  });
  assert.equal(matched.candidates[0].baseItemLevel, 344);
  assert.equal(matched.candidates[0].statsScaled, true);
});

test("weapon rules distinguish two-hand, shield, and Devourer", () => {
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "mainHand"), [18, 23]);
  assert.equal(choose("Warrior", "Arms", "Strength", "mainHand").candidates.find((candidate) => candidate.itemId === 23).recommended, false);
  assert.deepEqual(ids("Warrior", "Arms", "Strength", "offHand"), []);
  assert.deepEqual(ids("Warrior", "Fury", "Strength", "mainHand"), [19, 18, 20, 21, 23]);
  assert.equal(choose("Warrior", "Fury", "Strength", "mainHand").candidates.find((candidate) => candidate.itemId === 20).recommended, false);
  assert.deepEqual(ids("Warrior", "Fury", "Strength", "offHand"), [19, 18, 20, 21, 23]);
  assert.deepEqual(ids("Warrior", "Protection", "Strength", "mainHand"), [19, 20, 21]);
  assert.deepEqual(ids("Warrior", "Protection", "Strength", "offHand"), [22]);
  assert.deepEqual(ids("Demon Hunter", "Devourer", "Intellect", "mainHand"), [20, 19, 21]);
  assert.deepEqual(ids("Demon Hunter", "Devourer", "Intellect", "offHand"), [20, 19, 21]);
  assert.deepEqual(ids("Mage", "Frost", "Intellect", "mainHand"), [20, 23, 19, 18, 21]);
  assert.equal(ids("Mage", "Frost", "Intellect", "offHand").includes(22), false);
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

test("specializations use the local primary stat table", async () => {
  const specs = await fetchSpecializations("us");
  assert.equal(specs.length, blizzardSpecs.length);
  assert.equal(specs.every((spec) => ["Strength", "Agility", "Intellect"].includes(spec.primaryStat)), true);
  assert.equal(findSpecialization(specs, "Demon Hunter", "Devourer").primaryStat, "Intellect");
  assert.equal(findSpecialization(specs, "Evoker", "Augmentation").primaryStat, "Intellect");
  assert.equal(findSpecialization(specs, "Shaman", "Enhancement").primaryStat, "Agility");
  assert.equal(findSpecialization(specs, "Paladin", "Protection").primaryStat, "Strength");
});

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
  assert.deepEqual(equipped341.candidates[0].levelOptions, [341]);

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
  assert.equal(onTrack.every((level) => level >= 292), true);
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
  assert.deepEqual(raidItems.candidates[0].levelOptions, [341]);
  assert.deepEqual(raidItems.candidates[1].levelOptions, [341, 344]);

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
    game: "midnight",
    candidates: [],
    enchants: listEnchantsForSlot("midnight", "chest"),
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
  assert.deepEqual(
    matchJournalInstances(["Missing Dungeon", "The Venomous Abyss"], instances),
    [{ id: 9, name: "The Venomous Abyss" }],
  );
  assert.equal(matchJournalInstances(["Missing Dungeon"], instances), null);
});

function foreverPiece(fields) {
  return {
    quality: 3,
    reqLvl: 40,
    ilvl: 45,
    source: "Drop",
    stats: {},
    ...fields,
  };
}

function foreverCharacter(className, specName, level, items = {}) {
  return { class: className, activeSpec: specName, level, items };
}

test("forever level window clamps to 1..60 and falls back to ilvl", () => {
  assert.deepEqual(foreverLevelWindow(1), { min: 1, max: 11 });
  assert.deepEqual(foreverLevelWindow(10), { min: 5, max: 20 });
  assert.deepEqual(foreverLevelWindow(60), { min: 55, max: 60 });
  assert.equal(foreverGateLevel({ reqLvl: 0, ilvl: 18 }), 18);
  assert.equal(foreverGateLevel({ reqLvl: 12, ilvl: 40 }), 12);

  const catalog = [
    foreverPiece({ id: 1, name: "Low", type: 5, armorType: 3, reqLvl: 34, stats: { strength: 5 } }),
    foreverPiece({ id: 2, name: "In", type: 5, armorType: 3, reqLvl: 35, stats: { strength: 5 } }),
    foreverPiece({ id: 3, name: "High", type: 5, armorType: 3, reqLvl: 51, stats: { strength: 5 } }),
    foreverPiece({ id: 4, name: "From ilvl", type: 5, armorType: 3, reqLvl: 0, ilvl: 36, stats: { strength: 5 } }),
  ];
  const result = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 40),
    slot: "chest",
    catalog,
  });
  assert.deepEqual(result.candidates.map((candidate) => candidate.itemId), [2, 4]);
});

test("forever weapon skills follow trainable class proficiencies", () => {
  const catalog = [
    foreverPiece({ id: 1, name: "Two-Hand Axe", type: 13, weaponType: 1, handType: 4, stats: { strength: 10 } }),
    foreverPiece({ id: 2, name: "Caster Sword", type: 13, weaponType: 9, handType: 2, ilvl: 60, stats: { intellect: 12, spellDamage: 20 } }),
    foreverPiece({ id: 3, name: "Strength Sword", type: 13, weaponType: 9, handType: 2, ilvl: 40, stats: { strength: 8, attackPower: 16, crit: 4 } }),
    foreverPiece({ id: 4, name: "Bow", type: 14, rangedWeaponType: 1, stats: { agility: 6 } }),
    foreverPiece({ id: 5, name: "Shield", type: 13, weaponType: 7, handType: 3, stats: { strength: 4 } }),
  ];
  const mage = selectForeverCandidates({
    character: foreverCharacter("Mage", "Frost", 40),
    slot: "mainHand",
    catalog,
  });
  assert.deepEqual(mage.candidates.map((candidate) => [candidate.itemId, candidate.recommended]), [
    [2, true],
    [3, false],
  ]);
  assert.equal(canEquipForeverItem(catalog[0], { slot: "mainHand", className: "Mage", level: 40 }), false);

  const rogueMain = selectForeverCandidates({
    character: foreverCharacter("Rogue", "Combat", 40),
    slot: "mainHand",
    catalog,
  });
  assert.deepEqual(rogueMain.candidates.map((candidate) => candidate.itemId), [3, 2]);
  const rogueRanged = selectForeverCandidates({
    character: foreverCharacter("Rogue", "Combat", 40),
    slot: "ranged",
    catalog,
  });
  assert.deepEqual(rogueRanged.candidates.map((candidate) => candidate.itemId), [4]);

  const warrior = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 40),
    slot: "mainHand",
    catalog,
  });
  assert.deepEqual(warrior.candidates.map((candidate) => [candidate.itemId, candidate.recommended]), [
    [1, true],
    [3, true],
    [2, false],
  ]);
});

test("forever plate and mail unlock at level 40", () => {
  const catalog = [
    foreverPiece({ id: 1, name: "Plate", type: 5, armorType: 4, stats: { strength: 8 } }),
    foreverPiece({ id: 2, name: "Mail", type: 5, armorType: 3, stats: { strength: 6 } }),
    foreverPiece({ id: 3, name: "Leather", type: 5, armorType: 2, stats: { agility: 6 } }),
  ];
  const young = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 35, {}),
    slot: "chest",
    catalog: catalog.map((item) => ({ ...item, reqLvl: 30 })),
  });
  assert.deepEqual(young.candidates.map((candidate) => candidate.name), ["Mail", "Leather"]);
  const grown = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 45),
    slot: "chest",
    catalog: catalog.map((item) => ({ ...item, reqLvl: 40 })),
  });
  assert.equal(grown.candidates[0].name, "Plate");
  assert.equal(grown.candidates.some((candidate) => candidate.name === "Plate"), true);

  const hunter = selectForeverCandidates({
    character: foreverCharacter("Hunter", "Beast Mastery", 35),
    slot: "chest",
    catalog: catalog.map((item) => ({ ...item, reqLvl: 30, stats: { agility: 5 } })),
  });
  assert.equal(hunter.candidates.some((candidate) => candidate.name === "Mail"), false);
  const hunterMail = selectForeverCandidates({
    character: foreverCharacter("Hunter", "Beast Mastery", 45),
    slot: "chest",
    catalog: catalog.map((item) => ({ ...item, reqLvl: 40, stats: { agility: 5 } })),
  });
  assert.equal(hunterMail.candidates.some((candidate) => candidate.name === "Mail"), true);
});

test("forever ranking keeps off-stat weapons selectable below spec upgrades", () => {
  const weapons = [
    foreverPiece({ id: 1, name: "Caster Sword", type: 13, weaponType: 9, handType: 2, reqLvl: 50, ilvl: 59, stats: { intellect: 15, spellDamage: 30 } }),
    foreverPiece({ id: 2, name: "Knight Sword", type: 13, weaponType: 9, handType: 2, reqLvl: 50, ilvl: 44, stats: { strength: 9, attackPower: 12, crit: 1 } }),
  ];
  const warrior = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Fury", 50),
    slot: "mainHand",
    catalog: weapons,
  });
  assert.deepEqual(warrior.candidates.map((candidate) => [candidate.name, candidate.recommended]), [
    ["Knight Sword", true],
    ["Caster Sword", false],
  ]);

  const chests = [
    foreverPiece({ id: 3, name: "Strength Robe", type: 5, armorType: 1, stats: { strength: 8 } }),
    foreverPiece({ id: 4, name: "Spell Robe", type: 5, armorType: 1, ilvl: 40, stats: { intellect: 10, spellDamage: 12 } }),
  ];
  const mage = selectForeverCandidates({
    character: foreverCharacter("Mage", "Fire", 40),
    slot: "chest",
    catalog: chests,
  });
  assert.deepEqual(mage.candidates.map((candidate) => [candidate.name, candidate.recommended]), [
    ["Spell Robe", true],
    ["Strength Robe", false],
  ]);
});

test("forever ranged slot returns icon, stats, and skips the equipped item", () => {
  const catalog = [
    foreverPiece({ id: 8, name: "Hunter Bow", type: 14, rangedWeaponType: 1, icon: "inv_weapon_bow_01", stats: { agility: 7 } }),
    foreverPiece({ id: 9, name: "Mage Wand", type: 14, rangedWeaponType: 5, icon: "inv_wand_01", stats: { intellect: 5 } }),
    foreverPiece({ id: 10, name: "Mage Only", type: 14, rangedWeaponType: 5, classAllowlist: ["Mage"], stats: { intellect: 4 } }),
  ];
  const hunter = selectForeverCandidates({
    character: foreverCharacter("Hunter", "Marksmanship", 40, {
      ranged: { itemId: 8, itemLevel: 42, tooltip: { requiredLevel: 40 } },
    }),
    slot: "ranged",
    catalog,
  });
  assert.equal(hunter.game, "forever");
  assert.deepEqual(hunter.equipped, { itemId: 8, itemLevel: 42, requiredLevel: 40 });
  assert.deepEqual(hunter.candidates, []);

  const mage = selectForeverCandidates({
    character: foreverCharacter("Mage", "Frost", 40),
    slot: "ranged",
    catalog,
  });
  const wand = mage.candidates.find((candidate) => candidate.itemId === 9);
  assert.deepEqual(mage.candidates.map((candidate) => candidate.itemId), [10, 9]);
  assert.equal(wand.iconUrl, "https://wow.zamimg.com/images/wow/icons/large/inv_wand_01.jpg");
  assert.deepEqual(wand.stats, { intellect: 5 });
  assert.equal(selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 40),
    slot: "ranged",
    catalog: [foreverPiece({ id: 11, name: "Plain", type: 14, rangedWeaponType: 5 })],
  }).candidates.length, 0);
  assert.equal(selectForeverCandidates({
    character: foreverCharacter("Mage", "Frost", 40),
    slot: "ranged",
    catalog: [foreverPiece({ id: 12, name: "No Icon", type: 14, rangedWeaponType: 5, icon: "" })],
  }).candidates[0].iconUrl, "");
});

test("forever raid ilvl fallback clamps at 60 and classic weapon skills stay accurate", () => {
  assert.equal(foreverGateLevel({ reqLvl: 0, ilvl: 83 }), 60);
  assert.equal(foreverGateLevel({ reqLvl: 60, ilvl: 83 }), 60);
  assert.equal(foreverGateLevel({ reqLvl: 0, ilvl: 18 }), 18);

  const raidSword = foreverPiece({
    id: 83,
    name: "Naxx Sword",
    type: 13,
    weaponType: 9,
    handType: 4,
    reqLvl: 0,
    ilvl: 83,
    stats: { strength: 20 },
  });
  const level55 = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 55),
    slot: "mainHand",
    catalog: [raidSword],
  });
  assert.deepEqual(level55.candidates.map((candidate) => candidate.requiredLevel), [60]);
  const level49 = selectForeverCandidates({
    character: foreverCharacter("Warrior", "Arms", 49),
    slot: "mainHand",
    catalog: [raidSword],
  });
  assert.deepEqual(level49.candidates, []);

  const dagger = foreverPiece({ id: 2, name: "Dagger", type: 13, weaponType: 2, handType: 2, stats: { agility: 4 } });
  assert.equal(canEquipForeverItem(dagger, { slot: "offHand", className: "Hunter", level: 40 }), true);
  assert.equal(canEquipForeverItem(dagger, { slot: "offHand", className: "Shaman", level: 40 }), false);

  const polearm = foreverPiece({ id: 3, name: "Polearm", type: 13, weaponType: 6, handType: 4, stats: { agility: 8 } });
  const staff = foreverPiece({ id: 4, name: "Staff", type: 13, weaponType: 8, handType: 4, stats: { intellect: 8 } });
  assert.equal(canEquipForeverItem(polearm, { slot: "mainHand", className: "Druid", level: 40 }), false);
  assert.equal(canEquipForeverItem(staff, { slot: "mainHand", className: "Druid", level: 40 }), true);
});
