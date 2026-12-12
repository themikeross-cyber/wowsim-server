import assert from "node:assert/strict";
import test from "node:test";
import { backfillCandidateIcons, loadGearCatalog, matchJournalInstances, selectJournalTier } from "./gearCatalog.js";
import { selectGearCandidates } from "./gearCandidates.js";
import { log } from "./logger.js";

const tiers = [
  { id: 10, name: "Classic", dungeons: [{ id: 3, name: "Deadmines" }] },
  { id: 90, name: "Midnight", raids: [{ id: 1, name: "Manaforge Omega" }] },
  { id: 20, name: "Current Season", dungeons: [{ id: 2, name: "Eco-Dome Al'dani" }] },
  { id: 91, name: "Current Season" },
];

test("the journal tier prefers Current Season when it lists instances", () => {
  assert.equal(selectJournalTier(tiers).id, 20);
  assert.equal(selectJournalTier([
    { id: 91, name: "Current Season" },
    tiers[1],
    tiers[0],
  ]).id, 90);
  assert.equal(selectJournalTier([
    { id: 5, name: "Classic" },
    { id: 91, name: "Current Season", raids: [], dungeons: [] },
  ]), null);
});

test("a missing journal name does not drop the instances that matched", () => {
  const instances = [
    { id: 9, name: "The Venomous Abyss" },
    { id: 4, name: "Eco-Dome Al'dani" },
  ];
  assert.deepEqual(
    matchJournalInstances(["Missing Dungeon", "Eco-Dome Al'dani"], instances),
    [{ id: 4, name: "Eco-Dome Al'dani" }],
  );
  assert.equal(matchJournalInstances(["Missing Dungeon"], instances), null);
});

function equippable(id, name) {
  return {
    id,
    name,
    is_equippable: true,
    inventory_type: { type: "HEAD" },
    item_class: { name: "Armor" },
    item_subclass: { name: "Cloth" },
    quality: { type: "EPIC" },
    preview_item: { stats: [{ type: { type: "INTELLECT" } }] },
  };
}

function weapon(id, name, inventoryType = "TWOHWEAPON") {
  return {
    ...equippable(id, name),
    inventory_type: { type: inventoryType },
    item_class: { name: "Weapon" },
    item_subclass: { name: "Sword" },
    preview_item: {
      stats: [{ type: { type: "STRENGTH", name: "Strength" }, value: 400 }],
    },
  };
}

function catalogWorld() {
  const calls = [];
  const fetchData = async (path, namespace) => {
    calls.push([path, namespace]);
    if (path === "/data/wow/journal-expansion/index") {
      return {
        tiers: [
          { id: 10, name: "Classic" },
          { id: 40, name: "Midnight" },
          { id: 70, name: "Current Season" },
        ],
      };
    }
    if (path === "/data/wow/journal-expansion/70") {
      return { id: 70, name: "Current Season", raids: [], dungeons: [] };
    }
    if (path === "/data/wow/journal-expansion/40") {
      return {
        id: 40,
        name: "Midnight",
        raids: [
          { id: 1, name: "Raid" },
          { id: 3, name: "Broken" },
        ],
        dungeons: [{ id: 2, name: "Pit" }],
      };
    }
    if (path === "/data/wow/journal-instance/1") {
      return { name: "Raid", encounters: [{ id: 10 }, { id: 11 }, { id: 12 }] };
    }
    if (path === "/data/wow/journal-instance/2") {
      return { name: "Pit", encounters: [{ id: 20 }] };
    }
    if (path === "/data/wow/journal-instance/3") throw new Error("instance down");
    if (path === "/data/wow/journal-encounter/10") {
      return { name: "First", items: [{ item: { id: 100 } }] };
    }
    if (path === "/data/wow/journal-encounter/11") throw new Error("encounter down");
    if (path === "/data/wow/journal-encounter/12") {
      return { name: "Last", items: [{ item: { id: 102 } }] };
    }
    if (path === "/data/wow/journal-encounter/20") {
      return { name: "Boss", items: [{ item: { id: 200 } }] };
    }
    if (path === "/data/wow/item/100") return equippable(100, "First Helm");
    if (path === "/data/wow/item/102") return equippable(102, "Last Helm");
    if (path === "/data/wow/item/200") throw new Error("item down");
    throw new Error(`unexpected ${path}`);
  };
  const fetchIcon = async (itemId) => {
    if (itemId === 100) throw new Error("icon down");
    return `https://icons.example/${itemId}.jpg`;
  };
  return { calls, fetchData, fetchIcon };
}

