import assert from "node:assert/strict";
import test from "node:test";
import { buildCharacter, foreverSlug, validateCharacterQuery } from "./character.js";

const midnight = { region: "us", game: "midnight", name: "Thrall" };

test("realm validation accepts Area 52 and still rejects invalid characters", () => {
  assert.equal(validateCharacterQuery({ ...midnight, realm: "area-52" }), "");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area 52" }), "");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area_52" }), "Invalid realm");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area 52!" }), "Invalid realm");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area 52", name: "Hero52" }), "Invalid name");
});

test("foreverSlug keeps a hyphenated name and only suffixes a single word", () => {
  assert.equal(foreverSlug("Digi Lightbringer"), "digi-lightbringer");
  assert.equal(foreverSlug("  Digi   Lightbringer "), "digi-lightbringer");
  assert.equal(foreverSlug("digi-lightbringer"), "digi-lightbringer");
  assert.equal(foreverSlug("Xaryu"), "xaryu-forever");
  assert.equal(foreverSlug("xaryu-forever"), "xaryu-forever");
  assert.equal(foreverSlug("Xaryu Forever"), "xaryu-forever");
});

test("a forever lookup keeps a two-word slug as the display name", () => {
  const digi = buildCharacter(
    { name: "Digi", level: 60, character_class: { name: "Paladin" } },
    { equipped_items: [] },
    {},
    {},
    {},
    "digi-kaz",
    "forever",
    "us",
    [],
    "digi-kaz",
  );
  assert.equal(digi.name, "Digi Kaz");
  assert.equal(digi.characterSlug, "digi-kaz");
  assert.equal(foreverSlug(digi.name), "digi-kaz");

  const xaryu = buildCharacter(
    { name: "Xaryu", level: 60, character_class: { name: "Mage" } },
    { equipped_items: [] },
    {},
    {},
    {},
    "Xaryu",
    "forever",
    "us",
    [],
    "xaryu-forever",
  );
  assert.equal(xaryu.name, "Xaryu");
  assert.equal(xaryu.characterSlug, "xaryu-forever");
});

function rangedBow() {
  return {
    slot: { type: "RANGED" },
    name: "Grand Marshal's Repeater",
    item: { id: 18837 },
    quality: { type: "EPIC", name: "Epic" },
    level: { value: 78 },
    enchantments: [{ enchantment_id: 2523, display_string: "Sniper Scope" }],
    media: { id: 18837 },
    item_class: { name: "Weapon" },
    item_subclass: { name: "Bow" },
  };
}

test("ranged equipment maps onto items.ranged", () => {
  const character = buildCharacter(
    { name: "Xaryu", level: 60, character_class: { name: "Hunter" } },
    { equipped_items: [rangedBow()] },
    {},
    {},
    {},
    "Xaryu",
    "forever",
    "us",
  );

  assert.equal(character.items.ranged.name, "Grand Marshal's Repeater");
  assert.equal(character.items.ranged.itemId, 18837);
  assert.equal(character.items.ranged.iconId, 18837);
  assert.deepEqual(character.items.ranged.enchantIds, [2523]);
  assert.equal(character.items.ranged.tooltip.itemClass, "Weapon");
  assert.equal(character.items.ranged.tooltip.enchant, "Sniper Scope");
});

