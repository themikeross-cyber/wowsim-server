import assert from "node:assert/strict";
import test from "node:test";
import { buildSimcProfile } from "./simcProfile.js";

function retPaladin(overrides = {}) {
  return {
    game: "midnight",
    name: "Liadra",
    level: 90,
    race: "Blood Elf",
    class: "Paladin",
    activeSpec: "Retribution",
    region: "us",
    realm: "Area 52",
    talentLoadout: "BEEAExampleRetributionLoadoutCode1",
    items: {
      head: { itemId: 237657, itemLevel: 289, bonusIds: [6652, 10390, 10255], enchantIds: [7334] },
      neck: { itemId: 250247, itemLevel: 285, gemIds: [213743, 213455] },
      shoulders: { itemId: 249977, itemLevel: 289, bonusIds: [13574] },
      back: { itemId: 235499, itemLevel: 280 },
      chest: { itemId: 249982, itemLevel: 289, enchantIds: [7364], bonusIds: [40, 12239] },
      wrist: { itemId: 249304, itemLevel: 286 },
      hands: { itemId: 249980, itemLevel: 289 },
      waist: { itemId: 244595, itemLevel: 282, bonusIds: [12247, 12246], craftedStats: [49, 36] },
      legs: { itemId: 257004, itemLevel: 288 },
      feet: { itemId: 256975, itemLevel: 288 },
      ring1: { itemId: 251217, itemLevel: 284, enchantIds: [7995], gemIds: [213470], bonusIds: [13441] },
      ring2: { itemId: 193001, itemLevel: 276, craftedStats: [32, 36] },
      trinket1: { itemId: 249343, itemLevel: 289 },
      trinket2: { itemId: 193701, itemLevel: 289 },
      mainHand: { itemId: 259951, itemLevel: 290, bonusIds: [6652, 12774], enchantIds: [7409] },
    },
    ...overrides,
  };
}

const profile = `paladin="Liadra"
level=90
race=blood_elf
region=us
server=area_52
role=attack
spec=retribution
talents=BEEAExampleRetributionLoadoutCode1
head=,id=237657,bonus_id=6652/10390/10255,enchant_id=7334
neck=,id=250247,gem_id=213743/213455
shoulder=,id=249977,bonus_id=13574
back=,id=235499
chest=,id=249982,bonus_id=40/12239,enchant_id=7364
wrist=,id=249304
hands=,id=249980
waist=,id=244595,bonus_id=12247/12246,crafted_stats=49/36
legs=,id=257004
feet=,id=256975
finger1=,id=251217,bonus_id=13441,enchant_id=7995,gem_id=213470
finger2=,id=193001,ilevel=276,crafted_stats=32/36
trinket1=,id=249343
trinket2=,id=193701
main_hand=,id=259951,bonus_id=6652/12774,enchant_id=7409
`;

test("maps Midnight slots and omits empty or unneeded item fields", () => {
  const text = buildSimcProfile(retPaladin());
  assert.equal(text, profile);
  assert.equal(text.includes("off_hand="), false);
  assert.equal(text.includes("shoulders="), false);
  assert.match(text, /^back=,id=235499$/m);
  assert.equal(text.includes("waist=") && text.includes("waist=,id=244595,bonus_id=12247/12246,crafted_stats=49/36"), true);
  assert.equal(text.includes("ilevel=282"), false);
});

test("throws when the active spec has no talent loadout", () => {
  assert.throws(
    () => buildSimcProfile(retPaladin({ talentLoadout: null })),
    { name: "SimcProfileError", message: "Missing talent loadout" },
  );
  const withoutTalents = retPaladin();
  delete withoutTalents.talentLoadout;
  assert.throws(
    () => buildSimcProfile(withoutTalents),
    { name: "SimcProfileError", message: "Missing talent loadout" },
  );
});

test("Devourer is a ranged caster", () => {
  const text = buildSimcProfile(retPaladin({
    class: "Demon Hunter",
    activeSpec: "Devourer",
    race: "Night Elf",
  }));
  assert.match(text, /^demon_hunter="Liadra"$/m);
  assert.match(text, /^role=spell$/m);
  assert.match(text, /^spec=devourer$/m);
});

test("a gear swap replaces an equipped slot and fills an empty slot", () => {
  const replaced = buildSimcProfile(retPaladin(), { slot: "head", itemId: 999, itemLevel: 300 });
  assert.match(replaced, /^head=,id=999,ilevel=300,enchant_id=7334$/m);
  assert.equal(replaced.includes("bonus_id=6652/10390/10255"), false);
  assert.match(replaced, /^neck=,id=250247,gem_id=213743\/213455$/m);
  assert.match(replaced, /^waist=,id=244595,bonus_id=12247\/12246,crafted_stats=49\/36$/m);

  const filled = buildSimcProfile(retPaladin(), { slot: "offHand", itemId: 42, itemLevel: 250 });
  assert.match(filled, /^off_hand=,id=42,ilevel=250$/m);
  assert.match(filled, /^main_hand=,id=259951,bonus_id=6652\/12774,enchant_id=7409$/m);

  const withoutLevel = buildSimcProfile(retPaladin(), { slot: "offHand", itemId: 42 });
  assert.match(withoutLevel, /^off_hand=,id=42$/m);

  const many = buildSimcProfile(retPaladin(), [
    { slot: "hands", itemId: 8, itemLevel: 10 },
    { slot: "head", itemId: 999, itemLevel: 300 },
  ]);
  assert.match(many, /^head=,id=999,ilevel=300,enchant_id=7334$/m);
  assert.match(many, /^hands=,id=8,ilevel=10$/m);
  assert.match(many, /^neck=,id=250247,gem_id=213743\/213455$/m);
  assert.equal(many.includes("bonus_id=6652/10390/10255"), false);
});

test("a gear swap carries enchants and gems, and an enchant id can replace or clear them", () => {
  const ring = buildSimcProfile(retPaladin(), { slot: "ring1", itemId: 50, itemLevel: 280 });
  assert.match(ring, /^finger1=,id=50,ilevel=280,enchant_id=7995,gem_id=213470$/m);

  const sameWeapon = buildSimcProfile(retPaladin(), { slot: "mainHand", itemId: 259951, enchantId: 8689 });
  assert.match(sameWeapon, /^main_hand=,id=259951,enchant_id=8689$/m);
  assert.equal(sameWeapon.includes("enchant_id=7409"), false);

  const cleared = buildSimcProfile(retPaladin(), { slot: "head", itemId: 999, enchantId: null });
  assert.match(cleared, /^head=,id=999$/m);
  assert.match(cleared, /^chest=,id=249982,bonus_id=40\/12239,enchant_id=7364$/m);
});

test("rejects Forever characters", () => {
  assert.throws(
    () => buildSimcProfile(retPaladin({ game: "forever", talentLoadout: null })),
    { name: "SimcProfileError", message: "SimulationCraft profiles are retail only" },
  );
});