test("the catalog uses the live journal expansion and skips one failed entry", async () => {
  const world = catalogWorld();
  const warnings = [];
  const original = log.warn;
  log.warn = (event, details) => warnings.push({ event, details });
  try {
    const items = await loadGearCatalog("us", world);
    const byId = new Map(items.map((item) => [item.id, item]));
    assert.deepEqual([...byId.keys()].sort((left, right) => left - right), [100, 102]);
    assert.equal(byId.get(100).canReach344, false);
    assert.equal(byId.get(100).iconUrl, null);
    assert.equal(byId.get(102).canReach344, true);
    assert.equal(byId.get(102).iconUrl, "https://icons.example/102.jpg");
    assert.equal(byId.get(102).source.instance, "Raid");
    assert.equal(byId.get(102).source.encounter, "Last");
    assert.deepEqual(warnings, [{ event: "gear_catalog_partial", details: { failedInstances: 1 } }]);
    assert.equal(world.calls.some((call) => call[0] === "/data/wow/journal-expansion/10"), false);
    assert.deepEqual(world.calls[0], ["/data/wow/journal-expansion/index", "static-us"]);
    assert.deepEqual(world.calls[1], ["/data/wow/journal-expansion/70", "static-us"]);
    assert.equal(world.calls.some((call) => call[0] === "/data/wow/journal-expansion/40"), true);
  } finally {
    log.warn = original;
  }
});

test("Current Season is used when its journal lists raids", async () => {
  const calls = [];
  const fetchData = async (path, namespace) => {
    calls.push([path, namespace]);
    if (path === "/data/wow/journal-expansion/index") {
      return {
        tiers: [
          { id: 40, name: "Midnight" },
          { id: 70, name: "Current Season" },
        ],
      };
    }
    if (path === "/data/wow/journal-expansion/70") {
      return {
        id: 70,
        name: "Current Season",
        raids: [{ id: 1, name: "Raid" }],
        dungeons: [],
      };
    }
    if (path === "/data/wow/journal-instance/1") {
      return { name: "Raid", encounters: [{ id: 10 }, { id: 11 }, { id: 12 }] };
    }
    if (path === "/data/wow/journal-encounter/10") return { name: "First", items: [{ item: { id: 100 } }] };
    if (path === "/data/wow/journal-encounter/11") return { name: "Middle", items: [] };
    if (path === "/data/wow/journal-encounter/12") return { name: "Last", items: [{ item: { id: 102 } }] };
    if (path === "/data/wow/item/100") return equippable(100, "First Helm");
    if (path === "/data/wow/item/102") return equippable(102, "Last Helm");
    throw new Error(`unexpected ${path}`);
  };
  const items = await loadGearCatalog("us", {
    fetchData,
    fetchIcon: async () => "https://icons.example/item.jpg",
  });
  assert.deepEqual(items.map((item) => [item.id, item.canReach344]).sort((left, right) => left[0] - right[0]), [
    [100, false],
    [102, true],
  ]);
  assert.equal(calls.some((call) => call[0] === "/data/wow/journal-expansion/40"), false);
});