test("forever specialization groups become trees, the active spec, and talent ranks", () => {
  const inactive = {
    is_active: false,
    specializations: [
      { specialization_name: "Fire", spent_points: 51, talents: [] },
    ],
  };
  const active = {
    is_active: true,
    specializations: [
      {
        specialization_name: "Frost",
        spent_points: 31,
        talents: [
          {
            talent: { id: 37 },
            spell_tooltip: { spell: { id: 11070 } },
            talent_rank: 5,
          },
        ],
      },
      {
        specialization_name: "Arcane",
        spent_points: 20,
        talents: [
          {
            talent: { id: 74 },
            spell_tooltip: { spell: { id: 11213 } },
            talent_rank: 2,
          },
        ],
      },
      { specialization_name: "Fire", spent_points: 0, talents: [] },
    ],
  };
  const character = buildCharacter(
    { name: "Xaryu", level: 60, character_class: { name: "Mage" } },
    { equipped_items: [] },
    {},
    { specialization_groups: [inactive, active] },
    {},
    "Xaryu",
    "forever",
    "us",
  );

  assert.deepEqual(character.foreverTalents.trees, [
    { name: "Frost", points: 31 },
    { name: "Arcane", points: 20 },
    { name: "Fire", points: 0 },
  ]);
  assert.equal(character.activeSpec, "Frost");
  assert.deepEqual(character.specs, ["Frost", "Arcane"]);
  assert.deepEqual(character.foreverTalents.talents, [
    { tree: "Frost", talentId: 37, spellId: 11070, rank: 5 },
    { tree: "Arcane", talentId: 74, spellId: 11213, rank: 2 },
  ]);
  assert.equal(character.talentLoadout, undefined);

  const fallback = buildCharacter(
    { name: "Xaryu", level: 60, character_class: { name: "Mage" } },
    { equipped_items: [] },
    {},
    { specialization_groups: [inactive, { ...active, is_active: false }] },
    {},
    "Xaryu",
    "forever",
    "us",
  );
  assert.equal(fallback.activeSpec, "Fire");
  assert.deepEqual(fallback.specs, ["Fire"]);

  const midnight = buildCharacter(
    {
      name: "Thrall",
      level: 90,
      character_class: { name: "Shaman" },
      active_spec: { name: "Elemental" },
    },
    { equipped_items: [rangedBow()] },
    {},
    {
      active_specialization: { name: "Elemental" },
      specializations: [
        {
          specialization: { name: "Elemental" },
          loadouts: [{ is_active: true, talent_loadout_code: "LOADOUT" }],
        },
      ],
    },
    {},
    "Thrall",
    "midnight",
    "us",
  );
  assert.equal(midnight.activeSpec, "Elemental");
  assert.deepEqual(midnight.specs, ["Elemental"]);
  assert.equal(midnight.talentLoadout, "LOADOUT");
  assert.equal(midnight.foreverTalents, undefined);
  assert.equal(midnight.professions, undefined);
  assert.equal(midnight.items.ranged.itemId, 18837);
});

const digikazStatistics = {
  health: 832540,
  strength: { base: 620, effective: 2636 },
  agility: { base: 217, effective: 217 },
  intellect: { base: 620, effective: 644 },
  stamina: { base: 4600, effective: 41627 },
  melee_crit: { rating_bonus: 15.26087, value: 24.26087 },
  spell_crit: { rating_bonus: 15.26087, value: 24.26087 },
  ranged_crit: { rating_bonus: 15.26087, value: 24.26087 },
  melee_haste: { rating_bonus: 26.931818, value: 104.3602 },
  spell_haste: { rating_bonus: 26.931818, value: 26.93181 },
  ranged_haste: { rating_bonus: 26.931818, value: 45.971584 },
  mastery: { rating_bonus: 25.914131, value: 42.114132 },
  versatility: 0,
  versatility_damage_done_bonus: 0,
};

function characterWithStats(className, specName, statistics, game = "midnight") {
  return buildCharacter(
    {
      name: "Digikaz",
      level: 90,
      character_class: { name: className },
      active_spec: { name: specName },
    },
    { equipped_items: [] },
    statistics,
    { active_specialization: { name: specName }, specializations: [] },
    {},
    "Digikaz",
    game,
    "us",
  );
}

test("midnight haste uses spell_haste instead of the inflated melee and ranged values", () => {
  const paladin = characterWithStats("Paladin", "Retribution", digikazStatistics);
  assert.deepEqual(paladin.stats.primary, { name: "Strength", value: 2636 });
  assert.equal(paladin.stats.stamina, 41627);
  assert.equal(paladin.stats.crit, 24.3);
  assert.equal(paladin.stats.haste, 26.9);
  assert.equal(paladin.stats.mastery, 42.1);
  assert.equal(paladin.stats.versatility, 0);

  const hunter = characterWithStats("Hunter", "Beast Mastery", digikazStatistics);
  assert.equal(hunter.stats.haste, 26.9);
  assert.equal(hunter.stats.crit, 24.3);

  const mage = characterWithStats("Mage", "Fire", digikazStatistics);
  assert.deepEqual(mage.stats.primary, { name: "Intellect", value: 644 });
  assert.equal(mage.stats.haste, 26.9);
  assert.equal(mage.stats.crit, 24.3);
});

test("midnight haste falls back to rating_bonus when spell_haste is missing", () => {
  const statistics = {
    melee_haste: { rating_bonus: 28, value: 104.4 },
    ranged_haste: { rating_bonus: 28, value: 46 },
    melee_crit: { rating_bonus: 15.3, value: 24.3 },
  };
  const paladin = characterWithStats("Paladin", "Retribution", statistics);
  assert.equal(paladin.stats.haste, 28);
  assert.equal(paladin.stats.crit, 24.3);
});

test("forever stats keep classic crit and ignore retail haste fields", () => {
  const forever = characterWithStats("Paladin", "Retribution", digikazStatistics, "forever");
  assert.equal(forever.stats.strength, 2636);
  assert.equal(forever.stats.stamina, 41627);
  assert.equal(forever.stats.crit, 24.3);
  assert.equal(forever.stats.haste, undefined);
  assert.equal(forever.stats.mastery, undefined);
});
