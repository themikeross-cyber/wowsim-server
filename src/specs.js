const oneHandMain = ["WEAPON", "WEAPONMAINHAND"];
const oneHandOff = ["WEAPON", "WEAPONOFFHAND"];
const twoHand = ["TWOHWEAPON"];
const shield = ["SHIELD"];
const holdable = ["HOLDABLE"];
const ranged = ["RANGED", "RANGEDRIGHT"];
const casterMain = ["WEAPON", "WEAPONMAINHAND", "TWOHWEAPON", "RANGEDRIGHT"];
const casterOff = ["HOLDABLE"];
const hybridMain = ["WEAPON", "WEAPONMAINHAND", "TWOHWEAPON"];
const shieldOff = ["SHIELD", "HOLDABLE"];
const furyMain = ["WEAPON", "WEAPONMAINHAND", "TWOHWEAPON"];
const furyOff = ["WEAPON", "WEAPONOFFHAND", "TWOHWEAPON"];

function rule(mainHand, offHand) {
  return { mainHand, offHand };
}

// Inventory types each spec can equip. Every playable specialization needs an entry.
const weaponRules = {
  "Death Knight|Blood": rule(twoHand, []),
  "Death Knight|Frost": rule(furyMain, oneHandOff),
  "Death Knight|Unholy": rule(twoHand, []),
  "Demon Hunter|Havoc": rule(oneHandMain, oneHandOff),
  "Demon Hunter|Vengeance": rule(oneHandMain, oneHandOff),
  "Demon Hunter|Devourer": rule(oneHandMain, oneHandOff),
  "Druid|Balance": rule(hybridMain, holdable),
  "Druid|Feral": rule(twoHand, []),
  "Druid|Guardian": rule(twoHand, []),
  "Druid|Restoration": rule(hybridMain, holdable),
  "Evoker|Augmentation": rule(hybridMain, holdable),
  "Evoker|Devastation": rule(hybridMain, holdable),
  "Evoker|Preservation": rule(hybridMain, holdable),
  "Hunter|Beast Mastery": rule(ranged, []),
  "Hunter|Marksmanship": rule(ranged, []),
  "Hunter|Survival": rule(twoHand, []),
  "Mage|Arcane": rule(casterMain, casterOff),
  "Mage|Fire": rule(casterMain, casterOff),
  "Mage|Frost": rule(casterMain, casterOff),
  "Monk|Brewmaster": rule(twoHand, []),
  "Monk|Mistweaver": rule(hybridMain, holdable),
  "Monk|Windwalker": rule(oneHandMain, oneHandOff),
  "Paladin|Holy": rule(oneHandMain, shieldOff),
  "Paladin|Protection": rule(oneHandMain, shield),
  "Paladin|Retribution": rule(twoHand, []),
  "Priest|Discipline": rule(casterMain, casterOff),
  "Priest|Holy": rule(casterMain, casterOff),
  "Priest|Shadow": rule(casterMain, casterOff),
  "Rogue|Assassination": rule(oneHandMain, oneHandOff),
  "Rogue|Outlaw": rule(oneHandMain, oneHandOff),
  "Rogue|Subtlety": rule(oneHandMain, oneHandOff),
  "Shaman|Elemental": rule(hybridMain, shieldOff),
  "Shaman|Enhancement": rule(oneHandMain, oneHandOff),
  "Shaman|Restoration": rule(hybridMain, shieldOff),
  "Warlock|Affliction": rule(casterMain, casterOff),
  "Warlock|Demonology": rule(casterMain, casterOff),
  "Warlock|Destruction": rule(casterMain, casterOff),
  "Warrior|Arms": rule(twoHand, []),
  "Warrior|Fury": rule(furyMain, furyOff),
  "Warrior|Protection": rule(oneHandMain, shield),
};

const primaryStats = {
  "Death Knight|Blood": "Strength",
  "Death Knight|Frost": "Strength",
  "Death Knight|Unholy": "Strength",
  "Demon Hunter|Havoc": "Agility",
  "Demon Hunter|Vengeance": "Agility",
  "Demon Hunter|Devourer": "Intellect",
  "Druid|Balance": "Intellect",
  "Druid|Feral": "Agility",
  "Druid|Guardian": "Agility",
  "Druid|Restoration": "Intellect",
  "Evoker|Augmentation": "Intellect",
  "Evoker|Devastation": "Intellect",
  "Evoker|Preservation": "Intellect",
  "Hunter|Beast Mastery": "Agility",
  "Hunter|Marksmanship": "Agility",
  "Hunter|Survival": "Agility",
  "Mage|Arcane": "Intellect",
  "Mage|Fire": "Intellect",
  "Mage|Frost": "Intellect",
  "Monk|Brewmaster": "Agility",
  "Monk|Mistweaver": "Intellect",
  "Monk|Windwalker": "Agility",
  "Paladin|Holy": "Intellect",
  "Paladin|Protection": "Strength",
  "Paladin|Retribution": "Strength",
  "Priest|Discipline": "Intellect",
  "Priest|Holy": "Intellect",
  "Priest|Shadow": "Intellect",
  "Rogue|Assassination": "Agility",
  "Rogue|Outlaw": "Agility",
  "Rogue|Subtlety": "Agility",
  "Shaman|Elemental": "Intellect",
  "Shaman|Enhancement": "Agility",
  "Shaman|Restoration": "Intellect",
  "Warlock|Affliction": "Intellect",
  "Warlock|Demonology": "Intellect",
  "Warlock|Destruction": "Intellect",
  "Warrior|Arms": "Strength",
  "Warrior|Fury": "Strength",
  "Warrior|Protection": "Strength",
};

export function weaponRule(className, specName) {
  return weaponRules[`${className}|${specName}`] ?? null;
}

export function specsMissingFromWeaponTable(specializations) {
  const missing = [];
  for (const spec of specializations ?? []) {
    if (!weaponRule(spec?.className, spec?.name)) {
      missing.push({ className: spec?.className, name: spec?.name });
    }
  }
  return missing;
}

function localSpecializations() {
  return Object.keys(weaponRules).map((key, index) => {
    const divider = key.indexOf("|");
    return {
      id: index + 1,
      className: key.slice(0, divider),
      name: key.slice(divider + 1),
      primaryStat: primaryStats[key],
    };
  });
}

export function listPlayableSpecializations() {
  return localSpecializations();
}

export async function fetchSpecializations() {
  return localSpecializations();
}

export function findSpecialization(specializations, className, specName) {
  return specializations.find((spec) => spec.className === className && spec.name === specName) ?? null;
}