test("catalog items keep quality, stats, armor, and spell descriptions", async () => {
  const items = await loadGearCatalog("us", {
    fetchData: async (path) => {
      if (path === "/data/wow/journal-expansion/index") {
        return { tiers: [{ id: 1, name: "Midnight", raids: [{ id: 8, name: "Raid" }] }] };
      }
      if (path === "/data/wow/journal-instance/8") {
        return { name: "Raid", encounters: [{ id: 80 }] };
      }
      if (path === "/data/wow/journal-encounter/80") {
        return { name: "Boss", items: [{ item: { id: 500 } }, { item: { id: 501 } }, { item: { id: 502 } }] };
      }
      if (path === "/data/wow/item/500") {
        return {
          id: 500,
          name: "Tooltip Helm",
          is_equippable: true,
          inventory_type: { type: "HEAD" },
          item_class: { name: "Armor" },
          item_subclass: { name: "Cloth" },
          quality: { type: "EPIC" },
          preview_item: {
            level: { value: 17 },
            armor: { value: 42 },
            stats: [
              { type: { name: "Intellect" }, value: 15 },
              { type: { name: "Stamina" }, value: 0 },
              { type: { name: "" }, value: 3 },
            ],
            spells: [
              { description: "Equip: Gain a spark." },
              { description: "  " },
              { description: "Use: Explode." },
            ],
          },
        };
      }
      if (path === "/data/wow/item/501") {
        return {
          id: 501,
          name: "Haste Band",
          is_equippable: true,
          inventory_type: { type: "FINGER" },
          item_subclass: { name: "Miscellaneous" },
          level: 89,
          preview_item: { quality: { type: "RARE" } },
          stats: [{ type: { name: "Haste" }, value: 8 }],
        };
      }
      if (path === "/data/wow/item/502") {
        return {
          id: 502,
          name: "Legendary Band",
          is_equippable: true,
          inventory_type: { type: "FINGER" },
          quality: { type: "LEGENDARY" },
        };
      }
      throw new Error(path);
    },
    fetchIcon: async () => null,
  });
  const helm = items.find((item) => item.id === 500);
  const band = items.find((item) => item.id === 501);
  assert.equal(helm.quality, "epic");
  assert.deepEqual(helm.stats, [{ name: "Intellect", value: 15 }]);
  assert.equal(helm.armor, 42);
  assert.deepEqual(helm.spells, ["Equip: Gain a spark.", "Use: Explode."]);
  assert.equal(helm.itemSubclass, "Cloth");
  assert.equal(helm.baseItemLevel, 17);
  assert.equal(band, undefined);
  const legendary = items.find((item) => item.id === 502);
  assert.equal(legendary.quality, "legendary");
  assert.deepEqual(items.map((item) => item.id).sort((left, right) => left - right), [500, 502]);
});

test("a catalog with no usable items throws BlizzardFailure", async () => {
  const warnings = [];
  const original = log.warn;
  log.warn = (event, details) => warnings.push({ event, details });
  try {
    await assert.rejects(
      () => loadGearCatalog("us", {
        fetchData: async (path) => {
          if (path === "/data/wow/journal-expansion/index") {
            return { tiers: [{ id: 40, name: "Midnight" }] };
          }
          if (path === "/data/wow/journal-expansion/40") {
            return { id: 40, raids: [{ id: 3, name: "Broken" }] };
          }
          throw new Error("instance down");
        },
        fetchIcon: async () => null,
      }),
      { name: "BlizzardFailure" },
    );
    assert.deepEqual(warnings, [
      { event: "gear_catalog_partial", details: { failedInstances: 1 } },
      {
        event: "gear_catalog_failed",
        details: { stage: "items", tierCount: 1, instanceCount: 1, uniqueItemCount: 0 },
      },
    ]);
  } finally {
    log.warn = original;
  }
});

