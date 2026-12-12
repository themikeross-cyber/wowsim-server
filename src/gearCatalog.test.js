import assert from "node:assert/strict";
import test from "node:test";
import { loadGearCatalog, matchJournalInstances, selectJournalTier } from "./gearCatalog.js";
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