test("an empty expansion journal falls back to the newest instances", async () => {
  const calls = [];
  const instances = Array.from({ length: 13 }, (_, index) => ({ id: index + 1, name: `Instance ${index + 1}` }));
  const fetchData = async (path) => {
    calls.push(path);
    if (path === "/data/wow/journal-expansion/index") return { tiers: [] };
    if (path === "/data/wow/journal-instance/index") return { instances };
    if (path === "/data/wow/journal-instance/13") {
      return {
        name: "Newest",
        category: { type: "RAID" },
        encounters: [{ id: 90 }, { id: 91 }, { id: 92 }],
      };
    }
    if (path.startsWith("/data/wow/journal-instance/")) return { name: "Older", encounters: [] };
    if (path === "/data/wow/journal-encounter/90") return { name: "First", items: [{ item: { id: 300 } }] };
    if (path === "/data/wow/journal-encounter/91") return { name: "Middle", items: [] };
    if (path === "/data/wow/journal-encounter/92") return { name: "Last", items: [{ item: { id: 301 } }] };
    if (path === "/data/wow/item/300") return equippable(300, "First Helm");
    if (path === "/data/wow/item/301") return equippable(301, "Last Helm");
    throw new Error(`unexpected ${path}`);
  };
  const items = await loadGearCatalog("us", {
    fetchData,
    fetchIcon: async () => "https://icons.example/item.jpg",
  });
  assert.deepEqual(items.map((item) => [item.id, item.canReach344]).sort((left, right) => left[0] - right[0]), [
    [300, false],
    [301, true],
  ]);
  assert.equal(calls.includes("/data/wow/journal-instance/index"), true);
  assert.equal(calls.includes("/data/wow/journal-instance/1"), true);
  assert.equal(calls.includes("/data/wow/journal-instance/13"), true);
});

test("the midnight tier keeps every instance and skips rare items", async () => {
  const calls = [];
  const dungeons = Array.from({ length: 13 }, (_, index) => ({
    id: index + 1,
    name: index === 12 ? "Coiled Altar" : `Dungeon ${index + 1}`,
  }));
  const fetchData = async (path) => {
    calls.push(path);
    if (path === "/data/wow/journal-expansion/index") {
      return { tiers: [{ id: 40, name: "Midnight" }] };
    }
    if (path === "/data/wow/journal-expansion/40") {
      return { id: 40, name: "Midnight", raids: [], dungeons };
    }
    if (path === "/data/wow/mythic-keystone/season/index") return { current_season: { id: 1 } };
    if (path === "/data/wow/mythic-keystone/season/1") return { dungeons: [{ id: 9 }] };
    if (path === "/data/wow/mythic-keystone/dungeon/9") return { name: "Maze Overlook" };
    if (path === "/data/wow/journal-instance/index") {
      return { instances: [{ id: 99, name: "Maze Overlook" }] };
    }
    if (path === "/data/wow/journal-instance/13") {
      return { name: "Coiled Altar", encounters: [{ id: 130 }] };
    }
    if (path === "/data/wow/journal-instance/99") {
      return { name: "Maze Overlook", encounters: [{ id: 990 }] };
    }
    if (path.startsWith("/data/wow/journal-instance/")) return { name: "Dungeon", encounters: [] };
    if (path === "/data/wow/journal-encounter/130") {
      return {
        name: "Boss",
        items: [{ item: { id: 500 } }, { item: { id: 501 } }],
      };
    }
    if (path === "/data/wow/journal-encounter/990") {
      return { name: "Warlord", items: [{ item: { id: 777 } }] };
    }
    if (path === "/data/wow/item/500") {
      return {
        ...equippable(500, "Maze-roa, Warlord's Fury"),
        inventory_type: { type: "WEAPON" },
      };
    }
    if (path === "/data/wow/item/501") {
      return {
        ...equippable(501, "Gauntlets of the Avian Sentinel"),
        quality: { type: "RARE" },
        inventory_type: { type: "HANDS" },
      };
    }
    if (path === "/data/wow/item/777") return equippable(777, "Overlook Band");
    throw new Error(`unexpected ${path}`);
  };
  const items = await loadGearCatalog("us", {
    fetchData,
    fetchIcon: async () => null,
  });
  assert.equal(calls.includes("/data/wow/journal-instance/1"), true);
  assert.equal(calls.includes("/data/wow/journal-instance/13"), true);
  assert.equal(calls.includes("/data/wow/journal-instance/99"), true);
  assert.deepEqual(items.map((item) => item.name).sort(), ["Maze-roa, Warlord's Fury", "Overlook Band"]);
});

test("a journal with no tiers and no instances logs gear_catalog_failed", async () => {
  const warnings = [];
  const original = log.warn;
  log.warn = (event, details) => warnings.push({ event, details });
  try {
    await assert.rejects(
      () => loadGearCatalog("us", {
        fetchData: async (path) => {
          if (path === "/data/wow/journal-expansion/index") return {};
          if (path === "/data/wow/journal-instance/index") return { instances: [] };
          throw new Error(`unexpected ${path}`);
        },
        fetchIcon: async () => null,
      }),
      { name: "BlizzardFailure" },
    );
    assert.deepEqual(warnings, [{
      event: "gear_catalog_failed",
      details: { stage: "tiers", tierCount: 0, instanceCount: 0, uniqueItemCount: 0 },
    }]);
  } finally {
    log.warn = original;
  }
});

test("Current Season still gains The Venomous Abyss when it only lists older raids", async () => {
  const calls = [];
  const fetchData = async (path, namespace) => {
    calls.push([path, namespace]);
    if (path === "/data/wow/journal-expansion/index") {
      return {
        tiers: [
          { id: 40, name: "Midnight" },
          { id: 70, name: "Current Season" },
        ],
      };
    }
    if (path === "/data/wow/journal-expansion/70") {
      return {
        id: 70,
        name: "Current Season",
        raids: [
          { id: 11, name: "March on Quel'Danas" },
          { id: 12, name: "The Voidspire" },
        ],
        dungeons: [
          { id: 13, name: "Predaxas" },
          { id: 14, name: "Thorm'belan" },
        ],
      };
    }
    if (path === "/data/wow/journal-instance/index") {
      return {
        instances: [
          { id: 11, name: "March on Quel'Danas" },
          { id: 12, name: "The Voidspire" },
          { id: 13, name: "Predaxas" },
          { id: 14, name: "Thorm'belan" },
          { id: 40, name: "The Venomous Abyss" },
          { id: 77, name: "Maze Overlook" },
        ],
      };
    }
    if (path === "/data/wow/mythic-keystone/season/index") return { current_season: { id: 16 } };
    if (path === "/data/wow/mythic-keystone/season/16") return { dungeons: [{ id: 4 }] };
    if (path === "/data/wow/mythic-keystone/dungeon/4") return { name: "Maze Overlook" };
    if (path === "/data/wow/journal-instance/11") {
      return {
        name: "March on Quel'Danas",
        category: { type: "RAID" },
        encounters: [{ id: 111 }, { id: 112 }, { id: 113 }],
      };
    }
    if (path === "/data/wow/journal-instance/12") return { name: "The Voidspire", encounters: [] };
    if (path === "/data/wow/journal-instance/13") return { name: "Predaxas", encounters: [] };
    if (path === "/data/wow/journal-instance/14") return { name: "Thorm'belan", encounters: [] };
    if (path === "/data/wow/journal-instance/40") {
      return {
        name: "The Venomous Abyss",
        encounters: [{ id: 401 }, { id: 402 }, { id: 403 }],
      };
    }
    if (path === "/data/wow/journal-instance/77") {
      return { name: "Maze Overlook", encounters: [{ id: 770 }] };
    }
    if (path === "/data/wow/journal-encounter/111") {
      return { name: "First", items: [{ item: { id: 1100 } }] };
    }
    if (path === "/data/wow/journal-encounter/112") return { name: "Middle", items: [] };
    if (path === "/data/wow/journal-encounter/113") return { name: "Last", items: [] };
    if (path === "/data/wow/journal-encounter/401") {
      return { name: "Chimaerus", items: [{ item: { id: 4000 } }] };
    }
    if (path === "/data/wow/journal-encounter/402") return { name: "Beloren", items: [] };
    if (path === "/data/wow/journal-encounter/403") {
      return {
        name: "The Coiled Altar",
        items: [{ item: { id: 4001 } }, { item: { id: 4002 } }],
      };
    }
    if (path === "/data/wow/journal-encounter/770") {
      return { name: "Overlook", items: [{ item: { id: 7700 } }] };
    }
    if (path === "/data/wow/item/1100") return weapon(1100, "Quel'Danas Warblade");
    if (path === "/data/wow/item/4000") return weapon(4000, "Early Abyss Blade");
    if (path === "/data/wow/item/4001") return weapon(4001, "Maze-roa, Warlord's Fury");
    if (path === "/data/wow/item/4002") return weapon(4002, "Side Blade", "WEAPON");
    if (path === "/data/wow/item/7700") return equippable(7700, "Overlook Cowl");
    throw new Error(`unexpected ${path}`);
  };

  const items = await loadGearCatalog("us", {
    fetchData,
    fetchIcon: async () => "https://icons.example/item.jpg",
  });
  const paths = calls.map((call) => call[0]);
  const maze = items.find((item) => item.name === "Maze-roa, Warlord's Fury");
  const early = items.find((item) => item.name === "Early Abyss Blade");
  assert.equal(paths.filter((path) => path === "/data/wow/journal-instance/index").length, 1);
  assert.deepEqual(calls.find((call) => call[0] === "/data/wow/journal-instance/index"), [
    "/data/wow/journal-instance/index",
    "static-us",
  ]);
  assert.equal(paths.includes("/data/wow/journal-expansion/40"), false);
  assert.equal(paths.includes("/data/wow/journal-instance/11"), true);
  assert.equal(paths.includes("/data/wow/journal-instance/12"), true);
  assert.equal(paths.includes("/data/wow/journal-instance/13"), true);
  assert.equal(paths.includes("/data/wow/journal-instance/14"), true);
  assert.equal(paths.includes("/data/wow/journal-instance/40"), true);
  assert.equal(paths.includes("/data/wow/journal-instance/77"), true);
  assert.equal(maze.inventoryType, "TWOHWEAPON");
  assert.equal(maze.canReach344, true);
  assert.deepEqual(maze.source, {
    instance: "The Venomous Abyss",
    encounter: "The Coiled Altar",
    encounterIndex: 2,
  });
  assert.equal(early.canReach344, false);
  assert.equal(items.some((item) => item.name === "Quel'Danas Warblade"), true);
  assert.equal(items.some((item) => item.name === "Side Blade"), true);
  assert.equal(items.some((item) => item.name === "Overlook Cowl"), true);

  const result = selectGearCandidates({
    character: {
      name: "Digikaz",
      level: 90,
      class: "Paladin",
      activeSpec: "Retribution",
      items: { mainHand: { itemId: 1, itemLevel: 331 } },
    },
    slot: "mainHand",
    spec: { className: "Paladin", name: "Retribution", primaryStat: "Strength" },
    catalog: items,
  });
  assert.deepEqual(result.candidates.map((candidate) => candidate.name), [
    "Quel'Danas Warblade",
    "Early Abyss Blade",
    "Maze-roa, Warlord's Fury",
  ]);
  assert.deepEqual(
    result.candidates.find((candidate) => candidate.name === "Maze-roa, Warlord's Fury").levelOptions,
    [331, 334, 344],
  );
  assert.deepEqual(
    result.candidates.find((candidate) => candidate.name === "Early Abyss Blade").levelOptions,
    [331, 334],
  );
  assert.equal(result.candidates.some((candidate) => candidate.name === "Side Blade"), false);
});

test("a tier that already lists the season raid does not load a second copy", async () => {
  const calls = [];
  const fetchData = async (path) => {
    calls.push(path);
    if (path === "/data/wow/journal-expansion/index") {
      return { tiers: [{ id: 70, name: "Current Season" }] };
    }
    if (path === "/data/wow/journal-expansion/70") {
      return {
        id: 70,
        name: "Current Season",
        raids: [{ id: 40, name: "The Venomous Abyss" }],
        dungeons: [],
      };
    }
    if (path === "/data/wow/journal-instance/index") {
      return {
        instances: [
          { id: 40, name: "The Venomous Abyss" },
          { id: 999, name: "The Venomous Abyss" },
          { id: 77, name: "Maze Overlook" },
        ],
      };
    }
    if (path === "/data/wow/mythic-keystone/season/index") return { current_season: { id: 16 } };
    if (path === "/data/wow/mythic-keystone/season/16") return { dungeons: [{ id: 4 }] };
    if (path === "/data/wow/mythic-keystone/dungeon/4") return { name: "Maze Overlook" };
    if (path === "/data/wow/journal-instance/40") {
      return { name: "The Venomous Abyss", encounters: [{ id: 401 }, { id: 402 }] };
    }
    if (path === "/data/wow/journal-instance/77") return { name: "Maze Overlook", encounters: [] };
    if (path === "/data/wow/journal-encounter/401") return { name: "Chimaerus", items: [] };
    if (path === "/data/wow/journal-encounter/402") {
      return { name: "The Coiled Altar", items: [{ item: { id: 4001 } }] };
    }
    if (path === "/data/wow/item/4001") return weapon(4001, "Maze-roa, Warlord's Fury");
    throw new Error(`unexpected ${path}`);
  };

  const items = await loadGearCatalog("us", {
    fetchData,
    fetchIcon: async () => null,
  });
  assert.equal(calls.filter((path) => path === "/data/wow/journal-instance/index").length, 1);
  assert.equal(calls.includes("/data/wow/journal-instance/999"), false);
  assert.equal(calls.filter((path) => path === "/data/wow/journal-instance/40").length, 1);
  assert.equal(items.find((item) => item.name === "Maze-roa, Warlord's Fury").canReach344, true);
});

function mainHandWeapon(id, name, iconUrl) {
  return {
    id,
    name,
    iconUrl,
    inventoryType: "TWOHWEAPON",
    itemClass: "Weapon",
    itemSubclass: "Sword",
    quality: "epic",
    primaryStats: ["Strength"],
    canReach344: true,
    source: { instance: "The Venomous Abyss", encounter: "The Coiled Altar", encounterIndex: 2 },
    stats: [],
    armor: null,
    spells: [],
  };
}

test("gear swap backfills missing candidate icons onto the cached catalog items", async () => {
  const soulcleaver = mainHandWeapon(1, "Devouring Vanguard's Soulcleaver", null);
  const bellamy = mainHandWeapon(2, "Bellamy's Final Judgement", null);
  const blossombarb = mainHandWeapon(3, "Beastly Blossombarb", "https://icons.example/blossombarb.jpg");
  const catalog = [soulcleaver, bellamy, blossombarb];
  const selected = selectGearCandidates({
    character: {
      level: 90,
      class: "Paladin",
      activeSpec: "Retribution",
      items: { mainHand: { itemId: 9, itemLevel: 331 } },
    },
    slot: "mainHand",
    spec: { className: "Paladin", name: "Retribution", primaryStat: "Strength" },
    catalog,
  });
  const fetched = [];
  await backfillCandidateIcons(catalog, selected.candidates, async (itemId) => {
    fetched.push(itemId);
    if (itemId === 2) throw new Error("blizzard 429");
    if (itemId === 1) return "https://icons.example/soulcleaver.jpg";
    return null;
  });

  const byId = new Map(selected.candidates.map((candidate) => [candidate.itemId, candidate]));
  assert.deepEqual(fetched.sort((left, right) => left - right), [1, 2]);
  assert.equal(byId.get(1).iconUrl, "https://icons.example/soulcleaver.jpg");
  assert.equal(soulcleaver.iconUrl, "https://icons.example/soulcleaver.jpg");
  assert.equal(byId.get(2).iconUrl, null);
  assert.equal(bellamy.iconUrl, null);
  assert.equal(byId.get(3).iconUrl, "https://icons.example/blossombarb.jpg");
  assert.equal(blossombarb.iconUrl, "https://icons.example/blossombarb.jpg");
});

test("icon backfill keeps at most six icon requests in flight", async () => {
  let active = 0;
  let maxActive = 0;
  const catalog = [];
  const candidates = [];
  for (let id = 1; id <= 12; id += 1) {
    catalog.push({ id, iconUrl: null });
    candidates.push({ itemId: id, iconUrl: null });
  }
  await backfillCandidateIcons(catalog, candidates, async (itemId) => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => setTimeout(resolve, 20));
    active -= 1;
    return `https://icons.example/${itemId}.jpg`;
  });
  assert.equal(maxActive, 6);
  assert.equal(catalog.every((item) => item.iconUrl === `https://icons.example/${item.id}.jpg`), true);
  assert.equal(candidates.every((candidate) => candidate.iconUrl === `https://icons.example/${candidate.itemId}.jpg`), true);
});
