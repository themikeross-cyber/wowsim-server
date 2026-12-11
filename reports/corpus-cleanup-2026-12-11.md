# Corpus cleanup 2026-12-11

Audit of every row in `app_corpus_chunks`. One section label was corrected. No row was deleted. No chunk content, embedding, source, or `game_version` was modified.

## Row counts

| Count | Value |
| --- | ---: |
| Rows checked | 3766 |
| Distinct ids | 3766 |
| Id range | 1–3766, no gaps |
| game_version forever | 2987 |
| game_version midnight | 779 |
| game_version other | 0 |
| Blank or whitespace-only section | 0 |
| Empty or whitespace-only content | 0 |
| Null embedding | 0 |
| Distinct section labels after the fix | 1581 |
| Distinct sources | 233 |
| Source folder disagrees with game_version | 0 |
| Exact-content groups that mix forever and midnight | 0 |
| Exact-content groups inside one source only | 50 |
| Exact-content groups across more than one source | 66 |
| Exact-content groups, total | 116 |
| Section labels changed | 1 |
| Rows deleted | 0 |

## Change applied

| Chunk id | Column | Before | After |
| ---: | --- | --- | --- |
| 364 | section | Discipline Priest (Retail Midnight Season 2, level 90) - Crafted Gear and Embellishmentss | Discipline Priest (Retail Midnight Season 2, level 90) - Crafted Gear and Embellishments |

Row 364 is `game_version` midnight, source `retail-midnight/specs/discipline-priest.md`, chunk_index 20. The extra `s` is not a word. The other embellishment labels in this table use `Embellishments`. `md5(content)` and `md5(embedding::text)` were the same before and after the update. The `WHERE` clause matched that id, `game_version = midnight`, and the old section text only.

`app-corpus/chunks.json` still has the old section string for this chunk. It was not edited. A later `npm run ingest:embed -- --table app_corpus_chunks` would delete the table and put the typo back. Proposed follow-up, not applied: change that file's section field for this chunk from the before string to the after string.

## Flags

### Stale WowSim names

These section labels still say `WowSim`. The standing rules say to flag that name and not rename it in this pass. The product name used in AGENTS.md is WoWsim99. The README title still says WowSim, so the replacement below is a proposal.

| Chunk id | game_version | Source | Current section | Proposed section | Reason |
| ---: | --- | --- | --- | --- | --- |
| 13 | midnight | retail-midnight/items/README.md | WowSim item data - Retail World of Warcraft: Midnight | WoWsim99 item data - Retail World of Warcraft: Midnight | Stale WowSim name. Not applied. |
| 1418 | forever | wow-forever/items/README.md | WowSim item data - World of Warcraft: Forever | WoWsim99 item data - World of Warcraft: Forever | Stale WowSim name. Not applied. |

No other section or source contains `WowSim`. A search of each chunk's content for `WowSim` found no other hits.

### Truncated section labels

| Chunk id | game_version | Source | Section | Reason |
| ---: | --- | --- | --- | --- |
| 166 | midnight | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight) - Racial Bonuses for | The label ends on `for`. The chunk body is the racial-bonus paragraph and does not contain a longer heading. No completion was invented. |
| 464 | midnight | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight) - Racial Bonuses for | Same truncated ending. The body does not contain the rest of the heading. Not edited. |

### Proposed section wording, not applied

| Chunk id | game_version | Source | Current section | Proposed section | Reason |
| ---: | --- | --- | --- | --- | --- |
| 746 | midnight | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Embellishments Unholy Death Knight | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Embellishments | The spec name is already in the prefix. The other spec files use `Best Embellishments` alone. This drops words, so it is a rename, not a spelling or spacing fix. |
| 777 | midnight | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usages | Windwalker Monk (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | The other voidcore labels say `Usage`. `Usages` is a real word, and the chunk body does not contain that heading, so the plural was left in place. |

### Broken or thin content

Content was not edited.

Chunks 698 and 699 in `retail-midnight/specs/shadow-priest.md` have the same 23-character body, `* Voidweaver` / `* Archon`, under two different section labels: `Single-Target Trinket Rankings` (chunk_index 17) and `Dungeon Trinket Rankings` (chunk_index 18). The rankings themselves are missing. Both rows were kept.

Forever item chunks whose body is under 80 characters. Median item-chunk length in `/items/` is 1881 characters. These look like leftover effect lines with no item name.

| Chunk id | game_version | Source | Content |
| ---: | --- | --- | --- |
| 1471 | forever | wow-forever/items/armor-cloth-chest.md | Equip: +7 Mana per 5 sec. |
| 1757 | forever | wow-forever/items/armor-leather-chest.md | Equip: +15 Spell Damage. |
| 1821 | forever | wow-forever/items/armor-leather-feet.md | Equip: +4 Mana per 5 sec. |
| 1938 | forever | wow-forever/items/armor-leather-shoulder.md | Equip: +12 Attack Power. |
| 2078 | forever | wow-forever/items/armor-mail-hands.md | Equip: +1 Daggers. Equip: +1 Stat 103. Equip: +10 Expertise. |
| 2434 | forever | wow-forever/items/back-cloaks.md | Equip: +7 Healing. |
| 2448 | forever | wow-forever/items/neck.md | Equip: +12 Attack Power. |
| 2531 | forever | wow-forever/items/off-hand-shields.md | Equip: +4 Mana per 5 sec. |
| 2541 | forever | wow-forever/items/off-hand-shields.md | Equip: +5 Stat 124. |
| 2695 | forever | wow-forever/items/weapons-bow.md | Equip: +10 Hit. |
| 2704 | forever | wow-forever/items/weapons-crossbow.md | Chance on hit: Shatter the target, dealing 49 Physical damage. |
| 2724 | forever | wow-forever/items/weapons-dagger.md | Equip: +20 Attack Power. |
| 2776 | forever | wow-forever/items/weapons-one-handed-mace.md | Equip: +68 Healing. |
| 2798 | forever | wow-forever/items/weapons-one-handed-sword.md | Each jump reduces that victim's Nature resistance by 25. Affects 5 targets. |
| 2877 | forever | wow-forever/items/weapons-two-handed-axe.md | Chance on hit: Deal 175 Fire damage. |

Forever rows whose content contains a raw `Stat <number>` instead of a stat name. These rows were kept. The number is the only stat token recorded here.

| Chunk id | game_version | Source | Stat tokens |
| ---: | --- | --- | --- |
| 1446 | forever | wow-forever/items/armor-cloth-chest.md | Stat 84 |
| 1456 | forever | wow-forever/items/armor-cloth-chest.md | Stat 124 |
| 1541 | forever | wow-forever/items/armor-cloth-hands.md | Stat 133 |
| 1813 | forever | wow-forever/items/armor-leather-feet.md | Stat 136 |
| 1939 | forever | wow-forever/items/armor-leather-shoulder.md | Stat 129 |
| 2077 | forever | wow-forever/items/armor-mail-hands.md | Stat 93 |
| 2078 | forever | wow-forever/items/armor-mail-hands.md | Stat 103 |
| 2079 | forever | wow-forever/items/armor-mail-hands.md | Stat 83 |
| 2084 | forever | wow-forever/items/armor-mail-hands.md | Stat 83 |
| 2212 | forever | wow-forever/items/armor-mail-waist.md | Stat 124 |
| 2506 | forever | wow-forever/items/off-hand-held-items.md | Stat 137 |
| 2541 | forever | wow-forever/items/off-hand-shields.md | Stat 124 |
| 2552 | forever | wow-forever/items/rings.md | Stat 84 |
| 2632 | forever | wow-forever/items/trinkets.md | Stat 132 |
| 2643 | forever | wow-forever/items/trinkets.md | Stat 124 |
| 2649 | forever | wow-forever/items/trinkets.md | Stat 135 |
| 2650 | forever | wow-forever/items/trinkets.md | Stat 135, Stat 136 |
| 2710 | forever | wow-forever/items/weapons-dagger.md | Stat 134 |
| 2723 | forever | wow-forever/items/weapons-dagger.md | Stat 119, Stat 121 |
| 2796 | forever | wow-forever/items/weapons-one-handed-sword.md | Stat 129 |
| 2824 | forever | wow-forever/items/weapons-polearm.md | Stat 101 |
| 2841 | forever | wow-forever/items/weapons-staff.md | Stat 124 |
| 2848 | forever | wow-forever/items/weapons-staff.md | Stat 119, Stat 121 |
| 2927 | forever | wow-forever/items/weapons-wand.md | Stat 84 |
| 3215 | forever | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Stat 124 |
| 3741 | forever | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Stat 124 |

### Suspected duplicate chunks

No group was merged. None of these groups mix forever and midnight. The 116 groups are a partition: 50 stay inside one source, and 66 span more than one source. Some of the 66 also repeat inside a single file; those ids are listed on the cross-source group.

#### Same source

- Ids 185, 189. midnight. Source `retail-midnight/specs/assassination-rogue.md`. Content length 190. Sections: `Assassination Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Assassination Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 254, 258. midnight. Source `retail-midnight/specs/blood-death-knight.md`. Content length 110. Sections: `Blood Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Blood Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 270, 274. midnight. Source `retail-midnight/specs/brewmaster-monk.md`. Content length 95. Sections: `Brewmaster Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Brewmaster Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 333, 337. midnight. Source `retail-midnight/specs/devourer-demon-hunter.md`. Content length 171. Sections: `Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 351, 357. midnight. Source `retail-midnight/specs/discipline-priest.md`. Content length 140. Sections: `Discipline Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`. Identical content appears more than once in the same source, under the same section. Not merged.
- Ids 353, 359. midnight. Source `retail-midnight/specs/discipline-priest.md`. Content length 102. Sections: `Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`. Identical content appears more than once in the same source, under the same section. Not merged.
- Ids 355, 361. midnight. Source `retail-midnight/specs/discipline-priest.md`. Content length 153. Sections: `Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under the same section. Not merged.
- Ids 389, 393. midnight. Source `retail-midnight/specs/enhancement-shaman.md`. Content length 1108. Sections: `Enhancement Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 390, 394. midnight. Source `retail-midnight/specs/enhancement-shaman.md`. Content length 196. Sections: `Enhancement Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 406, 410. midnight. Source `retail-midnight/specs/feral-druid.md`. Content length 1127. Sections: `Feral Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Feral Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 437, 441. midnight. Source `retail-midnight/specs/frost-death-knight.md`. Content length 205. Sections: `Frost Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 451, 455. midnight. Source `retail-midnight/specs/frost-mage.md`. Content length 151. Sections: `Frost Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Frost Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 468, 472. midnight. Source `retail-midnight/specs/fury-warrior.md`. Content length 179. Sections: `Fury Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Fury Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 483, 487. midnight. Source `retail-midnight/specs/guardian-druid.md`. Content length 1092. Sections: `Guardian Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Guardian Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 484, 488. midnight. Source `retail-midnight/specs/guardian-druid.md`. Content length 88. Sections: `Guardian Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Guardian Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 498, 502. midnight. Source `retail-midnight/specs/havoc-demon-hunter.md`. Content length 200. Sections: `Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 514, 518. midnight. Source `retail-midnight/specs/holy-paladin.md`. Content length 152. Sections: `Holy Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Holy Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 530, 534. midnight. Source `retail-midnight/specs/holy-priest.md`. Content length 160. Sections: `Holy Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Holy Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 544, 548. midnight. Source `retail-midnight/specs/marksmanship-hunter.md`. Content length 1097. Sections: `Marksmanship Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 605, 609. midnight. Source `retail-midnight/specs/protection-paladin.md`. Content length 162. Sections: `Protection Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Protection Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 623, 627. midnight. Source `retail-midnight/specs/protection-warrior.md`. Content length 158. Sections: `Protection Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Protection Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 670, 674. midnight. Source `retail-midnight/specs/retribution-paladin.md`. Content length 1037. Sections: `Retribution Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Retribution Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 671, 675. midnight. Source `retail-midnight/specs/retribution-paladin.md`. Content length 103. Sections: `Retribution Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Retribution Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 698, 699. midnight. Source `retail-midnight/specs/shadow-priest.md`. Content length 23. Sections: `Shadow Priest (Retail Midnight Season 2, level 90) - Single-Target Trinket Rankings`; `Shadow Priest (Retail Midnight Season 2, level 90) - Dungeon Trinket Rankings`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 724, 728. midnight. Source `retail-midnight/specs/survival-hunter.md`. Content length 1082. Sections: `Survival Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Survival Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 739, 743. midnight. Source `retail-midnight/specs/unholy-death-knight.md`. Content length 94. Sections: `Unholy Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 754, 758. midnight. Source `retail-midnight/specs/vengeance-demon-hunter.md`. Content length 209. Sections: `Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 857, 873, 889. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 268. Sections: `Beast Mastery Hunter (WoW Forever) - Head slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Head slot, level 60 pre-raid`; `Survival Hunter (WoW Forever) - Head slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 859, 875. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 590. Sections: `Beast Mastery Hunter (WoW Forever) - Shoulder slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Shoulder slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 861, 877. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 346. Sections: `Beast Mastery Hunter (WoW Forever) - Chest slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Chest slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 864, 880, 896. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 388. Sections: `Beast Mastery Hunter (WoW Forever) - Waist slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Waist slot, level 60 pre-raid`; `Survival Hunter (WoW Forever) - Waist slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 866, 882. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 337. Sections: `Beast Mastery Hunter (WoW Forever) - Feet slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Feet slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 869, 885. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 364. Sections: `Beast Mastery Hunter (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 870, 886. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 314. Sections: `Beast Mastery Hunter (WoW Forever) - Main hand slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Main hand slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 871, 887. forever. Source `wow-forever/bis-level-60/hunter.md`. Content length 353. Sections: `Beast Mastery Hunter (WoW Forever) - Ranged slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Ranged slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 920, 954. forever. Source `wow-forever/bis-level-60/mage.md`. Content length 238. Sections: `Arcane Mage (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`; `Frost Mage (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 921, 955. forever. Source `wow-forever/bis-level-60/mage.md`. Content length 381. Sections: `Arcane Mage (WoW Forever) - Main hand slot, level 60 pre-raid`; `Frost Mage (WoW Forever) - Main hand slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1018, 1035. forever. Source `wow-forever/bis-level-60/priest.md`. Content length 406. Sections: `Discipline Priest (WoW Forever) - Hands slot, level 60 pre-raid`; `Holy Priest (WoW Forever) - Hands slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1019, 1036. forever. Source `wow-forever/bis-level-60/priest.md`. Content length 257. Sections: `Discipline Priest (WoW Forever) - Waist slot, level 60 pre-raid`; `Holy Priest (WoW Forever) - Waist slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1044, 1061. forever. Source `wow-forever/bis-level-60/priest.md`. Content length 318. Sections: `Holy Priest (WoW Forever) - Ranged slot, level 60 pre-raid`; `Shadow Priest (WoW Forever) - Ranged slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1071, 1087, 1103. forever. Source `wow-forever/bis-level-60/rogue.md`. Content length 221. Sections: `Assassination Rogue (WoW Forever) - Hands slot, level 60 pre-raid`; `Combat Rogue (WoW Forever) - Hands slot, level 60 pre-raid`; `Subtlety Rogue (WoW Forever) - Hands slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1074, 1090. forever. Source `wow-forever/bis-level-60/rogue.md`. Content length 309. Sections: `Assassination Rogue (WoW Forever) - Feet slot, level 60 pre-raid`; `Combat Rogue (WoW Forever) - Feet slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1076, 1092, 1108. forever. Source `wow-forever/bis-level-60/rogue.md`. Content length 450. Sections: `Assassination Rogue (WoW Forever) - Trinket slot, level 60 pre-raid`; `Combat Rogue (WoW Forever) - Trinket slot, level 60 pre-raid`; `Subtlety Rogue (WoW Forever) - Trinket slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1174, 1191. forever. Source `wow-forever/bis-level-60/warlock.md`. Content length 235. Sections: `Affliction Warlock (WoW Forever) - Chest slot, level 60 pre-raid`; `Demonology Warlock (WoW Forever) - Chest slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1182, 1216. forever. Source `wow-forever/bis-level-60/warlock.md`. Content length 272. Sections: `Affliction Warlock (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`; `Destruction Warlock (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1196, 1213. forever. Source `wow-forever/bis-level-60/warlock.md`. Content length 221. Sections: `Demonology Warlock (WoW Forever) - Feet slot, level 60 pre-raid`; `Destruction Warlock (WoW Forever) - Feet slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1201, 1218. forever. Source `wow-forever/bis-level-60/warlock.md`. Content length 218. Sections: `Demonology Warlock (WoW Forever) - Off hand: held item slot, level 60 pre-raid`; `Destruction Warlock (WoW Forever) - Off hand: held item slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1202, 1219. forever. Source `wow-forever/bis-level-60/warlock.md`. Content length 222. Sections: `Demonology Warlock (WoW Forever) - Ranged slot, level 60 pre-raid`; `Destruction Warlock (WoW Forever) - Ranged slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1230, 1245. forever. Source `wow-forever/bis-level-60/warrior.md`. Content length 430. Sections: `Arms Warrior (WoW Forever) - Waist slot, level 60 pre-raid`; `Fury Warrior (WoW Forever) - Waist slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.
- Ids 1251, 1267. forever. Source `wow-forever/bis-level-60/warrior.md`. Content length 195. Sections: `Fury Warrior (WoW Forever) - Main hand slot, level 60 pre-raid`; `Protection Warrior (WoW Forever) - Main hand slot, level 60 pre-raid`. Identical content appears more than once in the same source, under different section labels. Not merged.

#### More than one source

- Ids 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 55, 57, 59, 61, 63, 65, 67, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 101, 103, 105, 107, 109, 111, 113, 116, 118, 120, 122, 124, 126. midnight. 52 sources. Content length 384. Sections: `Midnight retail items: Armor Cloth Chest`; `Midnight retail items: Armor Cloth Feet`; `Midnight retail items: Armor Cloth Hands`; `Midnight retail items: Armor Cloth Head`; `Midnight retail items: Armor Cloth Legs`; `Midnight retail items: Armor Cloth Shoulder`; `Midnight retail items: Armor Cloth Waist`; `Midnight retail items: Armor Cloth Wrist`; `Midnight retail items: Armor Leather Chest`; `Midnight retail items: Armor Leather Feet`; `Midnight retail items: Armor Leather Hands`; `Midnight retail items: Armor Leather Head`; `Midnight retail items: Armor Leather Legs`; `Midnight retail items: Armor Leather Shoulder`; `Midnight retail items: Armor Leather Waist`; `Midnight retail items: Armor Leather Wrist`; `Midnight retail items: Armor Mail Chest`; `Midnight retail items: Armor Mail Feet`; `Midnight retail items: Armor Mail Hands`; `Midnight retail items: Armor Mail Head`; `Midnight retail items: Armor Mail Legs`; `Midnight retail items: Armor Mail Shoulder`; `Midnight retail items: Armor Mail Waist`; `Midnight retail items: Armor Mail Wrist`; `Midnight retail items: Armor Plate Chest`; `Midnight retail items: Armor Plate Feet`; `Midnight retail items: Armor Plate Hands`; `Midnight retail items: Armor Plate Head`; `Midnight retail items: Armor Plate Legs`; `Midnight retail items: Armor Plate Shoulder`; `Midnight retail items: Armor Plate Waist`; `Midnight retail items: Armor Plate Wrist`; `Midnight retail items: Back Cloaks`; `Midnight retail items: Neck`; `Midnight retail items: Off Hand Held Items`; `Midnight retail items: Off Hand Shields`; `Midnight retail items: Rings`; `Midnight retail items: Trinkets`; `Midnight retail items: Weapons Bow`; `Midnight retail items: Weapons Dagger`; `Midnight retail items: Weapons Fist Weapon`; `Midnight retail items: Weapons Gun`; `Midnight retail items: Weapons One Handed Axe`; `Midnight retail items: Weapons One Handed Mace`; `Midnight retail items: Weapons One Handed Sword`; `Midnight retail items: Weapons Polearm`; `Midnight retail items: Weapons Staff`; `Midnight retail items: Weapons Two Handed Axe`; `Midnight retail items: Weapons Two Handed Mace`; `Midnight retail items: Weapons Two Handed Sword`; `Midnight retail items: Weapons Wand`; `Midnight retail items: Weapons Warglaive`. Shared item-file header copied onto each item file. Same game in every row. Not merged.
- Ids 1425, 1478, 1524, 1572, 1617, 1696, 1730, 1754, 1788, 1826, 1864, 1897, 1936, 1964, 1992, 2005, 2037, 2067, 2101, 2128, 2162, 2188, 2233, 2257, 2323, 2446, 2487, 2517, 2546, 2548, 2631, 2689, 2707, 2754, 2773, 2794, 2831, 2858, 2864, 2881, 2904, 2924. forever. 42 sources. Content length 352. Sections: `WoW Forever items: Armor Cloth Chest`; `WoW Forever items: Armor Cloth Feet`; `WoW Forever items: Armor Cloth Hands`; `WoW Forever items: Armor Cloth Head`; `WoW Forever items: Armor Cloth Legs`; `WoW Forever items: Armor Cloth Waist`; `WoW Forever items: Armor Cloth Wrist`; `WoW Forever items: Armor Leather Chest`; `WoW Forever items: Armor Leather Feet`; `WoW Forever items: Armor Leather Hands`; `WoW Forever items: Armor Leather Head`; `WoW Forever items: Armor Leather Legs`; `WoW Forever items: Armor Leather Shoulder`; `WoW Forever items: Armor Leather Waist`; `WoW Forever items: Armor Leather Wrist`; `WoW Forever items: Armor Mail Chest`; `WoW Forever items: Armor Mail Feet`; `WoW Forever items: Armor Mail Hands`; `WoW Forever items: Armor Mail Head`; `WoW Forever items: Armor Mail Legs`; `WoW Forever items: Armor Mail Shoulder`; `WoW Forever items: Armor Mail Waist`; `WoW Forever items: Armor Plate Chest`; `WoW Forever items: Armor Plate Feet`; `WoW Forever items: Armor Plate Legs`; `WoW Forever items: Neck`; `WoW Forever items: Off Hand Held Items`; `WoW Forever items: Off Hand Shields`; `WoW Forever items: Relics`; `WoW Forever items: Rings`; `WoW Forever items: Trinkets`; `WoW Forever items: Weapons Bow`; `WoW Forever items: Weapons Dagger`; `WoW Forever items: Weapons One Handed Axe`; `WoW Forever items: Weapons One Handed Mace`; `WoW Forever items: Weapons One Handed Sword`; `WoW Forever items: Weapons Staff`; `WoW Forever items: Weapons Thrown`; `WoW Forever items: Weapons Two Handed Axe`; `WoW Forever items: Weapons Two Handed Mace`; `WoW Forever items: Weapons Two Handed Sword`; `WoW Forever items: Weapons Wand`. Shared item-file header copied onto each item file. Same game in every row. Not merged.
- Ids 2940, 2957, 2969, 3110, 3129, 3144, 3291, 3312, 3326, 3449, 3467, 3479, 3557, 3576, 3591. forever. 15 sources. Content length 1065. Sections: `Druid (WoW Forever) - how Balance Druid weapon picks are chosen`; `Mage (WoW Forever) - how Arcane, Fire and Frost Mage weapon picks are chosen`; `Priest (WoW Forever) - how Shadow Priest weapon picks are chosen`; `Shaman (WoW Forever) - how Elemental Shaman weapon picks are chosen`; `Warlock (WoW Forever) - how Warlock (all specs) weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 140, 144, 154, 158, 285, 289, 299, 303, 423, 427. midnight. 5 sources. Content length 154. Sections: `Affliction Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Affliction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Arcane Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Arcane Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Demonology Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Demonology Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Destruction Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Destruction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Fire Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Fire Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 785, 855, 906, 959, 1010, 1063, 1113, 1168, 1221. forever. 9 sources. Content length 401. Sections: `How to read these Druid BiS lists (WoW Forever)`; `How to read these Hunter BiS lists (WoW Forever)`; `How to read these Mage BiS lists (WoW Forever)`; `How to read these Paladin BiS lists (WoW Forever)`; `How to read these Priest BiS lists (WoW Forever)`; `How to read these Rogue BiS lists (WoW Forever)`; `How to read these Shaman BiS lists (WoW Forever)`; `How to read these Warlock BiS lists (WoW Forever)`; `How to read these Warrior BiS lists (WoW Forever)`. The same how-to-read note is stored once per class file. Not merged.
- Ids 3000, 3020, 3243, 3263, 3279, 3515, 3532, 3545. forever. 8 sources. Content length 1004. Sections: `Druid (WoW Forever) - how Restoration Druid weapon picks are chosen`; `Priest (WoW Forever) - how Holy and Discipline Priest weapon picks are chosen`; `Shaman (WoW Forever) - how Restoration Shaman weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 3448, 3466, 3478, 3489, 3503, 3514, 3531, 3544. forever. 8 sources. Content length 863. Sections: `Shaman (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3604, 3625, 3641, 3657, 3678, 3694, 3712, 3729. forever. 8 sources. Content length 414. Sections: `Warrior (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 790, 911, 945, 1049, 1173, 1190, 1207. forever. 4 sources. Content length 363. Sections: `Balance Druid (WoW Forever) - Back slot, level 60 pre-raid`; `Arcane Mage (WoW Forever) - Back slot, level 60 pre-raid`; `Frost Mage (WoW Forever) - Back slot, level 60 pre-raid`; `Shadow Priest (WoW Forever) - Back slot, level 60 pre-raid`; `Affliction Warlock (WoW Forever) - Back slot, level 60 pre-raid`; `Demonology Warlock (WoW Forever) - Back slot, level 60 pre-raid`; `Destruction Warlock (WoW Forever) - Back slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 2980, 3218, 3231, 3490, 3504, 3605, 3626. forever. 7 sources. Content length 1074. Sections: `Druid (WoW Forever) - how Feral Druid (cat and bear) weapon picks are chosen`; `Paladin (WoW Forever) - how Retribution Paladin weapon picks are chosen`; `Shaman (WoW Forever) - how Enhancement Shaman weapon picks are chosen`; `Warrior (WoW Forever) - how Arms and leveling Warrior weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 222, 226, 313, 317, 372, 376. midnight. 3 sources. Content length 150. Sections: `Balance Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Balance Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Devastation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Devastation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Elemental Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Elemental Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 2939, 2956, 2968, 2979, 2999, 3019. forever. 6 sources. Content length 287. Sections: `Druid (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3157, 3171, 3182, 3200, 3217, 3230. forever. 6 sources. Content length 443. Sections: `Paladin (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3242, 3262, 3278, 3290, 3311, 3325. forever. 6 sources. Content length 286. Sections: `Priest (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3339, 3358, 3377, 3393, 3411, 3432. forever. 6 sources. Content length 773. Sections: `Rogue (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 807, 860, 876, 892, 1241. forever. 3 sources. Content length 346. Sections: `Feral Druid (WoW Forever) - Back slot, level 60 pre-raid`; `Beast Mastery Hunter (WoW Forever) - Back slot, level 60 pre-raid`; `Marksmanship Hunter (WoW Forever) - Back slot, level 60 pre-raid`; `Survival Hunter (WoW Forever) - Back slot, level 60 pre-raid`; `Fury Warrior (WoW Forever) - Back slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3034, 3050, 3068, 3081, 3092. forever. 5 sources. Content length 526. Sections: `Hunter (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3183, 3201, 3695, 3713, 3730. forever. 5 sources. Content length 996. Sections: `Paladin (WoW Forever) - how Protection Paladin weapon picks are chosen`; `Warrior (WoW Forever) - how Protection Warrior weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 142, 287, 301, 315. midnight. 4 sources. Content length 163. Sections: `Affliction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`; `Demonology Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`; `Destruction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`; `Devastation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 170, 174, 725, 729. midnight. 2 sources. Content length 91. Sections: `Arms Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Arms Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Survival Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Survival Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 201, 205, 692, 696. midnight. 2 sources. Content length 151. Sections: `Augmentation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Shadow Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Shadow Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 238, 242, 545, 549. midnight. 2 sources. Content length 85. Sections: `Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Marksmanship Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 407, 411, 770, 774. midnight. 2 sources. Content length 91. Sections: `Feral Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Feral Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Windwalker Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Windwalker Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 137, 282, 296. midnight. 3 sources. Content length 879. Sections: `Affliction Warlock (Retail Midnight) - Diminishing Returns on Stats`; `Demonology Warlock (Retail Midnight) - Diminishing Returns on Stats`; `Destruction Warlock (Retail Midnight) - Diminishing Returns on Stats`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 594, 640, 644. midnight. 2 sources. Content length 160. Sections: `Preservation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`; `Restoration Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons)`; `Restoration Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 841, 1015, 1153. forever. 3 sources. Content length 215. Sections: `Restoration Druid (WoW Forever) - Back slot, level 60 pre-raid`; `Discipline Priest (WoW Forever) - Back slot, level 60 pre-raid`; `Restoration Shaman (WoW Forever) - Back slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 903, 1094, 1252. forever. 3 sources. Content length 100. Sections: `Survival Hunter (WoW Forever) - Off hand slot, level 60 pre-raid`; `Combat Rogue (WoW Forever) - Off hand slot, level 60 pre-raid`; `Fury Warrior (WoW Forever) - Off hand slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 919, 953, 1181. forever. 2 sources. Content length 451. Sections: `Arcane Mage (WoW Forever) - Trinket slot, level 60 pre-raid`; `Frost Mage (WoW Forever) - Trinket slot, level 60 pre-raid`; `Affliction Warlock (WoW Forever) - Trinket slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 949, 1194, 1211. forever. 2 sources. Content length 248. Sections: `Frost Mage (WoW Forever) - Waist slot, level 60 pre-raid`; `Demonology Warlock (WoW Forever) - Waist slot, level 60 pre-raid`; `Destruction Warlock (WoW Forever) - Waist slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3109, 3128, 3143. forever. 3 sources. Content length 266. Sections: `Mage (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3146, 3328, 3593. forever. 3 sources. Content length 1310. Sections: `Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level`; `Priest (WoW Forever) - Shadow Priest (caster): quick table by level`; `Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3340, 3359, 3378. forever. 3 sources. Content length 1039. Sections: `Rogue (WoW Forever) - how Assassination Rogue weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 3394, 3412, 3433. forever. 3 sources. Content length 1046. Sections: `Rogue (WoW Forever) - how Combat and Subtlety Rogue weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 3556, 3575, 3590. forever. 3 sources. Content length 269. Sections: `Warlock (WoW Forever) - verified weapon proficiency`. The same proficiency note is stored on more than one leveling file. Not merged.
- Ids 3642, 3658, 3679. forever. 3 sources. Content length 1099. Sections: `Warrior (WoW Forever) - how Fury Warrior weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 146, 291. midnight. 2 sources. Content length 710. Sections: `Affliction Warlock (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage`; `Demonology Warlock (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 151, 420. midnight. 2 sources. Content length 1143. Sections: `Arcane Mage (Retail Midnight) - Diminishing Returns on Stats`; `Fire Mage (Retail Midnight) - Diminishing Returns on Stats`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 156, 425. midnight. 2 sources. Content length 156. Sections: `Arcane Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`; `Fire Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 173, 471. midnight. 2 sources. Content length 1045. Sections: `Arms Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`; `Fury Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 176, 474. midnight. 2 sources. Content length 1003. Sections: `Arms Warrior (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage`; `Fury Warrior (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 182, 572. midnight. 2 sources. Content length 1049. Sections: `Assassination Rogue (Retail Midnight) - Diminishing Returns on Stats`; `Outlaw Rogue (Retail Midnight) - Diminishing Returns on Stats`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 224, 374. midnight. 2 sources. Content length 159. Sections: `Balance Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`; `Elemental Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 240, 547. midnight. 2 sources. Content length 83. Sections: `Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`; `Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 434, 736. midnight. 2 sources. Content length 1045. Sections: `Frost Death Knight (Retail Midnight) - Diminishing Returns on Stats`; `Unholy Death Knight (Retail Midnight) - Diminishing Returns on Stats`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 436, 738. midnight. 2 sources. Content length 1084. Sections: `Frost Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`; `Unholy Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 438, 740. midnight. 2 sources. Content length 1148. Sections: `Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories)`; `Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 440, 742. midnight. 2 sources. Content length 1096. Sections: `Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`; `Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories)`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 542, 722. midnight. 2 sources. Content length 1263. Sections: `Marksmanship Hunter (Retail Midnight) - Diminishing Returns on Stats`; `Survival Hunter (Retail Midnight) - Diminishing Returns on Stats`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 808, 1137. forever. 2 sources. Content length 219. Sections: `Feral Druid (WoW Forever) - Chest slot, level 60 pre-raid`; `Enhancement Shaman (WoW Forever) - Chest slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 838, 1150. forever. 2 sources. Content length 278. Sections: `Restoration Druid (WoW Forever) - Head slot, level 60 pre-raid`; `Restoration Shaman (WoW Forever) - Head slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 852, 1026. forever. 2 sources. Content length 318. Sections: `Restoration Druid (WoW Forever) - Off hand: held item slot, level 60 pre-raid`; `Discipline Priest (WoW Forever) - Off hand: held item slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 936, 1057. forever. 2 sources. Content length 465. Sections: `Fire Mage (WoW Forever) - Trinket slot, level 60 pre-raid`; `Shadow Priest (WoW Forever) - Trinket slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 992, 1268. forever. 2 sources. Content length 438. Sections: `Protection Paladin (WoW Forever) - Off hand: shield slot, level 60 pre-raid`; `Protection Warrior (WoW Forever) - Off hand: shield slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 995, 1223. forever. 2 sources. Content length 212. Sections: `Retribution Paladin (WoW Forever) - Head slot, level 60 pre-raid`; `Arms Warrior (WoW Forever) - Head slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 1007, 1145. forever. 2 sources. Content length 322. Sections: `Retribution Paladin (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`; `Enhancement Shaman (WoW Forever) - Two-hand weapon slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 1052, 1176. forever. 2 sources. Content length 218. Sections: `Shadow Priest (WoW Forever) - Hands slot, level 60 pre-raid`; `Affliction Warlock (WoW Forever) - Hands slot, level 60 pre-raid`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 1821, 2531. forever. 2 sources. Content length 25. Sections: `WoW Forever items: Armor Leather Feet`; `WoW Forever items: Off Hand Shields`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 1938, 2448. forever. 2 sources. Content length 24. Sections: `WoW Forever items: Armor Leather Shoulder`; `WoW Forever items: Neck`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3035, 3051. forever. 2 sources. Content length 1063. Sections: `Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 3069, 3082. forever. 2 sources. Content length 1043. Sections: `Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.
- Ids 3111, 3558. forever. 2 sources. Content length 1781. Sections: `Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level`; `Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3112, 3559. forever. 2 sources. Content length 710. Sections: `Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level`; `Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3130, 3577. forever. 2 sources. Content length 1648. Sections: `Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level`; `Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3131, 3578. forever. 2 sources. Content length 985. Sections: `Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level`; `Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3145, 3592. forever. 2 sources. Content length 1932. Sections: `Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level`; `Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level`. Identical content appears in more than one source. Same game_version on every row in the group. Not merged.
- Ids 3158, 3172. forever. 2 sources. Content length 1027. Sections: `Paladin (WoW Forever) - how Holy Paladin weapon picks are chosen`. The same weapon-ranking note is stored on more than one leveling file. Not merged.

## Judgment calls left unchanged

- No section was blank, so none was filled from a heading.
- Sentence-case suffixes such as `WoW Forever - what stays like Classic`, `WoW Forever - where gear comes from`, and `how ... weapon picks are chosen` were left as written. Each of those families uses the same case, and the label is the heading the chunker stored.
- Item-catalog labels use `One Handed` and `Off Hand`. Leveling-guide labels use `one-handed` and `off hand`. Each family is consistent inside itself, so neither family was restyled.
- `BiS` on the Forever pre-raid summaries and `Best in Slot` on the Midnight spec labels were left as two terms already used consistently in those families.
- `Counts (Midnight expansion only, the md files)` on chunk 19 was left as written. `md` is the file extension.
- No `game_version` was moved between forever and midnight. Every source path starts with `retail-midnight/` or `wow-forever/` and matches `game_version`.
- No source identifier was renamed.
- `document_chunks` was not read or changed. This chore names `app_corpus_chunks` only.
- `src/`, `drizzle/`, dependencies, and the Dockerfile were not changed.

## Rows checked

Every id from 1 through 3766 was read once. `changed` is the section fix. `flagged` means the row is named in the flag sections above. `unchanged` means the section, content, embedding, source, and game_version were left as read.

| Id | game_version | chunk_index | Source | Section | Result |
| ---: | --- | ---: | --- | --- | --- |
| 1 | midnight | 0 | retail-midnight/README.md | Retail Midnight Corpus Index (Retail Midnight 12.1.7, max level 90) | unchanged |
| 2 | midnight | 1 | retail-midnight/README.md | Files (Retail Midnight, max level 90) | unchanged |
| 3 | midnight | 0 | retail-midnight/gear-basics.md | Gear Basics: Armor Types, Slots, Upgrade Tracks and Sources (Retail Midnight 12.1.7) | unchanged |
| 4 | midnight | 1 | retail-midnight/gear-basics.md | Retail Midnight armor types by class | unchanged |
| 5 | midnight | 2 | retail-midnight/gear-basics.md | Retail Midnight classes and specs (40 specs) | unchanged |
| 6 | midnight | 3 | retail-midnight/gear-basics.md | Retail Midnight gear slots | unchanged |
| 7 | midnight | 4 | retail-midnight/gear-basics.md | Retail Midnight item level and upgrade tracks | unchanged |
| 8 | midnight | 5 | retail-midnight/gear-basics.md | Retail Midnight gear sources | unchanged |
| 9 | midnight | 0 | retail-midnight/glossary.md | Glossary of Terms (Retail Midnight 12.1.7) | unchanged |
| 10 | midnight | 1 | retail-midnight/glossary.md | Retail Midnight glossary - gear | unchanged |
| 11 | midnight | 2 | retail-midnight/glossary.md | Retail Midnight glossary - stats and simulation | unchanged |
| 12 | midnight | 3 | retail-midnight/glossary.md | Retail Midnight glossary - content | unchanged |
| 13 | midnight | 0 | retail-midnight/items/README.md | WowSim item data - Retail World of Warcraft: Midnight | flagged |
| 14 | midnight | 1 | retail-midnight/items/README.md | Source | unchanged |
| 15 | midnight | 2 | retail-midnight/items/README.md | Scope | unchanged |
| 16 | midnight | 3 | retail-midnight/items/README.md | Files | unchanged |
| 17 | midnight | 4 | retail-midnight/items/README.md | Fields | unchanged |
| 18 | midnight | 5 | retail-midnight/items/README.md | Counts (all expansions) | unchanged |
| 19 | midnight | 6 | retail-midnight/items/README.md | Counts (Midnight expansion only, the md files) | unchanged |
| 20 | midnight | 7 | retail-midnight/items/README.md | Known gaps | unchanged |
| 21 | midnight | 0 | retail-midnight/items/armor-cloth-chest.md | Midnight retail items: Armor Cloth Chest | flagged |
| 22 | midnight | 1 | retail-midnight/items/armor-cloth-chest.md | Midnight retail items: Armor Cloth Chest | unchanged |
| 23 | midnight | 0 | retail-midnight/items/armor-cloth-feet.md | Midnight retail items: Armor Cloth Feet | flagged |
| 24 | midnight | 1 | retail-midnight/items/armor-cloth-feet.md | Midnight retail items: Armor Cloth Feet | unchanged |
| 25 | midnight | 0 | retail-midnight/items/armor-cloth-hands.md | Midnight retail items: Armor Cloth Hands | flagged |
| 26 | midnight | 1 | retail-midnight/items/armor-cloth-hands.md | Midnight retail items: Armor Cloth Hands | unchanged |
| 27 | midnight | 0 | retail-midnight/items/armor-cloth-head.md | Midnight retail items: Armor Cloth Head | flagged |
| 28 | midnight | 1 | retail-midnight/items/armor-cloth-head.md | Midnight retail items: Armor Cloth Head | unchanged |
| 29 | midnight | 0 | retail-midnight/items/armor-cloth-legs.md | Midnight retail items: Armor Cloth Legs | flagged |
| 30 | midnight | 1 | retail-midnight/items/armor-cloth-legs.md | Midnight retail items: Armor Cloth Legs | unchanged |
| 31 | midnight | 0 | retail-midnight/items/armor-cloth-shoulder.md | Midnight retail items: Armor Cloth Shoulder | flagged |
| 32 | midnight | 1 | retail-midnight/items/armor-cloth-shoulder.md | Midnight retail items: Armor Cloth Shoulder | unchanged |
| 33 | midnight | 0 | retail-midnight/items/armor-cloth-waist.md | Midnight retail items: Armor Cloth Waist | flagged |
| 34 | midnight | 1 | retail-midnight/items/armor-cloth-waist.md | Midnight retail items: Armor Cloth Waist | unchanged |
| 35 | midnight | 0 | retail-midnight/items/armor-cloth-wrist.md | Midnight retail items: Armor Cloth Wrist | flagged |
| 36 | midnight | 1 | retail-midnight/items/armor-cloth-wrist.md | Midnight retail items: Armor Cloth Wrist | unchanged |
| 37 | midnight | 0 | retail-midnight/items/armor-leather-chest.md | Midnight retail items: Armor Leather Chest | flagged |
| 38 | midnight | 1 | retail-midnight/items/armor-leather-chest.md | Midnight retail items: Armor Leather Chest | unchanged |
| 39 | midnight | 0 | retail-midnight/items/armor-leather-feet.md | Midnight retail items: Armor Leather Feet | flagged |
| 40 | midnight | 1 | retail-midnight/items/armor-leather-feet.md | Midnight retail items: Armor Leather Feet | unchanged |
| 41 | midnight | 0 | retail-midnight/items/armor-leather-hands.md | Midnight retail items: Armor Leather Hands | flagged |
| 42 | midnight | 1 | retail-midnight/items/armor-leather-hands.md | Midnight retail items: Armor Leather Hands | unchanged |
| 43 | midnight | 0 | retail-midnight/items/armor-leather-head.md | Midnight retail items: Armor Leather Head | flagged |
| 44 | midnight | 1 | retail-midnight/items/armor-leather-head.md | Midnight retail items: Armor Leather Head | unchanged |
| 45 | midnight | 0 | retail-midnight/items/armor-leather-legs.md | Midnight retail items: Armor Leather Legs | flagged |
| 46 | midnight | 1 | retail-midnight/items/armor-leather-legs.md | Midnight retail items: Armor Leather Legs | unchanged |
| 47 | midnight | 0 | retail-midnight/items/armor-leather-shoulder.md | Midnight retail items: Armor Leather Shoulder | flagged |
| 48 | midnight | 1 | retail-midnight/items/armor-leather-shoulder.md | Midnight retail items: Armor Leather Shoulder | unchanged |
| 49 | midnight | 0 | retail-midnight/items/armor-leather-waist.md | Midnight retail items: Armor Leather Waist | flagged |
| 50 | midnight | 1 | retail-midnight/items/armor-leather-waist.md | Midnight retail items: Armor Leather Waist | unchanged |
| 51 | midnight | 0 | retail-midnight/items/armor-leather-wrist.md | Midnight retail items: Armor Leather Wrist | flagged |
| 52 | midnight | 1 | retail-midnight/items/armor-leather-wrist.md | Midnight retail items: Armor Leather Wrist | unchanged |
| 53 | midnight | 0 | retail-midnight/items/armor-mail-chest.md | Midnight retail items: Armor Mail Chest | flagged |
| 54 | midnight | 1 | retail-midnight/items/armor-mail-chest.md | Midnight retail items: Armor Mail Chest | unchanged |
| 55 | midnight | 0 | retail-midnight/items/armor-mail-feet.md | Midnight retail items: Armor Mail Feet | flagged |
| 56 | midnight | 1 | retail-midnight/items/armor-mail-feet.md | Midnight retail items: Armor Mail Feet | unchanged |
| 57 | midnight | 0 | retail-midnight/items/armor-mail-hands.md | Midnight retail items: Armor Mail Hands | flagged |
| 58 | midnight | 1 | retail-midnight/items/armor-mail-hands.md | Midnight retail items: Armor Mail Hands | unchanged |
| 59 | midnight | 0 | retail-midnight/items/armor-mail-head.md | Midnight retail items: Armor Mail Head | flagged |
| 60 | midnight | 1 | retail-midnight/items/armor-mail-head.md | Midnight retail items: Armor Mail Head | unchanged |
| 61 | midnight | 0 | retail-midnight/items/armor-mail-legs.md | Midnight retail items: Armor Mail Legs | flagged |
| 62 | midnight | 1 | retail-midnight/items/armor-mail-legs.md | Midnight retail items: Armor Mail Legs | unchanged |
| 63 | midnight | 0 | retail-midnight/items/armor-mail-shoulder.md | Midnight retail items: Armor Mail Shoulder | flagged |
| 64 | midnight | 1 | retail-midnight/items/armor-mail-shoulder.md | Midnight retail items: Armor Mail Shoulder | unchanged |
| 65 | midnight | 0 | retail-midnight/items/armor-mail-waist.md | Midnight retail items: Armor Mail Waist | flagged |
| 66 | midnight | 1 | retail-midnight/items/armor-mail-waist.md | Midnight retail items: Armor Mail Waist | unchanged |
| 67 | midnight | 0 | retail-midnight/items/armor-mail-wrist.md | Midnight retail items: Armor Mail Wrist | flagged |
| 68 | midnight | 1 | retail-midnight/items/armor-mail-wrist.md | Midnight retail items: Armor Mail Wrist | unchanged |
| 69 | midnight | 0 | retail-midnight/items/armor-miscellaneous-head.md | Midnight retail items: Armor Miscellaneous Head | unchanged |
| 70 | midnight | 0 | retail-midnight/items/armor-plate-chest.md | Midnight retail items: Armor Plate Chest | flagged |
| 71 | midnight | 1 | retail-midnight/items/armor-plate-chest.md | Midnight retail items: Armor Plate Chest | unchanged |
| 72 | midnight | 0 | retail-midnight/items/armor-plate-feet.md | Midnight retail items: Armor Plate Feet | flagged |
| 73 | midnight | 1 | retail-midnight/items/armor-plate-feet.md | Midnight retail items: Armor Plate Feet | unchanged |
| 74 | midnight | 0 | retail-midnight/items/armor-plate-hands.md | Midnight retail items: Armor Plate Hands | flagged |
| 75 | midnight | 1 | retail-midnight/items/armor-plate-hands.md | Midnight retail items: Armor Plate Hands | unchanged |
| 76 | midnight | 0 | retail-midnight/items/armor-plate-head.md | Midnight retail items: Armor Plate Head | flagged |
| 77 | midnight | 1 | retail-midnight/items/armor-plate-head.md | Midnight retail items: Armor Plate Head | unchanged |
| 78 | midnight | 0 | retail-midnight/items/armor-plate-legs.md | Midnight retail items: Armor Plate Legs | flagged |
| 79 | midnight | 1 | retail-midnight/items/armor-plate-legs.md | Midnight retail items: Armor Plate Legs | unchanged |
| 80 | midnight | 0 | retail-midnight/items/armor-plate-shoulder.md | Midnight retail items: Armor Plate Shoulder | flagged |
| 81 | midnight | 1 | retail-midnight/items/armor-plate-shoulder.md | Midnight retail items: Armor Plate Shoulder | unchanged |
| 82 | midnight | 0 | retail-midnight/items/armor-plate-waist.md | Midnight retail items: Armor Plate Waist | flagged |
| 83 | midnight | 1 | retail-midnight/items/armor-plate-waist.md | Midnight retail items: Armor Plate Waist | unchanged |
| 84 | midnight | 0 | retail-midnight/items/armor-plate-wrist.md | Midnight retail items: Armor Plate Wrist | flagged |
| 85 | midnight | 1 | retail-midnight/items/armor-plate-wrist.md | Midnight retail items: Armor Plate Wrist | unchanged |
| 86 | midnight | 0 | retail-midnight/items/back-cloaks.md | Midnight retail items: Back Cloaks | flagged |
| 87 | midnight | 1 | retail-midnight/items/back-cloaks.md | Midnight retail items: Back Cloaks | unchanged |
| 88 | midnight | 0 | retail-midnight/items/neck.md | Midnight retail items: Neck | flagged |
| 89 | midnight | 1 | retail-midnight/items/neck.md | Midnight retail items: Neck | unchanged |
| 90 | midnight | 0 | retail-midnight/items/off-hand-held-items.md | Midnight retail items: Off Hand Held Items | flagged |
| 91 | midnight | 1 | retail-midnight/items/off-hand-held-items.md | Midnight retail items: Off Hand Held Items | unchanged |
| 92 | midnight | 0 | retail-midnight/items/off-hand-shields.md | Midnight retail items: Off Hand Shields | flagged |
| 93 | midnight | 1 | retail-midnight/items/off-hand-shields.md | Midnight retail items: Off Hand Shields | unchanged |
| 94 | midnight | 0 | retail-midnight/items/rings.md | Midnight retail items: Rings | flagged |
| 95 | midnight | 1 | retail-midnight/items/rings.md | Midnight retail items: Rings | unchanged |
| 96 | midnight | 0 | retail-midnight/items/trinkets.md | Midnight retail items: Trinkets | flagged |
| 97 | midnight | 1 | retail-midnight/items/trinkets.md | Midnight retail items: Trinkets | unchanged |
| 98 | midnight | 0 | retail-midnight/items/weapons-bow.md | Midnight retail items: Weapons Bow | flagged |
| 99 | midnight | 1 | retail-midnight/items/weapons-bow.md | Midnight retail items: Weapons Bow | unchanged |
| 100 | midnight | 0 | retail-midnight/items/weapons-crossbow.md | Midnight retail items: Weapons Crossbow | unchanged |
| 101 | midnight | 0 | retail-midnight/items/weapons-dagger.md | Midnight retail items: Weapons Dagger | flagged |
| 102 | midnight | 1 | retail-midnight/items/weapons-dagger.md | Midnight retail items: Weapons Dagger | unchanged |
| 103 | midnight | 0 | retail-midnight/items/weapons-fist-weapon.md | Midnight retail items: Weapons Fist Weapon | flagged |
| 104 | midnight | 1 | retail-midnight/items/weapons-fist-weapon.md | Midnight retail items: Weapons Fist Weapon | unchanged |
| 105 | midnight | 0 | retail-midnight/items/weapons-gun.md | Midnight retail items: Weapons Gun | flagged |
| 106 | midnight | 1 | retail-midnight/items/weapons-gun.md | Midnight retail items: Weapons Gun | unchanged |
| 107 | midnight | 0 | retail-midnight/items/weapons-one-handed-axe.md | Midnight retail items: Weapons One Handed Axe | flagged |
| 108 | midnight | 1 | retail-midnight/items/weapons-one-handed-axe.md | Midnight retail items: Weapons One Handed Axe | unchanged |
| 109 | midnight | 0 | retail-midnight/items/weapons-one-handed-mace.md | Midnight retail items: Weapons One Handed Mace | flagged |
| 110 | midnight | 1 | retail-midnight/items/weapons-one-handed-mace.md | Midnight retail items: Weapons One Handed Mace | unchanged |
| 111 | midnight | 0 | retail-midnight/items/weapons-one-handed-sword.md | Midnight retail items: Weapons One Handed Sword | flagged |
| 112 | midnight | 1 | retail-midnight/items/weapons-one-handed-sword.md | Midnight retail items: Weapons One Handed Sword | unchanged |
| 113 | midnight | 0 | retail-midnight/items/weapons-polearm.md | Midnight retail items: Weapons Polearm | flagged |
| 114 | midnight | 1 | retail-midnight/items/weapons-polearm.md | Midnight retail items: Weapons Polearm | unchanged |
| 115 | midnight | 0 | retail-midnight/items/weapons-spear.md | Midnight retail items: Weapons Spear | unchanged |
| 116 | midnight | 0 | retail-midnight/items/weapons-staff.md | Midnight retail items: Weapons Staff | flagged |
| 117 | midnight | 1 | retail-midnight/items/weapons-staff.md | Midnight retail items: Weapons Staff | unchanged |
| 118 | midnight | 0 | retail-midnight/items/weapons-two-handed-axe.md | Midnight retail items: Weapons Two Handed Axe | flagged |
| 119 | midnight | 1 | retail-midnight/items/weapons-two-handed-axe.md | Midnight retail items: Weapons Two Handed Axe | unchanged |
| 120 | midnight | 0 | retail-midnight/items/weapons-two-handed-mace.md | Midnight retail items: Weapons Two Handed Mace | flagged |
| 121 | midnight | 1 | retail-midnight/items/weapons-two-handed-mace.md | Midnight retail items: Weapons Two Handed Mace | unchanged |
| 122 | midnight | 0 | retail-midnight/items/weapons-two-handed-sword.md | Midnight retail items: Weapons Two Handed Sword | flagged |
| 123 | midnight | 1 | retail-midnight/items/weapons-two-handed-sword.md | Midnight retail items: Weapons Two Handed Sword | unchanged |
| 124 | midnight | 0 | retail-midnight/items/weapons-wand.md | Midnight retail items: Weapons Wand | flagged |
| 125 | midnight | 1 | retail-midnight/items/weapons-wand.md | Midnight retail items: Weapons Wand | unchanged |
| 126 | midnight | 0 | retail-midnight/items/weapons-warglaive.md | Midnight retail items: Weapons Warglaive | flagged |
| 127 | midnight | 1 | retail-midnight/items/weapons-warglaive.md | Midnight retail items: Weapons Warglaive | unchanged |
| 128 | midnight | 0 | retail-midnight/season-content.md | Current Season Content: Raid, Mythic+ Dungeons and Item Levels (Retail Midnight 12.1.7, Season 2) | unchanged |
| 129 | midnight | 1 | retail-midnight/season-content.md | Retail Midnight current patch | unchanged |
| 130 | midnight | 2 | retail-midnight/season-content.md | Retail Midnight Season 2 raid - The Venomous Abyss | unchanged |
| 131 | midnight | 3 | retail-midnight/season-content.md | Retail Midnight Season 2 Mythic+ dungeon pool | unchanged |
| 132 | midnight | 4 | retail-midnight/season-content.md | Retail Midnight Season 2 Mythic+ item levels (end of dungeon / Great Vault) | unchanged |
| 133 | midnight | 5 | retail-midnight/season-content.md | Retail Midnight Season 2 gear upgrade systems | unchanged |
| 134 | midnight | 0 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 135 | midnight | 1 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight) - Stat Priority | unchanged |
| 136 | midnight | 2 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 137 | midnight | 3 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 138 | midnight | 4 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 139 | midnight | 5 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 140 | midnight | 6 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 141 | midnight | 7 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 142 | midnight | 8 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 143 | midnight | 9 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 144 | midnight | 10 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 145 | midnight | 11 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 146 | midnight | 12 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | flagged |
| 147 | midnight | 13 | retail-midnight/specs/affliction-warlock.md | Affliction Warlock (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 148 | midnight | 0 | retail-midnight/specs/arcane-mage.md | Arcane Mage Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 149 | midnight | 1 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight) - Stat Priority | unchanged |
| 150 | midnight | 2 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 151 | midnight | 3 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 152 | midnight | 4 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 153 | midnight | 5 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 154 | midnight | 6 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 155 | midnight | 7 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 156 | midnight | 8 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 157 | midnight | 9 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 158 | midnight | 10 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 159 | midnight | 11 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Trinket Recommendations in Season 2 | unchanged |
| 160 | midnight | 12 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 161 | midnight | 13 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 162 | midnight | 14 | retail-midnight/specs/arcane-mage.md | Arcane Mage (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 163 | midnight | 0 | retail-midnight/specs/arms-warrior.md | Arms Warrior Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 164 | midnight | 1 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight) - Stat Priority | unchanged |
| 165 | midnight | 2 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 166 | midnight | 3 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight) - Racial Bonuses for | flagged |
| 167 | midnight | 4 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 168 | midnight | 5 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 169 | midnight | 6 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 170 | midnight | 7 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 171 | midnight | 8 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 172 | midnight | 9 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 173 | midnight | 10 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 174 | midnight | 11 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 175 | midnight | 12 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 176 | midnight | 13 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | flagged |
| 177 | midnight | 14 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 178 | midnight | 15 | retail-midnight/specs/arms-warrior.md | Arms Warrior (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 179 | midnight | 0 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 180 | midnight | 1 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight) - Stat Priority | unchanged |
| 181 | midnight | 2 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 182 | midnight | 3 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 183 | midnight | 4 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 184 | midnight | 5 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 185 | midnight | 6 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 186 | midnight | 7 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 187 | midnight | 8 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 188 | midnight | 9 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 189 | midnight | 10 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 190 | midnight | 11 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 191 | midnight | 12 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 192 | midnight | 13 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 193 | midnight | 14 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 194 | midnight | 15 | retail-midnight/specs/assassination-rogue.md | Assassination Rogue (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 195 | midnight | 0 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 196 | midnight | 1 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight) - Stat Priority | unchanged |
| 197 | midnight | 2 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 198 | midnight | 3 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 199 | midnight | 4 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 200 | midnight | 5 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 201 | midnight | 6 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 202 | midnight | 7 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 203 | midnight | 8 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 204 | midnight | 9 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 205 | midnight | 10 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 206 | midnight | 11 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 207 | midnight | 12 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 208 | midnight | 13 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 209 | midnight | 14 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 210 | midnight | 15 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 211 | midnight | 16 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 212 | midnight | 17 | retail-midnight/specs/augmentation-evoker.md | Augmentation Evoker (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 213 | midnight | 0 | retail-midnight/specs/balance-druid.md | Balance Druid Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 214 | midnight | 1 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight) - Stat Priority | unchanged |
| 215 | midnight | 2 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 216 | midnight | 3 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight) - Item Level | unchanged |
| 217 | midnight | 4 | retail-midnight/specs/balance-druid.md | Jewelry | unchanged |
| 218 | midnight | 5 | retail-midnight/specs/balance-druid.md | Sockets | unchanged |
| 219 | midnight | 6 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 220 | midnight | 7 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 221 | midnight | 8 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 222 | midnight | 9 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 223 | midnight | 10 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 224 | midnight | 11 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 225 | midnight | 12 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 226 | midnight | 13 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 227 | midnight | 14 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 228 | midnight | 15 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 229 | midnight | 16 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 230 | midnight | 17 | retail-midnight/specs/balance-druid.md | Balance Druid (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 231 | midnight | 0 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 232 | midnight | 1 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight) - Stat Priority | unchanged |
| 233 | midnight | 2 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight) - Single-Target Stat Priority | unchanged |
| 234 | midnight | 3 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight) - Mythic+ Stat Priority | unchanged |
| 235 | midnight | 4 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 236 | midnight | 5 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 237 | midnight | 6 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 238 | midnight | 7 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 239 | midnight | 8 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 240 | midnight | 9 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 241 | midnight | 10 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 242 | midnight | 11 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 243 | midnight | 12 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 244 | midnight | 13 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 245 | midnight | 14 | retail-midnight/specs/beast-mastery-hunter.md | Beast Mastery Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 246 | midnight | 0 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 247 | midnight | 1 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight) - Stat Priority | unchanged |
| 248 | midnight | 2 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight) - San'layn Stat Priority | unchanged |
| 249 | midnight | 3 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight) - Deathbringer Stat Priority | unchanged |
| 250 | midnight | 4 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 251 | midnight | 5 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 252 | midnight | 6 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 253 | midnight | 7 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 254 | midnight | 8 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 255 | midnight | 9 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 256 | midnight | 10 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 257 | midnight | 11 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 258 | midnight | 12 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 259 | midnight | 13 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best Trinkets in Midnight Season 2 | unchanged |
| 260 | midnight | 14 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Defensive Trinkets | unchanged |
| 261 | midnight | 15 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 262 | midnight | 16 | retail-midnight/specs/blood-death-knight.md | Blood Death Knight (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 263 | midnight | 0 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 264 | midnight | 1 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight) - Stat Priority | unchanged |
| 265 | midnight | 2 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 266 | midnight | 3 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 267 | midnight | 4 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 268 | midnight | 5 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 269 | midnight | 6 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 270 | midnight | 7 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 271 | midnight | 8 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 272 | midnight | 9 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 273 | midnight | 10 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 274 | midnight | 11 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 275 | midnight | 12 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 276 | midnight | 13 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 277 | midnight | 14 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 278 | midnight | 15 | retail-midnight/specs/brewmaster-monk.md | Brewmaster Monk (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 279 | midnight | 0 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 280 | midnight | 1 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight) - Stat Priority | unchanged |
| 281 | midnight | 2 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 282 | midnight | 3 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 283 | midnight | 4 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 284 | midnight | 5 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 285 | midnight | 6 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 286 | midnight | 7 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 287 | midnight | 8 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 288 | midnight | 9 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 289 | midnight | 10 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 290 | midnight | 11 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 291 | midnight | 12 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | flagged |
| 292 | midnight | 13 | retail-midnight/specs/demonology-warlock.md | Demonology Warlock (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 293 | midnight | 0 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 294 | midnight | 1 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight) - Stat Priority | unchanged |
| 295 | midnight | 2 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 296 | midnight | 3 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 297 | midnight | 4 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 298 | midnight | 5 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 299 | midnight | 6 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 300 | midnight | 7 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 301 | midnight | 8 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 302 | midnight | 9 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 303 | midnight | 10 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 304 | midnight | 11 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 305 | midnight | 12 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 306 | midnight | 13 | retail-midnight/specs/destruction-warlock.md | Destruction Warlock (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 307 | midnight | 0 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 308 | midnight | 1 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight) - Stat Priority | unchanged |
| 309 | midnight | 2 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 310 | midnight | 3 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 311 | midnight | 4 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 312 | midnight | 5 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 313 | midnight | 6 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 314 | midnight | 7 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 315 | midnight | 8 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 316 | midnight | 9 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 317 | midnight | 10 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 318 | midnight | 11 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 319 | midnight | 12 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 320 | midnight | 13 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 321 | midnight | 14 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 322 | midnight | 15 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 323 | midnight | 16 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Progression based Crafted Items | unchanged |
| 324 | midnight | 17 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Progression based Crafted Items | unchanged |
| 325 | midnight | 18 | retail-midnight/specs/devastation-evoker.md | Devastation Evoker (Retail Midnight Season 2, level 90) - Best Crafted Items for End-Game Devastation Evoker | unchanged |
| 326 | midnight | 0 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 327 | midnight | 1 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight) - Stat Priority | unchanged |
| 328 | midnight | 2 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight) - Annihilator Stat Priority | unchanged |
| 329 | midnight | 3 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight) - Void-Scarred Stat Priority | unchanged |
| 330 | midnight | 4 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 331 | midnight | 5 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 332 | midnight | 6 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 333 | midnight | 7 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 334 | midnight | 8 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 335 | midnight | 9 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 336 | midnight | 10 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 337 | midnight | 11 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 338 | midnight | 12 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 339 | midnight | 13 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 340 | midnight | 14 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 341 | midnight | 15 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 342 | midnight | 16 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 343 | midnight | 17 | retail-midnight/specs/devourer-demon-hunter.md | Devourer Demon Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 344 | midnight | 0 | retail-midnight/specs/discipline-priest.md | Discipline Priest Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 345 | midnight | 1 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight) - Stat Priority | unchanged |
| 346 | midnight | 2 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight) - Voidweaver Stat Priority | unchanged |
| 347 | midnight | 3 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight) - Oracle Stat Priority | unchanged |
| 348 | midnight | 4 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 349 | midnight | 5 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 350 | midnight | 6 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 351 | midnight | 7 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 352 | midnight | 8 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 353 | midnight | 9 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 354 | midnight | 10 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 355 | midnight | 11 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 356 | midnight | 12 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 357 | midnight | 13 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 358 | midnight | 14 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 359 | midnight | 15 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 360 | midnight | 16 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 361 | midnight | 17 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 362 | midnight | 18 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 363 | midnight | 19 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 364 | midnight | 20 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Crafted Gear and Embellishments | changed |
| 365 | midnight | 21 | retail-midnight/specs/discipline-priest.md | Discipline Priest (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 366 | midnight | 0 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 367 | midnight | 1 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight) - Stat Priority | unchanged |
| 368 | midnight | 2 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 369 | midnight | 3 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 370 | midnight | 4 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 371 | midnight | 5 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 372 | midnight | 6 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 373 | midnight | 7 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 374 | midnight | 8 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 375 | midnight | 9 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 376 | midnight | 10 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 377 | midnight | 11 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 378 | midnight | 12 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 379 | midnight | 13 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 380 | midnight | 14 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 381 | midnight | 15 | retail-midnight/specs/elemental-shaman.md | Elemental Shaman (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 382 | midnight | 0 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 383 | midnight | 1 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight) - Stat Priority | unchanged |
| 384 | midnight | 2 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight) - Stormbringer Stat Priority | unchanged |
| 385 | midnight | 3 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight) - Stormbringer Stat Priority | unchanged |
| 386 | midnight | 4 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight) - Totemic Stat Priority | unchanged |
| 387 | midnight | 5 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 388 | midnight | 6 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 389 | midnight | 7 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 390 | midnight | 8 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 391 | midnight | 9 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 392 | midnight | 10 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 393 | midnight | 11 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 394 | midnight | 12 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 395 | midnight | 13 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 396 | midnight | 14 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 397 | midnight | 15 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 398 | midnight | 16 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 399 | midnight | 17 | retail-midnight/specs/enhancement-shaman.md | Enhancement Shaman (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 400 | midnight | 0 | retail-midnight/specs/feral-druid.md | Feral Druid Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 401 | midnight | 1 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight) - Stat Priority | unchanged |
| 402 | midnight | 2 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight) - Single-Target Stat Priority | unchanged |
| 403 | midnight | 3 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight) - AoE Stat Priority | unchanged |
| 404 | midnight | 4 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 405 | midnight | 5 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 406 | midnight | 6 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 407 | midnight | 7 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 408 | midnight | 8 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 409 | midnight | 9 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 410 | midnight | 10 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 411 | midnight | 11 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 412 | midnight | 12 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 413 | midnight | 13 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 414 | midnight | 14 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 415 | midnight | 15 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 416 | midnight | 16 | retail-midnight/specs/feral-druid.md | Feral Druid (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 417 | midnight | 0 | retail-midnight/specs/fire-mage.md | Fire Mage Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 418 | midnight | 1 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight) - Stat Priority | unchanged |
| 419 | midnight | 2 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 420 | midnight | 3 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 421 | midnight | 4 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 422 | midnight | 5 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 423 | midnight | 6 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 424 | midnight | 7 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 425 | midnight | 8 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 426 | midnight | 9 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 427 | midnight | 10 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 428 | midnight | 11 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Trinket Recommendations in Season 2 | unchanged |
| 429 | midnight | 12 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 430 | midnight | 13 | retail-midnight/specs/fire-mage.md | Fire Mage (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 431 | midnight | 0 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 432 | midnight | 1 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight) - Stat Priority | unchanged |
| 433 | midnight | 2 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 434 | midnight | 3 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 435 | midnight | 4 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 436 | midnight | 5 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 437 | midnight | 6 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 438 | midnight | 7 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | flagged |
| 439 | midnight | 8 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 440 | midnight | 9 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 441 | midnight | 10 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 442 | midnight | 11 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Trinket Recommendations in Season 2 | unchanged |
| 443 | midnight | 12 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 444 | midnight | 13 | retail-midnight/specs/frost-death-knight.md | Frost Death Knight (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 445 | midnight | 0 | retail-midnight/specs/frost-mage.md | Frost Mage Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 446 | midnight | 1 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight) - Stat Priority | unchanged |
| 447 | midnight | 2 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 448 | midnight | 3 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 449 | midnight | 4 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 450 | midnight | 5 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 451 | midnight | 6 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 452 | midnight | 7 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 453 | midnight | 8 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 454 | midnight | 9 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 455 | midnight | 10 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 456 | midnight | 11 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Trinket Recommendations in Season 2 | unchanged |
| 457 | midnight | 12 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 458 | midnight | 13 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 459 | midnight | 14 | retail-midnight/specs/frost-mage.md | Frost Mage (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 460 | midnight | 0 | retail-midnight/specs/fury-warrior.md | Fury Warrior Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 461 | midnight | 1 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight) - Stat Priority | unchanged |
| 462 | midnight | 2 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight) - Stat Priority | unchanged |
| 463 | midnight | 3 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 464 | midnight | 4 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight) - Racial Bonuses for | flagged |
| 465 | midnight | 5 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 466 | midnight | 6 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 467 | midnight | 7 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 468 | midnight | 8 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 469 | midnight | 9 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 470 | midnight | 10 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 471 | midnight | 11 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 472 | midnight | 12 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 473 | midnight | 13 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 474 | midnight | 14 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | flagged |
| 475 | midnight | 15 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 476 | midnight | 16 | retail-midnight/specs/fury-warrior.md | Fury Warrior (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 477 | midnight | 0 | retail-midnight/specs/guardian-druid.md | Guardian Druid Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 478 | midnight | 1 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight) - Stat Priority | unchanged |
| 479 | midnight | 2 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight) - Survivability | unchanged |
| 480 | midnight | 3 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight) - Damage Output | unchanged |
| 481 | midnight | 4 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 482 | midnight | 5 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 483 | midnight | 6 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 484 | midnight | 7 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 485 | midnight | 8 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 486 | midnight | 9 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 487 | midnight | 10 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 488 | midnight | 11 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 489 | midnight | 12 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 490 | midnight | 13 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 491 | midnight | 14 | retail-midnight/specs/guardian-druid.md | Guardian Druid (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 492 | midnight | 0 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 493 | midnight | 1 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight) - Stat Priority | unchanged |
| 494 | midnight | 2 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 495 | midnight | 3 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 496 | midnight | 4 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 497 | midnight | 5 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 498 | midnight | 6 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 499 | midnight | 7 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 500 | midnight | 8 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 501 | midnight | 9 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 502 | midnight | 10 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 503 | midnight | 11 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 504 | midnight | 12 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 505 | midnight | 13 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 506 | midnight | 14 | retail-midnight/specs/havoc-demon-hunter.md | Havoc Demon Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 507 | midnight | 0 | retail-midnight/specs/holy-paladin.md | Holy Paladin Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 508 | midnight | 1 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight) - Stat Priority | unchanged |
| 509 | midnight | 2 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight) - Herald of the Sun Stat Priority | unchanged |
| 510 | midnight | 3 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight) - Lightsmith Stat Priority | unchanged |
| 511 | midnight | 4 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight) - Mythic+ Stat Priority | unchanged |
| 512 | midnight | 5 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 513 | midnight | 6 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 514 | midnight | 7 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 515 | midnight | 8 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 516 | midnight | 9 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 517 | midnight | 10 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 518 | midnight | 11 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 519 | midnight | 12 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 520 | midnight | 13 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 521 | midnight | 14 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 522 | midnight | 15 | retail-midnight/specs/holy-paladin.md | Holy Paladin (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 523 | midnight | 0 | retail-midnight/specs/holy-priest.md | Holy Priest Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 524 | midnight | 1 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight) - Stat Priority | unchanged |
| 525 | midnight | 2 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight) - Raid Stat Priority | unchanged |
| 526 | midnight | 3 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight) - Mythic+ Stat Priority | unchanged |
| 527 | midnight | 4 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 528 | midnight | 5 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 529 | midnight | 6 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 530 | midnight | 7 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 531 | midnight | 8 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 532 | midnight | 9 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 533 | midnight | 10 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 534 | midnight | 11 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 535 | midnight | 12 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 536 | midnight | 13 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 537 | midnight | 14 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 538 | midnight | 15 | retail-midnight/specs/holy-priest.md | Holy Priest (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 539 | midnight | 0 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 540 | midnight | 1 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight) - Stat Priority | unchanged |
| 541 | midnight | 2 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 542 | midnight | 3 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 543 | midnight | 4 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 544 | midnight | 5 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 545 | midnight | 6 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 546 | midnight | 7 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 547 | midnight | 8 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | flagged |
| 548 | midnight | 9 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 549 | midnight | 10 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 550 | midnight | 11 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 551 | midnight | 12 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 552 | midnight | 13 | retail-midnight/specs/marksmanship-hunter.md | Marksmanship Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 553 | midnight | 0 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 554 | midnight | 1 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight) - Stat Priority | unchanged |
| 555 | midnight | 2 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight) - Raiding | unchanged |
| 556 | midnight | 3 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight) - Mythic+ | unchanged |
| 557 | midnight | 4 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 558 | midnight | 5 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 559 | midnight | 6 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 560 | midnight | 7 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 561 | midnight | 8 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | unchanged |
| 562 | midnight | 9 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 563 | midnight | 10 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 564 | midnight | 11 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 565 | midnight | 12 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | unchanged |
| 566 | midnight | 13 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 567 | midnight | 14 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 568 | midnight | 15 | retail-midnight/specs/mistweaver-monk.md | Mistweaver Monk (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 569 | midnight | 0 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 570 | midnight | 1 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight) - Stat Priority | unchanged |
| 571 | midnight | 2 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 572 | midnight | 3 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 573 | midnight | 4 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 574 | midnight | 5 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 575 | midnight | 6 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | unchanged |
| 576 | midnight | 7 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 577 | midnight | 8 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 578 | midnight | 9 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 579 | midnight | 10 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | unchanged |
| 580 | midnight | 11 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 581 | midnight | 12 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 582 | midnight | 13 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 583 | midnight | 14 | retail-midnight/specs/outlaw-rogue.md | Outlaw Rogue (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 584 | midnight | 0 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 585 | midnight | 1 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight) - Stat Priority | unchanged |
| 586 | midnight | 2 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 587 | midnight | 3 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 588 | midnight | 4 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 589 | midnight | 5 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 590 | midnight | 6 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | unchanged |
| 591 | midnight | 7 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 592 | midnight | 8 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 593 | midnight | 9 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 594 | midnight | 10 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 595 | midnight | 11 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 596 | midnight | 12 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 597 | midnight | 13 | retail-midnight/specs/preservation-evoker.md | Preservation Evoker (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 598 | midnight | 0 | retail-midnight/specs/protection-paladin.md | Protection Paladin Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 599 | midnight | 1 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight) - Stat Priority | unchanged |
| 600 | midnight | 2 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 601 | midnight | 3 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 602 | midnight | 4 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 603 | midnight | 5 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 604 | midnight | 6 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 605 | midnight | 7 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 606 | midnight | 8 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 607 | midnight | 9 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 608 | midnight | 10 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 609 | midnight | 11 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 610 | midnight | 12 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 611 | midnight | 13 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 612 | midnight | 14 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 613 | midnight | 15 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 614 | midnight | 16 | retail-midnight/specs/protection-paladin.md | Protection Paladin (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 615 | midnight | 0 | retail-midnight/specs/protection-warrior.md | Protection Warrior Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 616 | midnight | 1 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight) - Stat Priority | unchanged |
| 617 | midnight | 2 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight) - Stat Priority | unchanged |
| 618 | midnight | 3 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 619 | midnight | 4 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight) - Stamina | unchanged |
| 620 | midnight | 5 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 621 | midnight | 6 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 622 | midnight | 7 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 623 | midnight | 8 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 624 | midnight | 9 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 625 | midnight | 10 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 626 | midnight | 11 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 627 | midnight | 12 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 628 | midnight | 13 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 629 | midnight | 14 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 630 | midnight | 15 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 631 | midnight | 16 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Ascendant Voidcore Usage | unchanged |
| 632 | midnight | 17 | retail-midnight/specs/protection-warrior.md | Protection Warrior (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 633 | midnight | 0 | retail-midnight/specs/restoration-druid.md | Restoration Druid Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 634 | midnight | 1 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight) - Stat Priority | unchanged |
| 635 | midnight | 2 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight) - Raid Healing | unchanged |
| 636 | midnight | 3 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight) - Dungeon Healing | unchanged |
| 637 | midnight | 4 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 638 | midnight | 5 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 639 | midnight | 6 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 640 | midnight | 7 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 641 | midnight | 8 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 642 | midnight | 9 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 643 | midnight | 10 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 644 | midnight | 11 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 645 | midnight | 12 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 646 | midnight | 13 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 647 | midnight | 14 | retail-midnight/specs/restoration-druid.md | Restoration Druid (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 648 | midnight | 0 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 649 | midnight | 1 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight) - Stat Priority | unchanged |
| 650 | midnight | 2 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 651 | midnight | 3 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 652 | midnight | 4 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 653 | midnight | 5 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 654 | midnight | 6 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 655 | midnight | 7 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | unchanged |
| 656 | midnight | 8 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 657 | midnight | 9 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 658 | midnight | 10 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 659 | midnight | 11 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | unchanged |
| 660 | midnight | 12 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 661 | midnight | 13 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 662 | midnight | 14 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 663 | midnight | 15 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 664 | midnight | 16 | retail-midnight/specs/restoration-shaman.md | Restoration Shaman (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 665 | midnight | 0 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 666 | midnight | 1 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight) - Stat Priority | unchanged |
| 667 | midnight | 2 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 668 | midnight | 3 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 669 | midnight | 4 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 670 | midnight | 5 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 671 | midnight | 6 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 672 | midnight | 7 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 673 | midnight | 8 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 674 | midnight | 9 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 675 | midnight | 10 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 676 | midnight | 11 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 677 | midnight | 12 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 678 | midnight | 13 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 679 | midnight | 14 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 680 | midnight | 15 | retail-midnight/specs/retribution-paladin.md | Retribution Paladin (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 681 | midnight | 0 | retail-midnight/specs/shadow-priest.md | Shadow Priest Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 682 | midnight | 1 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight) - Stat Priority | unchanged |
| 683 | midnight | 2 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight) - Single-Target Stat Priority | unchanged |
| 684 | midnight | 3 | retail-midnight/specs/shadow-priest.md | Archon | unchanged |
| 685 | midnight | 4 | retail-midnight/specs/shadow-priest.md | Voidweaver | unchanged |
| 686 | midnight | 5 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight) - Multi-Target Stat Priority | unchanged |
| 687 | midnight | 6 | retail-midnight/specs/shadow-priest.md | Archon | unchanged |
| 688 | midnight | 7 | retail-midnight/specs/shadow-priest.md | Voidweaver | unchanged |
| 689 | midnight | 8 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 690 | midnight | 9 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 691 | midnight | 10 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 692 | midnight | 11 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 693 | midnight | 12 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 694 | midnight | 13 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 695 | midnight | 14 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 696 | midnight | 15 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 697 | midnight | 16 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 698 | midnight | 17 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Single-Target Trinket Rankings | flagged |
| 699 | midnight | 18 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Dungeon Trinket Rankings | flagged |
| 700 | midnight | 19 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Trinket Breakdown | unchanged |
| 701 | midnight | 20 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 702 | midnight | 21 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 703 | midnight | 22 | retail-midnight/specs/shadow-priest.md | Shadow Priest (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 704 | midnight | 0 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 705 | midnight | 1 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight) - Stat Priority | unchanged |
| 706 | midnight | 2 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 707 | midnight | 3 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 708 | midnight | 4 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 709 | midnight | 5 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 710 | midnight | 6 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | unchanged |
| 711 | midnight | 7 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 712 | midnight | 8 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 713 | midnight | 9 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 714 | midnight | 10 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | unchanged |
| 715 | midnight | 11 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 716 | midnight | 12 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 717 | midnight | 13 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 718 | midnight | 14 | retail-midnight/specs/subtlety-rogue.md | Subtlety Rogue (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 719 | midnight | 0 | retail-midnight/specs/survival-hunter.md | Survival Hunter Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 720 | midnight | 1 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight) - Stat Priority | unchanged |
| 721 | midnight | 2 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 722 | midnight | 3 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 723 | midnight | 4 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 724 | midnight | 5 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 725 | midnight | 6 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 726 | midnight | 7 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 727 | midnight | 8 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 728 | midnight | 9 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 729 | midnight | 10 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 730 | midnight | 11 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 731 | midnight | 12 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 732 | midnight | 13 | retail-midnight/specs/survival-hunter.md | Survival Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 733 | midnight | 0 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 734 | midnight | 1 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight) - Stat Priority | unchanged |
| 735 | midnight | 2 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 736 | midnight | 3 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight) - Diminishing Returns on Stats | flagged |
| 737 | midnight | 4 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 738 | midnight | 5 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | flagged |
| 739 | midnight | 6 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 740 | midnight | 7 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | flagged |
| 741 | midnight | 8 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 742 | midnight | 9 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | flagged |
| 743 | midnight | 10 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 744 | midnight | 11 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Trinket Recommendations in Season 2 | unchanged |
| 745 | midnight | 12 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 746 | midnight | 13 | retail-midnight/specs/unholy-death-knight.md | Unholy Death Knight (Retail Midnight Season 2, level 90) - Best Embellishments Unholy Death Knight | flagged |
| 747 | midnight | 0 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 748 | midnight | 1 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight) - Stat Priority | unchanged |
| 749 | midnight | 2 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 750 | midnight | 3 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 751 | midnight | 4 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 752 | midnight | 5 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 753 | midnight | 6 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 754 | midnight | 7 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 755 | midnight | 8 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 756 | midnight | 9 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 757 | midnight | 10 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 758 | midnight | 11 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 759 | midnight | 12 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 760 | midnight | 13 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 761 | midnight | 14 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usage | unchanged |
| 762 | midnight | 15 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 763 | midnight | 16 | retail-midnight/specs/vengeance-demon-hunter.md | Vengeance Demon Hunter (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 764 | midnight | 0 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk Gear, Best in Slot and Stat Priority (Retail Midnight 12.1.7, Season 2, max level 90) | unchanged |
| 765 | midnight | 1 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight) - Stat Priority | unchanged |
| 766 | midnight | 2 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight) - In-Depth Stat Breakdown | unchanged |
| 767 | midnight | 3 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight) - Diminishing Returns on Stats | unchanged |
| 768 | midnight | 4 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best weapons at max level 90 (Season 2) | unchanged |
| 769 | midnight | 5 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (armor and accessories) | unchanged |
| 770 | midnight | 6 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Overall Best in Slot (weapons) | flagged |
| 771 | midnight | 7 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (armor and accessories) | unchanged |
| 772 | midnight | 8 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best Gear from Mythic+ (weapons) | unchanged |
| 773 | midnight | 9 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (armor and accessories) | unchanged |
| 774 | midnight | 10 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best Gear from Raid (weapons) | flagged |
| 775 | midnight | 11 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 776 | midnight | 12 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Trinket Recommendations | unchanged |
| 777 | midnight | 13 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Recommended Nebulous Voidcore Usages | flagged |
| 778 | midnight | 14 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best Crafted Items | unchanged |
| 779 | midnight | 15 | retail-midnight/specs/windwalker-monk.md | Windwalker Monk (Retail Midnight Season 2, level 90) - Best Embellishments | unchanged |
| 780 | forever | 0 | wow-forever/README.md | WoW Forever Corpus Index (WoW Forever) | unchanged |
| 781 | forever | 1 | wow-forever/README.md | Files (WoW Forever) | unchanged |
| 782 | forever | 2 | wow-forever/README.md | Leveling weapon files (WoW Forever) | unchanged |
| 783 | forever | 3 | wow-forever/README.md | Leveling weapon files (WoW Forever) | unchanged |
| 784 | forever | 0 | wow-forever/bis-level-60/druid.md | Druid Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 785 | forever | 1 | wow-forever/bis-level-60/druid.md | How to read these Druid BiS lists (WoW Forever) | flagged |
| 786 | forever | 2 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 787 | forever | 3 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 788 | forever | 4 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 789 | forever | 5 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 790 | forever | 6 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 791 | forever | 7 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 792 | forever | 8 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 793 | forever | 9 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 794 | forever | 10 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 795 | forever | 11 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 796 | forever | 12 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 797 | forever | 13 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 798 | forever | 14 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 799 | forever | 15 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 800 | forever | 16 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 801 | forever | 17 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 802 | forever | 18 | wow-forever/bis-level-60/druid.md | Balance Druid (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 803 | forever | 19 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 804 | forever | 20 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 805 | forever | 21 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 806 | forever | 22 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 807 | forever | 23 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 808 | forever | 24 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Chest slot, level 60 pre-raid | flagged |
| 809 | forever | 25 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 810 | forever | 26 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 811 | forever | 27 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 812 | forever | 28 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 813 | forever | 29 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 814 | forever | 30 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 815 | forever | 31 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 816 | forever | 32 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 817 | forever | 33 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 818 | forever | 34 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 819 | forever | 35 | wow-forever/bis-level-60/druid.md | Feral Druid (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 820 | forever | 36 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 821 | forever | 37 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 822 | forever | 38 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 823 | forever | 39 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 824 | forever | 40 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 825 | forever | 41 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 826 | forever | 42 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 827 | forever | 43 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 828 | forever | 44 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 829 | forever | 45 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 830 | forever | 46 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 831 | forever | 47 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 832 | forever | 48 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 833 | forever | 49 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 834 | forever | 50 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 835 | forever | 51 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 836 | forever | 52 | wow-forever/bis-level-60/druid.md | Bear Druid (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 837 | forever | 53 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 838 | forever | 54 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 839 | forever | 55 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 840 | forever | 56 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 841 | forever | 57 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 842 | forever | 58 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 843 | forever | 59 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 844 | forever | 60 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 845 | forever | 61 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 846 | forever | 62 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 847 | forever | 63 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 848 | forever | 64 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 849 | forever | 65 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 850 | forever | 66 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 851 | forever | 67 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 852 | forever | 68 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Off hand: held item slot, level 60 pre-raid | flagged |
| 853 | forever | 69 | wow-forever/bis-level-60/druid.md | Restoration Druid (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 854 | forever | 0 | wow-forever/bis-level-60/hunter.md | Hunter Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 855 | forever | 1 | wow-forever/bis-level-60/hunter.md | How to read these Hunter BiS lists (WoW Forever) | flagged |
| 856 | forever | 2 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 857 | forever | 3 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 858 | forever | 4 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 859 | forever | 5 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Shoulder slot, level 60 pre-raid | flagged |
| 860 | forever | 6 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 861 | forever | 7 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Chest slot, level 60 pre-raid | flagged |
| 862 | forever | 8 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 863 | forever | 9 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 864 | forever | 10 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 865 | forever | 11 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 866 | forever | 12 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Feet slot, level 60 pre-raid | flagged |
| 867 | forever | 13 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 868 | forever | 14 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 869 | forever | 15 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 870 | forever | 16 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Main hand slot, level 60 pre-raid | flagged |
| 871 | forever | 17 | wow-forever/bis-level-60/hunter.md | Beast Mastery Hunter (WoW Forever) - Ranged slot, level 60 pre-raid | flagged |
| 872 | forever | 18 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 873 | forever | 19 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 874 | forever | 20 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 875 | forever | 21 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Shoulder slot, level 60 pre-raid | flagged |
| 876 | forever | 22 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 877 | forever | 23 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Chest slot, level 60 pre-raid | flagged |
| 878 | forever | 24 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 879 | forever | 25 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 880 | forever | 26 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 881 | forever | 27 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 882 | forever | 28 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Feet slot, level 60 pre-raid | flagged |
| 883 | forever | 29 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 884 | forever | 30 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 885 | forever | 31 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 886 | forever | 32 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Main hand slot, level 60 pre-raid | flagged |
| 887 | forever | 33 | wow-forever/bis-level-60/hunter.md | Marksmanship Hunter (WoW Forever) - Ranged slot, level 60 pre-raid | flagged |
| 888 | forever | 34 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 889 | forever | 35 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 890 | forever | 36 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 891 | forever | 37 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 892 | forever | 38 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 893 | forever | 39 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 894 | forever | 40 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 895 | forever | 41 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 896 | forever | 42 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 897 | forever | 43 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 898 | forever | 44 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 899 | forever | 45 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 900 | forever | 46 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 901 | forever | 47 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 902 | forever | 48 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 903 | forever | 49 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Off hand slot, level 60 pre-raid | flagged |
| 904 | forever | 50 | wow-forever/bis-level-60/hunter.md | Survival Hunter (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 905 | forever | 0 | wow-forever/bis-level-60/mage.md | Mage Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 906 | forever | 1 | wow-forever/bis-level-60/mage.md | How to read these Mage BiS lists (WoW Forever) | flagged |
| 907 | forever | 2 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 908 | forever | 3 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 909 | forever | 4 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 910 | forever | 5 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 911 | forever | 6 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 912 | forever | 7 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 913 | forever | 8 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 914 | forever | 9 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 915 | forever | 10 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 916 | forever | 11 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 917 | forever | 12 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 918 | forever | 13 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 919 | forever | 14 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 920 | forever | 15 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 921 | forever | 16 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Main hand slot, level 60 pre-raid | flagged |
| 922 | forever | 17 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 923 | forever | 18 | wow-forever/bis-level-60/mage.md | Arcane Mage (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 924 | forever | 19 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 925 | forever | 20 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 926 | forever | 21 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 927 | forever | 22 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 928 | forever | 23 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 929 | forever | 24 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 930 | forever | 25 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 931 | forever | 26 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 932 | forever | 27 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 933 | forever | 28 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 934 | forever | 29 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 935 | forever | 30 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 936 | forever | 31 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 937 | forever | 32 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 938 | forever | 33 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 939 | forever | 34 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 940 | forever | 35 | wow-forever/bis-level-60/mage.md | Fire Mage (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 941 | forever | 36 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 942 | forever | 37 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 943 | forever | 38 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 944 | forever | 39 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 945 | forever | 40 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 946 | forever | 41 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 947 | forever | 42 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 948 | forever | 43 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 949 | forever | 44 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 950 | forever | 45 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 951 | forever | 46 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 952 | forever | 47 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 953 | forever | 48 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 954 | forever | 49 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 955 | forever | 50 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Main hand slot, level 60 pre-raid | flagged |
| 956 | forever | 51 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 957 | forever | 52 | wow-forever/bis-level-60/mage.md | Frost Mage (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 958 | forever | 0 | wow-forever/bis-level-60/paladin.md | Paladin Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 959 | forever | 1 | wow-forever/bis-level-60/paladin.md | How to read these Paladin BiS lists (WoW Forever) | flagged |
| 960 | forever | 2 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 961 | forever | 3 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 962 | forever | 4 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 963 | forever | 5 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 964 | forever | 6 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 965 | forever | 7 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 966 | forever | 8 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 967 | forever | 9 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 968 | forever | 10 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 969 | forever | 11 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 970 | forever | 12 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 971 | forever | 13 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 972 | forever | 14 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 973 | forever | 15 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 974 | forever | 16 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 975 | forever | 17 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 976 | forever | 18 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Off hand: shield slot, level 60 pre-raid | unchanged |
| 977 | forever | 19 | wow-forever/bis-level-60/paladin.md | Holy Paladin (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 978 | forever | 20 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 979 | forever | 21 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 980 | forever | 22 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 981 | forever | 23 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 982 | forever | 24 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 983 | forever | 25 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 984 | forever | 26 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 985 | forever | 27 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 986 | forever | 28 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 987 | forever | 29 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 988 | forever | 30 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 989 | forever | 31 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 990 | forever | 32 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 991 | forever | 33 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 992 | forever | 34 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Off hand: shield slot, level 60 pre-raid | flagged |
| 993 | forever | 35 | wow-forever/bis-level-60/paladin.md | Protection Paladin (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 994 | forever | 36 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 995 | forever | 37 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 996 | forever | 38 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 997 | forever | 39 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 998 | forever | 40 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 999 | forever | 41 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1000 | forever | 42 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1001 | forever | 43 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1002 | forever | 44 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1003 | forever | 45 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1004 | forever | 46 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1005 | forever | 47 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1006 | forever | 48 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1007 | forever | 49 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 1008 | forever | 50 | wow-forever/bis-level-60/paladin.md | Retribution Paladin (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 1009 | forever | 0 | wow-forever/bis-level-60/priest.md | Priest Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 1010 | forever | 1 | wow-forever/bis-level-60/priest.md | How to read these Priest BiS lists (WoW Forever) | flagged |
| 1011 | forever | 2 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1012 | forever | 3 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1013 | forever | 4 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1014 | forever | 5 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1015 | forever | 6 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1016 | forever | 7 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1017 | forever | 8 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1018 | forever | 9 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1019 | forever | 10 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 1020 | forever | 11 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1021 | forever | 12 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1022 | forever | 13 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1023 | forever | 14 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1024 | forever | 15 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1025 | forever | 16 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1026 | forever | 17 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Off hand: held item slot, level 60 pre-raid | flagged |
| 1027 | forever | 18 | wow-forever/bis-level-60/priest.md | Discipline Priest (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1028 | forever | 19 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1029 | forever | 20 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1030 | forever | 21 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1031 | forever | 22 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1032 | forever | 23 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1033 | forever | 24 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1034 | forever | 25 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1035 | forever | 26 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1036 | forever | 27 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 1037 | forever | 28 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1038 | forever | 29 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1039 | forever | 30 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1040 | forever | 31 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1041 | forever | 32 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1042 | forever | 33 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1043 | forever | 34 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 1044 | forever | 35 | wow-forever/bis-level-60/priest.md | Holy Priest (WoW Forever) - Ranged slot, level 60 pre-raid | flagged |
| 1045 | forever | 36 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1046 | forever | 37 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1047 | forever | 38 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1048 | forever | 39 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1049 | forever | 40 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1050 | forever | 41 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1051 | forever | 42 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1052 | forever | 43 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1053 | forever | 44 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1054 | forever | 45 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1055 | forever | 46 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1056 | forever | 47 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1057 | forever | 48 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 1058 | forever | 49 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1059 | forever | 50 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1060 | forever | 51 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 1061 | forever | 52 | wow-forever/bis-level-60/priest.md | Shadow Priest (WoW Forever) - Ranged slot, level 60 pre-raid | flagged |
| 1062 | forever | 0 | wow-forever/bis-level-60/rogue.md | Rogue Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 1063 | forever | 1 | wow-forever/bis-level-60/rogue.md | How to read these Rogue BiS lists (WoW Forever) | flagged |
| 1064 | forever | 2 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1065 | forever | 3 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1066 | forever | 4 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1067 | forever | 5 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1068 | forever | 6 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1069 | forever | 7 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1070 | forever | 8 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1071 | forever | 9 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1072 | forever | 10 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1073 | forever | 11 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1074 | forever | 12 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Feet slot, level 60 pre-raid | flagged |
| 1075 | forever | 13 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1076 | forever | 14 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 1077 | forever | 15 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1078 | forever | 16 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Off hand slot, level 60 pre-raid | unchanged |
| 1079 | forever | 17 | wow-forever/bis-level-60/rogue.md | Assassination Rogue (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1080 | forever | 18 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1081 | forever | 19 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1082 | forever | 20 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1083 | forever | 21 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1084 | forever | 22 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1085 | forever | 23 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1086 | forever | 24 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1087 | forever | 25 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1088 | forever | 26 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1089 | forever | 27 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1090 | forever | 28 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Feet slot, level 60 pre-raid | flagged |
| 1091 | forever | 29 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1092 | forever | 30 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 1093 | forever | 31 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1094 | forever | 32 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Off hand slot, level 60 pre-raid | flagged |
| 1095 | forever | 33 | wow-forever/bis-level-60/rogue.md | Combat Rogue (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1096 | forever | 34 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1097 | forever | 35 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1098 | forever | 36 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1099 | forever | 37 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1100 | forever | 38 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1101 | forever | 39 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1102 | forever | 40 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1103 | forever | 41 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1104 | forever | 42 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1105 | forever | 43 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1106 | forever | 44 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1107 | forever | 45 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1108 | forever | 46 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 1109 | forever | 47 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1110 | forever | 48 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Off hand slot, level 60 pre-raid | unchanged |
| 1111 | forever | 49 | wow-forever/bis-level-60/rogue.md | Subtlety Rogue (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1112 | forever | 0 | wow-forever/bis-level-60/shaman.md | Shaman Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 1113 | forever | 1 | wow-forever/bis-level-60/shaman.md | How to read these Shaman BiS lists (WoW Forever) | flagged |
| 1114 | forever | 2 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1115 | forever | 3 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1116 | forever | 4 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1117 | forever | 5 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1118 | forever | 6 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1119 | forever | 7 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1120 | forever | 8 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1121 | forever | 9 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1122 | forever | 10 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1123 | forever | 11 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1124 | forever | 12 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1125 | forever | 13 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1126 | forever | 14 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1127 | forever | 15 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1128 | forever | 16 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1129 | forever | 17 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 1130 | forever | 18 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Off hand: shield slot, level 60 pre-raid | unchanged |
| 1131 | forever | 19 | wow-forever/bis-level-60/shaman.md | Elemental Shaman (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 1132 | forever | 20 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1133 | forever | 21 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1134 | forever | 22 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1135 | forever | 23 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1136 | forever | 24 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1137 | forever | 25 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Chest slot, level 60 pre-raid | flagged |
| 1138 | forever | 26 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1139 | forever | 27 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1140 | forever | 28 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1141 | forever | 29 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1142 | forever | 30 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1143 | forever | 31 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1144 | forever | 32 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1145 | forever | 33 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 1146 | forever | 34 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1147 | forever | 35 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Off hand: shield slot, level 60 pre-raid | unchanged |
| 1148 | forever | 36 | wow-forever/bis-level-60/shaman.md | Enhancement Shaman (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 1149 | forever | 37 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1150 | forever | 38 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 1151 | forever | 39 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1152 | forever | 40 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1153 | forever | 41 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1154 | forever | 42 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1155 | forever | 43 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1156 | forever | 44 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1157 | forever | 45 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1158 | forever | 46 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1159 | forever | 47 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1160 | forever | 48 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1161 | forever | 49 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1162 | forever | 50 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1163 | forever | 51 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1164 | forever | 52 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 1165 | forever | 53 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Off hand: shield slot, level 60 pre-raid | unchanged |
| 1166 | forever | 54 | wow-forever/bis-level-60/shaman.md | Restoration Shaman (WoW Forever) - Relic slot, level 60 pre-raid | unchanged |
| 1167 | forever | 0 | wow-forever/bis-level-60/warlock.md | Warlock Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 1168 | forever | 1 | wow-forever/bis-level-60/warlock.md | How to read these Warlock BiS lists (WoW Forever) | flagged |
| 1169 | forever | 2 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1170 | forever | 3 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1171 | forever | 4 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1172 | forever | 5 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1173 | forever | 6 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1174 | forever | 7 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Chest slot, level 60 pre-raid | flagged |
| 1175 | forever | 8 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1176 | forever | 9 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Hands slot, level 60 pre-raid | flagged |
| 1177 | forever | 10 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1178 | forever | 11 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1179 | forever | 12 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1180 | forever | 13 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1181 | forever | 14 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Trinket slot, level 60 pre-raid | flagged |
| 1182 | forever | 15 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 1183 | forever | 16 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1184 | forever | 17 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Off hand: held item slot, level 60 pre-raid | unchanged |
| 1185 | forever | 18 | wow-forever/bis-level-60/warlock.md | Affliction Warlock (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1186 | forever | 19 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1187 | forever | 20 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1188 | forever | 21 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1189 | forever | 22 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1190 | forever | 23 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1191 | forever | 24 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Chest slot, level 60 pre-raid | flagged |
| 1192 | forever | 25 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1193 | forever | 26 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1194 | forever | 27 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 1195 | forever | 28 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1196 | forever | 29 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Feet slot, level 60 pre-raid | flagged |
| 1197 | forever | 30 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1198 | forever | 31 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1199 | forever | 32 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1200 | forever | 33 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1201 | forever | 34 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Off hand: held item slot, level 60 pre-raid | flagged |
| 1202 | forever | 35 | wow-forever/bis-level-60/warlock.md | Demonology Warlock (WoW Forever) - Ranged slot, level 60 pre-raid | flagged |
| 1203 | forever | 36 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1204 | forever | 37 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1205 | forever | 38 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1206 | forever | 39 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1207 | forever | 40 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1208 | forever | 41 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1209 | forever | 42 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1210 | forever | 43 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1211 | forever | 44 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 1212 | forever | 45 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1213 | forever | 46 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Feet slot, level 60 pre-raid | flagged |
| 1214 | forever | 47 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1215 | forever | 48 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1216 | forever | 49 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | flagged |
| 1217 | forever | 50 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Main hand slot, level 60 pre-raid | unchanged |
| 1218 | forever | 51 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Off hand: held item slot, level 60 pre-raid | flagged |
| 1219 | forever | 52 | wow-forever/bis-level-60/warlock.md | Destruction Warlock (WoW Forever) - Ranged slot, level 60 pre-raid | flagged |
| 1220 | forever | 0 | wow-forever/bis-level-60/warrior.md | Warrior Level 60 Pre-Raid Best in Slot Gear (WoW Forever) | unchanged |
| 1221 | forever | 1 | wow-forever/bis-level-60/warrior.md | How to read these Warrior BiS lists (WoW Forever) | flagged |
| 1222 | forever | 2 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1223 | forever | 3 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Head slot, level 60 pre-raid | flagged |
| 1224 | forever | 4 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1225 | forever | 5 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1226 | forever | 6 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1227 | forever | 7 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1228 | forever | 8 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1229 | forever | 9 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1230 | forever | 10 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 1231 | forever | 11 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1232 | forever | 12 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1233 | forever | 13 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1234 | forever | 14 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1235 | forever | 15 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1236 | forever | 16 | wow-forever/bis-level-60/warrior.md | Arms Warrior (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1237 | forever | 17 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1238 | forever | 18 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1239 | forever | 19 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1240 | forever | 20 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1241 | forever | 21 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Back slot, level 60 pre-raid | flagged |
| 1242 | forever | 22 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1243 | forever | 23 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1244 | forever | 24 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1245 | forever | 25 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Waist slot, level 60 pre-raid | flagged |
| 1246 | forever | 26 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1247 | forever | 27 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1248 | forever | 28 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1249 | forever | 29 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1250 | forever | 30 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Two-hand weapon slot, level 60 pre-raid | unchanged |
| 1251 | forever | 31 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Main hand slot, level 60 pre-raid | flagged |
| 1252 | forever | 32 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Off hand slot, level 60 pre-raid | flagged |
| 1253 | forever | 33 | wow-forever/bis-level-60/warrior.md | Fury Warrior (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1254 | forever | 34 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - level 60 pre-raid BiS summary | unchanged |
| 1255 | forever | 35 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Head slot, level 60 pre-raid | unchanged |
| 1256 | forever | 36 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Neck slot, level 60 pre-raid | unchanged |
| 1257 | forever | 37 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Shoulder slot, level 60 pre-raid | unchanged |
| 1258 | forever | 38 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Back slot, level 60 pre-raid | unchanged |
| 1259 | forever | 39 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Chest slot, level 60 pre-raid | unchanged |
| 1260 | forever | 40 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Wrist slot, level 60 pre-raid | unchanged |
| 1261 | forever | 41 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Hands slot, level 60 pre-raid | unchanged |
| 1262 | forever | 42 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Waist slot, level 60 pre-raid | unchanged |
| 1263 | forever | 43 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Legs slot, level 60 pre-raid | unchanged |
| 1264 | forever | 44 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Feet slot, level 60 pre-raid | unchanged |
| 1265 | forever | 45 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Finger slot, level 60 pre-raid | unchanged |
| 1266 | forever | 46 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Trinket slot, level 60 pre-raid | unchanged |
| 1267 | forever | 47 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Main hand slot, level 60 pre-raid | flagged |
| 1268 | forever | 48 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Off hand: shield slot, level 60 pre-raid | flagged |
| 1269 | forever | 49 | wow-forever/bis-level-60/warrior.md | Protection Warrior (WoW Forever) - Ranged slot, level 60 pre-raid | unchanged |
| 1270 | forever | 0 | wow-forever/classes/druid.md | Druid Class Guide (WoW Forever) | unchanged |
| 1271 | forever | 1 | wow-forever/classes/druid.md | Druid (WoW Forever) - specs and roles | unchanged |
| 1272 | forever | 2 | wow-forever/classes/druid.md | Druid (WoW Forever) - armor and weapons | unchanged |
| 1273 | forever | 3 | wow-forever/classes/druid.md | Druid (WoW Forever) - playable races | unchanged |
| 1274 | forever | 4 | wow-forever/classes/druid.md | Druid (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1275 | forever | 5 | wow-forever/classes/druid.md | Druid (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1276 | forever | 6 | wow-forever/classes/druid.md | Druid (WoW Forever) - Balance talent tree (effect at max rank) | unchanged |
| 1277 | forever | 7 | wow-forever/classes/druid.md | Druid (WoW Forever) - Balance talent tree (effect at max rank) | unchanged |
| 1278 | forever | 8 | wow-forever/classes/druid.md | Druid (WoW Forever) - Feral Combat talent tree (effect at max rank) | unchanged |
| 1279 | forever | 9 | wow-forever/classes/druid.md | Druid (WoW Forever) - Feral Combat talent tree (effect at max rank) | unchanged |
| 1280 | forever | 10 | wow-forever/classes/druid.md | Druid (WoW Forever) - Feral Combat talent tree (effect at max rank) | unchanged |
| 1281 | forever | 11 | wow-forever/classes/druid.md | Druid (WoW Forever) - Restoration talent tree (effect at max rank) | unchanged |
| 1282 | forever | 12 | wow-forever/classes/druid.md | Druid (WoW Forever) - Restoration talent tree (effect at max rank) | unchanged |
| 1283 | forever | 13 | wow-forever/classes/druid.md | Druid (WoW Forever) - spells and unlocks by level | unchanged |
| 1284 | forever | 14 | wow-forever/classes/druid.md | Druid (WoW Forever) - spells and unlocks by level | unchanged |
| 1285 | forever | 0 | wow-forever/classes/hunter.md | Hunter Class Guide (WoW Forever) | unchanged |
| 1286 | forever | 1 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - specs and roles | unchanged |
| 1287 | forever | 2 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - armor and weapons | unchanged |
| 1288 | forever | 3 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - playable races | unchanged |
| 1289 | forever | 4 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1290 | forever | 5 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Beast Mastery talent tree (effect at max rank) | unchanged |
| 1291 | forever | 6 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Beast Mastery talent tree (effect at max rank) | unchanged |
| 1292 | forever | 7 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Beast Mastery talent tree (effect at max rank) | unchanged |
| 1293 | forever | 8 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Marksmanship talent tree (effect at max rank) | unchanged |
| 1294 | forever | 9 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Marksmanship talent tree (effect at max rank) | unchanged |
| 1295 | forever | 10 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Survival talent tree (effect at max rank) | unchanged |
| 1296 | forever | 11 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - Survival talent tree (effect at max rank) | unchanged |
| 1297 | forever | 12 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - spells and unlocks by level | unchanged |
| 1298 | forever | 13 | wow-forever/classes/hunter.md | Hunter (WoW Forever) - spells and unlocks by level | unchanged |
| 1299 | forever | 0 | wow-forever/classes/mage.md | Mage Class Guide (WoW Forever) | unchanged |
| 1300 | forever | 1 | wow-forever/classes/mage.md | Mage (WoW Forever) - specs and roles | unchanged |
| 1301 | forever | 2 | wow-forever/classes/mage.md | Mage (WoW Forever) - armor and weapons | unchanged |
| 1302 | forever | 3 | wow-forever/classes/mage.md | Mage (WoW Forever) - playable races | unchanged |
| 1303 | forever | 4 | wow-forever/classes/mage.md | Mage (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1304 | forever | 5 | wow-forever/classes/mage.md | Mage (WoW Forever) - Arcane talent tree (effect at max rank) | unchanged |
| 1305 | forever | 6 | wow-forever/classes/mage.md | Mage (WoW Forever) - Arcane talent tree (effect at max rank) | unchanged |
| 1306 | forever | 7 | wow-forever/classes/mage.md | Mage (WoW Forever) - Fire talent tree (effect at max rank) | unchanged |
| 1307 | forever | 8 | wow-forever/classes/mage.md | Mage (WoW Forever) - Fire talent tree (effect at max rank) | unchanged |
| 1308 | forever | 9 | wow-forever/classes/mage.md | Mage (WoW Forever) - Frost talent tree (effect at max rank) | unchanged |
| 1309 | forever | 10 | wow-forever/classes/mage.md | Mage (WoW Forever) - Frost talent tree (effect at max rank) | unchanged |
| 1310 | forever | 11 | wow-forever/classes/mage.md | Mage (WoW Forever) - spells and unlocks by level | unchanged |
| 1311 | forever | 12 | wow-forever/classes/mage.md | Mage (WoW Forever) - spells and unlocks by level | unchanged |
| 1312 | forever | 0 | wow-forever/classes/paladin.md | Paladin Class Guide (WoW Forever) | unchanged |
| 1313 | forever | 1 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - specs and roles | unchanged |
| 1314 | forever | 2 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - armor and weapons | unchanged |
| 1315 | forever | 3 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - playable races | unchanged |
| 1316 | forever | 4 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1317 | forever | 5 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - Holy talent tree (effect at max rank) | unchanged |
| 1318 | forever | 6 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - Holy talent tree (effect at max rank) | unchanged |
| 1319 | forever | 7 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - Protection talent tree (effect at max rank) | unchanged |
| 1320 | forever | 8 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - Protection talent tree (effect at max rank) | unchanged |
| 1321 | forever | 9 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - Retribution talent tree (effect at max rank) | unchanged |
| 1322 | forever | 10 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - Retribution talent tree (effect at max rank) | unchanged |
| 1323 | forever | 11 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - spells and unlocks by level | unchanged |
| 1324 | forever | 12 | wow-forever/classes/paladin.md | Paladin (WoW Forever) - spells and unlocks by level | unchanged |
| 1325 | forever | 0 | wow-forever/classes/priest.md | Priest Class Guide (WoW Forever) | unchanged |
| 1326 | forever | 1 | wow-forever/classes/priest.md | Priest (WoW Forever) - specs and roles | unchanged |
| 1327 | forever | 2 | wow-forever/classes/priest.md | Priest (WoW Forever) - armor and weapons | unchanged |
| 1328 | forever | 3 | wow-forever/classes/priest.md | Priest (WoW Forever) - playable races | unchanged |
| 1329 | forever | 4 | wow-forever/classes/priest.md | Priest (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1330 | forever | 5 | wow-forever/classes/priest.md | Priest (WoW Forever) - Discipline talent tree (effect at max rank) | unchanged |
| 1331 | forever | 6 | wow-forever/classes/priest.md | Priest (WoW Forever) - Discipline talent tree (effect at max rank) | unchanged |
| 1332 | forever | 7 | wow-forever/classes/priest.md | Priest (WoW Forever) - Discipline talent tree (effect at max rank) | unchanged |
| 1333 | forever | 8 | wow-forever/classes/priest.md | Priest (WoW Forever) - Holy talent tree (effect at max rank) | unchanged |
| 1334 | forever | 9 | wow-forever/classes/priest.md | Priest (WoW Forever) - Holy talent tree (effect at max rank) | unchanged |
| 1335 | forever | 10 | wow-forever/classes/priest.md | Priest (WoW Forever) - Holy talent tree (effect at max rank) | unchanged |
| 1336 | forever | 11 | wow-forever/classes/priest.md | Priest (WoW Forever) - Shadow Magic talent tree (effect at max rank) | unchanged |
| 1337 | forever | 12 | wow-forever/classes/priest.md | Priest (WoW Forever) - Shadow Magic talent tree (effect at max rank) | unchanged |
| 1338 | forever | 13 | wow-forever/classes/priest.md | Priest (WoW Forever) - spells and unlocks by level | unchanged |
| 1339 | forever | 14 | wow-forever/classes/priest.md | Priest (WoW Forever) - spells and unlocks by level | unchanged |
| 1340 | forever | 0 | wow-forever/classes/rogue.md | Rogue Class Guide (WoW Forever) | unchanged |
| 1341 | forever | 1 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - specs and roles | unchanged |
| 1342 | forever | 2 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - armor and weapons | unchanged |
| 1343 | forever | 3 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - playable races | unchanged |
| 1344 | forever | 4 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1345 | forever | 5 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Assassination talent tree (effect at max rank) | unchanged |
| 1346 | forever | 6 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Assassination talent tree (effect at max rank) | unchanged |
| 1347 | forever | 7 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Assassination talent tree (effect at max rank) | unchanged |
| 1348 | forever | 8 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Combat talent tree (effect at max rank) | unchanged |
| 1349 | forever | 9 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Combat talent tree (effect at max rank) | unchanged |
| 1350 | forever | 10 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Subtlety talent tree (effect at max rank) | unchanged |
| 1351 | forever | 11 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Subtlety talent tree (effect at max rank) | unchanged |
| 1352 | forever | 12 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - Subtlety talent tree (effect at max rank) | unchanged |
| 1353 | forever | 13 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - spells and unlocks by level | unchanged |
| 1354 | forever | 14 | wow-forever/classes/rogue.md | Rogue (WoW Forever) - spells and unlocks by level | unchanged |
| 1355 | forever | 0 | wow-forever/classes/shaman.md | Shaman Class Guide (WoW Forever) | unchanged |
| 1356 | forever | 1 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - specs and roles | unchanged |
| 1357 | forever | 2 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - armor and weapons | unchanged |
| 1358 | forever | 3 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - playable races | unchanged |
| 1359 | forever | 4 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1360 | forever | 5 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - Elemental Combat talent tree (effect at max rank) | unchanged |
| 1361 | forever | 6 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - Elemental Combat talent tree (effect at max rank) | unchanged |
| 1362 | forever | 7 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - Enhancement talent tree (effect at max rank) | unchanged |
| 1363 | forever | 8 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - Enhancement talent tree (effect at max rank) | unchanged |
| 1364 | forever | 9 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - Restoration talent tree (effect at max rank) | unchanged |
| 1365 | forever | 10 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - Restoration talent tree (effect at max rank) | unchanged |
| 1366 | forever | 11 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - spells and unlocks by level | unchanged |
| 1367 | forever | 12 | wow-forever/classes/shaman.md | Shaman (WoW Forever) - spells and unlocks by level | unchanged |
| 1368 | forever | 0 | wow-forever/classes/warlock.md | Warlock Class Guide (WoW Forever) | unchanged |
| 1369 | forever | 1 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - specs and roles | unchanged |
| 1370 | forever | 2 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - armor and weapons | unchanged |
| 1371 | forever | 3 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - playable races | unchanged |
| 1372 | forever | 4 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1373 | forever | 5 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Affliction talent tree (effect at max rank) | unchanged |
| 1374 | forever | 6 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Affliction talent tree (effect at max rank) | unchanged |
| 1375 | forever | 7 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Demonology talent tree (effect at max rank) | unchanged |
| 1376 | forever | 8 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Demonology talent tree (effect at max rank) | unchanged |
| 1377 | forever | 9 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Demonology talent tree (effect at max rank) | unchanged |
| 1378 | forever | 10 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Destruction talent tree (effect at max rank) | unchanged |
| 1379 | forever | 11 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - Destruction talent tree (effect at max rank) | unchanged |
| 1380 | forever | 12 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - spells and unlocks by level | unchanged |
| 1381 | forever | 13 | wow-forever/classes/warlock.md | Warlock (WoW Forever) - spells and unlocks by level | unchanged |
| 1382 | forever | 0 | wow-forever/classes/warrior.md | Warrior Class Guide (WoW Forever) | unchanged |
| 1383 | forever | 1 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - specs and roles | unchanged |
| 1384 | forever | 2 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - armor and weapons | unchanged |
| 1385 | forever | 3 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - playable races | unchanged |
| 1386 | forever | 4 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - stat priority and level 60 build by spec | unchanged |
| 1387 | forever | 5 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - Arms talent tree (effect at max rank) | unchanged |
| 1388 | forever | 6 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - Arms talent tree (effect at max rank) | unchanged |
| 1389 | forever | 7 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - Fury talent tree (effect at max rank) | unchanged |
| 1390 | forever | 8 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - Fury talent tree (effect at max rank) | unchanged |
| 1391 | forever | 9 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - Protection talent tree (effect at max rank) | unchanged |
| 1392 | forever | 10 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - Protection talent tree (effect at max rank) | unchanged |
| 1393 | forever | 11 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - spells and unlocks by level | unchanged |
| 1394 | forever | 12 | wow-forever/classes/warrior.md | Warrior (WoW Forever) - spells and unlocks by level | unchanged |
| 1395 | forever | 0 | wow-forever/dungeons.md | Dungeons by Level (WoW Forever) | unchanged |
| 1396 | forever | 1 | wow-forever/dungeons.md | WoW Forever dungeon basics | unchanged |
| 1397 | forever | 2 | wow-forever/dungeons.md | WoW Forever dungeons - Your first dungeons (levels 13-24) | unchanged |
| 1398 | forever | 3 | wow-forever/dungeons.md | WoW Forever dungeons - Your first dungeons (levels 13-24) | unchanged |
| 1399 | forever | 4 | wow-forever/dungeons.md | WoW Forever dungeons - The middle levels (levels 28-38) | unchanged |
| 1400 | forever | 5 | wow-forever/dungeons.md | WoW Forever dungeons - The middle levels (levels 28-38) | unchanged |
| 1401 | forever | 6 | wow-forever/dungeons.md | WoW Forever dungeons - On the way to 50 (levels 40-48) | unchanged |
| 1402 | forever | 7 | wow-forever/dungeons.md | WoW Forever dungeons - Level 60 endgame (levels 50-59) | unchanged |
| 1403 | forever | 8 | wow-forever/dungeons.md | WoW Forever dungeons - Level 60 endgame (levels 50-59) | unchanged |
| 1404 | forever | 9 | wow-forever/dungeons.md | WoW Forever dungeons - Level 60 endgame (levels 50-59) | unchanged |
| 1405 | forever | 0 | wow-forever/gear-basics.md | Gear Basics: Slots, Quality, Armor Types and Where Gear Comes From (WoW Forever) | unchanged |
| 1406 | forever | 1 | wow-forever/gear-basics.md | WoW Forever gear slots | unchanged |
| 1407 | forever | 2 | wow-forever/gear-basics.md | WoW Forever item quality | unchanged |
| 1408 | forever | 3 | wow-forever/gear-basics.md | WoW Forever armor types by class | unchanged |
| 1409 | forever | 4 | wow-forever/gear-basics.md | WoW Forever weapon types by class (verified 2026-12-09) | unchanged |
| 1410 | forever | 5 | wow-forever/gear-basics.md | WoW Forever weapon types by class (verified 2026-12-09) | unchanged |
| 1411 | forever | 6 | wow-forever/gear-basics.md | WoW Forever - where gear comes from | unchanged |
| 1412 | forever | 7 | wow-forever/gear-basics.md | WoW Forever binding rules | unchanged |
| 1413 | forever | 8 | wow-forever/gear-basics.md | WoW Forever leveling gear tips | unchanged |
| 1414 | forever | 0 | wow-forever/glossary.md | Glossary of Terms (WoW Forever) | unchanged |
| 1415 | forever | 1 | wow-forever/glossary.md | WoW Forever glossary - gear and items | unchanged |
| 1416 | forever | 2 | wow-forever/glossary.md | WoW Forever glossary - stats | unchanged |
| 1417 | forever | 3 | wow-forever/glossary.md | WoW Forever glossary - game systems | unchanged |
| 1418 | forever | 0 | wow-forever/items/README.md | WowSim item data - World of Warcraft: Forever | flagged |
| 1419 | forever | 1 | wow-forever/items/README.md | Source | unchanged |
| 1420 | forever | 2 | wow-forever/items/README.md | Scope | unchanged |
| 1421 | forever | 3 | wow-forever/items/README.md | Files | unchanged |
| 1422 | forever | 4 | wow-forever/items/README.md | Fields | unchanged |
| 1423 | forever | 5 | wow-forever/items/README.md | Counts | unchanged |
| 1424 | forever | 6 | wow-forever/items/README.md | Known gaps | unchanged |
| 1425 | forever | 0 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | flagged |
| 1426 | forever | 1 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1427 | forever | 2 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1428 | forever | 3 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1429 | forever | 4 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1430 | forever | 5 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1431 | forever | 6 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1432 | forever | 7 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1433 | forever | 8 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1434 | forever | 9 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1435 | forever | 10 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1436 | forever | 11 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1437 | forever | 12 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1438 | forever | 13 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1439 | forever | 14 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1440 | forever | 15 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1441 | forever | 16 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1442 | forever | 17 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1443 | forever | 18 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1444 | forever | 19 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1445 | forever | 20 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1446 | forever | 21 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | flagged |
| 1447 | forever | 22 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1448 | forever | 23 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1449 | forever | 24 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1450 | forever | 25 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1451 | forever | 26 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1452 | forever | 27 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1453 | forever | 28 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1454 | forever | 29 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1455 | forever | 30 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1456 | forever | 31 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | flagged |
| 1457 | forever | 32 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1458 | forever | 33 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1459 | forever | 34 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1460 | forever | 35 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1461 | forever | 36 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1462 | forever | 37 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1463 | forever | 38 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1464 | forever | 39 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1465 | forever | 40 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1466 | forever | 41 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1467 | forever | 42 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1468 | forever | 43 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1469 | forever | 44 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1470 | forever | 45 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1471 | forever | 46 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | flagged |
| 1472 | forever | 47 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1473 | forever | 48 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1474 | forever | 49 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1475 | forever | 50 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1476 | forever | 51 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1477 | forever | 52 | wow-forever/items/armor-cloth-chest.md | WoW Forever items: Armor Cloth Chest | unchanged |
| 1478 | forever | 0 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | flagged |
| 1479 | forever | 1 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1480 | forever | 2 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1481 | forever | 3 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1482 | forever | 4 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1483 | forever | 5 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1484 | forever | 6 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1485 | forever | 7 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1486 | forever | 8 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1487 | forever | 9 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1488 | forever | 10 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1489 | forever | 11 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1490 | forever | 12 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1491 | forever | 13 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1492 | forever | 14 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1493 | forever | 15 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1494 | forever | 16 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1495 | forever | 17 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1496 | forever | 18 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1497 | forever | 19 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1498 | forever | 20 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1499 | forever | 21 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1500 | forever | 22 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1501 | forever | 23 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1502 | forever | 24 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1503 | forever | 25 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1504 | forever | 26 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1505 | forever | 27 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1506 | forever | 28 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1507 | forever | 29 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1508 | forever | 30 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1509 | forever | 31 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1510 | forever | 32 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1511 | forever | 33 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1512 | forever | 34 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1513 | forever | 35 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1514 | forever | 36 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1515 | forever | 37 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1516 | forever | 38 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1517 | forever | 39 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1518 | forever | 40 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1519 | forever | 41 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1520 | forever | 42 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1521 | forever | 43 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1522 | forever | 44 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1523 | forever | 45 | wow-forever/items/armor-cloth-feet.md | WoW Forever items: Armor Cloth Feet | unchanged |
| 1524 | forever | 0 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | flagged |
| 1525 | forever | 1 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1526 | forever | 2 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1527 | forever | 3 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1528 | forever | 4 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1529 | forever | 5 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1530 | forever | 6 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1531 | forever | 7 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1532 | forever | 8 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1533 | forever | 9 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1534 | forever | 10 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1535 | forever | 11 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1536 | forever | 12 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1537 | forever | 13 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1538 | forever | 14 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1539 | forever | 15 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1540 | forever | 16 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1541 | forever | 17 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | flagged |
| 1542 | forever | 18 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1543 | forever | 19 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1544 | forever | 20 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1545 | forever | 21 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1546 | forever | 22 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1547 | forever | 23 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1548 | forever | 24 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1549 | forever | 25 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1550 | forever | 26 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1551 | forever | 27 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1552 | forever | 28 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1553 | forever | 29 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1554 | forever | 30 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1555 | forever | 31 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1556 | forever | 32 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1557 | forever | 33 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1558 | forever | 34 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1559 | forever | 35 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1560 | forever | 36 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1561 | forever | 37 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1562 | forever | 38 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1563 | forever | 39 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1564 | forever | 40 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1565 | forever | 41 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1566 | forever | 42 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1567 | forever | 43 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1568 | forever | 44 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1569 | forever | 45 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1570 | forever | 46 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1571 | forever | 47 | wow-forever/items/armor-cloth-hands.md | WoW Forever items: Armor Cloth Hands | unchanged |
| 1572 | forever | 0 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | flagged |
| 1573 | forever | 1 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1574 | forever | 2 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1575 | forever | 3 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1576 | forever | 4 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1577 | forever | 5 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1578 | forever | 6 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1579 | forever | 7 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1580 | forever | 8 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1581 | forever | 9 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1582 | forever | 10 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1583 | forever | 11 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1584 | forever | 12 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1585 | forever | 13 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1586 | forever | 14 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1587 | forever | 15 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1588 | forever | 16 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1589 | forever | 17 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1590 | forever | 18 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1591 | forever | 19 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1592 | forever | 20 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1593 | forever | 21 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1594 | forever | 22 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1595 | forever | 23 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1596 | forever | 24 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1597 | forever | 25 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1598 | forever | 26 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1599 | forever | 27 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1600 | forever | 28 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1601 | forever | 29 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1602 | forever | 30 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1603 | forever | 31 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1604 | forever | 32 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1605 | forever | 33 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1606 | forever | 34 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1607 | forever | 35 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1608 | forever | 36 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1609 | forever | 37 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1610 | forever | 38 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1611 | forever | 39 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1612 | forever | 40 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1613 | forever | 41 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1614 | forever | 42 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1615 | forever | 43 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1616 | forever | 44 | wow-forever/items/armor-cloth-head.md | WoW Forever items: Armor Cloth Head | unchanged |
| 1617 | forever | 0 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | flagged |
| 1618 | forever | 1 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1619 | forever | 2 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1620 | forever | 3 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1621 | forever | 4 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1622 | forever | 5 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1623 | forever | 6 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1624 | forever | 7 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1625 | forever | 8 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1626 | forever | 9 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1627 | forever | 10 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1628 | forever | 11 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1629 | forever | 12 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1630 | forever | 13 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1631 | forever | 14 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1632 | forever | 15 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1633 | forever | 16 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1634 | forever | 17 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1635 | forever | 18 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1636 | forever | 19 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1637 | forever | 20 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1638 | forever | 21 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1639 | forever | 22 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1640 | forever | 23 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1641 | forever | 24 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1642 | forever | 25 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1643 | forever | 26 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1644 | forever | 27 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1645 | forever | 28 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1646 | forever | 29 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1647 | forever | 30 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1648 | forever | 31 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1649 | forever | 32 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1650 | forever | 33 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1651 | forever | 34 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1652 | forever | 35 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1653 | forever | 36 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1654 | forever | 37 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1655 | forever | 38 | wow-forever/items/armor-cloth-legs.md | WoW Forever items: Armor Cloth Legs | unchanged |
| 1656 | forever | 0 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1657 | forever | 1 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1658 | forever | 2 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1659 | forever | 3 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1660 | forever | 4 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1661 | forever | 5 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1662 | forever | 6 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1663 | forever | 7 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1664 | forever | 8 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1665 | forever | 9 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1666 | forever | 10 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1667 | forever | 11 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1668 | forever | 12 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1669 | forever | 13 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1670 | forever | 14 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1671 | forever | 15 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1672 | forever | 16 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1673 | forever | 17 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1674 | forever | 18 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1675 | forever | 19 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1676 | forever | 20 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1677 | forever | 21 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1678 | forever | 22 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1679 | forever | 23 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1680 | forever | 24 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1681 | forever | 25 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1682 | forever | 26 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1683 | forever | 27 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1684 | forever | 28 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1685 | forever | 29 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1686 | forever | 30 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1687 | forever | 31 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1688 | forever | 32 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1689 | forever | 33 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1690 | forever | 34 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1691 | forever | 35 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1692 | forever | 36 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1693 | forever | 37 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1694 | forever | 38 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1695 | forever | 39 | wow-forever/items/armor-cloth-shoulder.md | WoW Forever items: Armor Cloth Shoulder | unchanged |
| 1696 | forever | 0 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | flagged |
| 1697 | forever | 1 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1698 | forever | 2 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1699 | forever | 3 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1700 | forever | 4 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1701 | forever | 5 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1702 | forever | 6 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1703 | forever | 7 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1704 | forever | 8 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1705 | forever | 9 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1706 | forever | 10 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1707 | forever | 11 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1708 | forever | 12 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1709 | forever | 13 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1710 | forever | 14 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1711 | forever | 15 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1712 | forever | 16 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1713 | forever | 17 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1714 | forever | 18 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1715 | forever | 19 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1716 | forever | 20 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1717 | forever | 21 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1718 | forever | 22 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1719 | forever | 23 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1720 | forever | 24 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1721 | forever | 25 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1722 | forever | 26 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1723 | forever | 27 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1724 | forever | 28 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1725 | forever | 29 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1726 | forever | 30 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1727 | forever | 31 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1728 | forever | 32 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1729 | forever | 33 | wow-forever/items/armor-cloth-waist.md | WoW Forever items: Armor Cloth Waist | unchanged |
| 1730 | forever | 0 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | flagged |
| 1731 | forever | 1 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1732 | forever | 2 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1733 | forever | 3 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1734 | forever | 4 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1735 | forever | 5 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1736 | forever | 6 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1737 | forever | 7 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1738 | forever | 8 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1739 | forever | 9 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1740 | forever | 10 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1741 | forever | 11 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1742 | forever | 12 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1743 | forever | 13 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1744 | forever | 14 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1745 | forever | 15 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1746 | forever | 16 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1747 | forever | 17 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1748 | forever | 18 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1749 | forever | 19 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1750 | forever | 20 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1751 | forever | 21 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1752 | forever | 22 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1753 | forever | 23 | wow-forever/items/armor-cloth-wrist.md | WoW Forever items: Armor Cloth Wrist | unchanged |
| 1754 | forever | 0 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | flagged |
| 1755 | forever | 1 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1756 | forever | 2 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1757 | forever | 3 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | flagged |
| 1758 | forever | 4 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1759 | forever | 5 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1760 | forever | 6 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1761 | forever | 7 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1762 | forever | 8 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1763 | forever | 9 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1764 | forever | 10 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1765 | forever | 11 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1766 | forever | 12 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1767 | forever | 13 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1768 | forever | 14 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1769 | forever | 15 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1770 | forever | 16 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1771 | forever | 17 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1772 | forever | 18 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1773 | forever | 19 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1774 | forever | 20 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1775 | forever | 21 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1776 | forever | 22 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1777 | forever | 23 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1778 | forever | 24 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1779 | forever | 25 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1780 | forever | 26 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1781 | forever | 27 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1782 | forever | 28 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1783 | forever | 29 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1784 | forever | 30 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1785 | forever | 31 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1786 | forever | 32 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1787 | forever | 33 | wow-forever/items/armor-leather-chest.md | WoW Forever items: Armor Leather Chest | unchanged |
| 1788 | forever | 0 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | flagged |
| 1789 | forever | 1 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1790 | forever | 2 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1791 | forever | 3 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1792 | forever | 4 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1793 | forever | 5 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1794 | forever | 6 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1795 | forever | 7 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1796 | forever | 8 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1797 | forever | 9 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1798 | forever | 10 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1799 | forever | 11 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1800 | forever | 12 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1801 | forever | 13 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1802 | forever | 14 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1803 | forever | 15 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1804 | forever | 16 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1805 | forever | 17 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1806 | forever | 18 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1807 | forever | 19 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1808 | forever | 20 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1809 | forever | 21 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1810 | forever | 22 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1811 | forever | 23 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1812 | forever | 24 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1813 | forever | 25 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | flagged |
| 1814 | forever | 26 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1815 | forever | 27 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1816 | forever | 28 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1817 | forever | 29 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1818 | forever | 30 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1819 | forever | 31 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1820 | forever | 32 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1821 | forever | 33 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | flagged |
| 1822 | forever | 34 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1823 | forever | 35 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1824 | forever | 36 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1825 | forever | 37 | wow-forever/items/armor-leather-feet.md | WoW Forever items: Armor Leather Feet | unchanged |
| 1826 | forever | 0 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | flagged |
| 1827 | forever | 1 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1828 | forever | 2 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1829 | forever | 3 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1830 | forever | 4 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1831 | forever | 5 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1832 | forever | 6 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1833 | forever | 7 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1834 | forever | 8 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1835 | forever | 9 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1836 | forever | 10 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1837 | forever | 11 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1838 | forever | 12 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1839 | forever | 13 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1840 | forever | 14 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1841 | forever | 15 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1842 | forever | 16 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1843 | forever | 17 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1844 | forever | 18 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1845 | forever | 19 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1846 | forever | 20 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1847 | forever | 21 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1848 | forever | 22 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1849 | forever | 23 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1850 | forever | 24 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1851 | forever | 25 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1852 | forever | 26 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1853 | forever | 27 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1854 | forever | 28 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1855 | forever | 29 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1856 | forever | 30 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1857 | forever | 31 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1858 | forever | 32 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1859 | forever | 33 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1860 | forever | 34 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1861 | forever | 35 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1862 | forever | 36 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1863 | forever | 37 | wow-forever/items/armor-leather-hands.md | WoW Forever items: Armor Leather Hands | unchanged |
| 1864 | forever | 0 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | flagged |
| 1865 | forever | 1 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1866 | forever | 2 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1867 | forever | 3 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1868 | forever | 4 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1869 | forever | 5 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1870 | forever | 6 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1871 | forever | 7 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1872 | forever | 8 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1873 | forever | 9 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1874 | forever | 10 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1875 | forever | 11 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1876 | forever | 12 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1877 | forever | 13 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1878 | forever | 14 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1879 | forever | 15 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1880 | forever | 16 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1881 | forever | 17 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1882 | forever | 18 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1883 | forever | 19 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1884 | forever | 20 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1885 | forever | 21 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1886 | forever | 22 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1887 | forever | 23 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1888 | forever | 24 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1889 | forever | 25 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1890 | forever | 26 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1891 | forever | 27 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1892 | forever | 28 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1893 | forever | 29 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1894 | forever | 30 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1895 | forever | 31 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1896 | forever | 32 | wow-forever/items/armor-leather-head.md | WoW Forever items: Armor Leather Head | unchanged |
| 1897 | forever | 0 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | flagged |
| 1898 | forever | 1 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1899 | forever | 2 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1900 | forever | 3 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1901 | forever | 4 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1902 | forever | 5 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1903 | forever | 6 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1904 | forever | 7 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1905 | forever | 8 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1906 | forever | 9 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1907 | forever | 10 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1908 | forever | 11 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1909 | forever | 12 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1910 | forever | 13 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1911 | forever | 14 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1912 | forever | 15 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1913 | forever | 16 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1914 | forever | 17 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1915 | forever | 18 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1916 | forever | 19 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1917 | forever | 20 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1918 | forever | 21 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1919 | forever | 22 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1920 | forever | 23 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1921 | forever | 24 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1922 | forever | 25 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1923 | forever | 26 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1924 | forever | 27 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1925 | forever | 28 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1926 | forever | 29 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1927 | forever | 30 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1928 | forever | 31 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1929 | forever | 32 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1930 | forever | 33 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1931 | forever | 34 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1932 | forever | 35 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1933 | forever | 36 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1934 | forever | 37 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1935 | forever | 38 | wow-forever/items/armor-leather-legs.md | WoW Forever items: Armor Leather Legs | unchanged |
| 1936 | forever | 0 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | flagged |
| 1937 | forever | 1 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1938 | forever | 2 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | flagged |
| 1939 | forever | 3 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | flagged |
| 1940 | forever | 4 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1941 | forever | 5 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1942 | forever | 6 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1943 | forever | 7 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1944 | forever | 8 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1945 | forever | 9 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1946 | forever | 10 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1947 | forever | 11 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1948 | forever | 12 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1949 | forever | 13 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1950 | forever | 14 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1951 | forever | 15 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1952 | forever | 16 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1953 | forever | 17 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1954 | forever | 18 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1955 | forever | 19 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1956 | forever | 20 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1957 | forever | 21 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1958 | forever | 22 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1959 | forever | 23 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1960 | forever | 24 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1961 | forever | 25 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1962 | forever | 26 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1963 | forever | 27 | wow-forever/items/armor-leather-shoulder.md | WoW Forever items: Armor Leather Shoulder | unchanged |
| 1964 | forever | 0 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | flagged |
| 1965 | forever | 1 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1966 | forever | 2 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1967 | forever | 3 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1968 | forever | 4 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1969 | forever | 5 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1970 | forever | 6 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1971 | forever | 7 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1972 | forever | 8 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1973 | forever | 9 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1974 | forever | 10 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1975 | forever | 11 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1976 | forever | 12 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1977 | forever | 13 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1978 | forever | 14 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1979 | forever | 15 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1980 | forever | 16 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1981 | forever | 17 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1982 | forever | 18 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1983 | forever | 19 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1984 | forever | 20 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1985 | forever | 21 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1986 | forever | 22 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1987 | forever | 23 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1988 | forever | 24 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1989 | forever | 25 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1990 | forever | 26 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1991 | forever | 27 | wow-forever/items/armor-leather-waist.md | WoW Forever items: Armor Leather Waist | unchanged |
| 1992 | forever | 0 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | flagged |
| 1993 | forever | 1 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 1994 | forever | 2 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 1995 | forever | 3 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 1996 | forever | 4 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 1997 | forever | 5 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 1998 | forever | 6 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 1999 | forever | 7 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 2000 | forever | 8 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 2001 | forever | 9 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 2002 | forever | 10 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 2003 | forever | 11 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 2004 | forever | 12 | wow-forever/items/armor-leather-wrist.md | WoW Forever items: Armor Leather Wrist | unchanged |
| 2005 | forever | 0 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | flagged |
| 2006 | forever | 1 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2007 | forever | 2 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2008 | forever | 3 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2009 | forever | 4 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2010 | forever | 5 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2011 | forever | 6 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2012 | forever | 7 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2013 | forever | 8 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2014 | forever | 9 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2015 | forever | 10 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2016 | forever | 11 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2017 | forever | 12 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2018 | forever | 13 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2019 | forever | 14 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2020 | forever | 15 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2021 | forever | 16 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2022 | forever | 17 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2023 | forever | 18 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2024 | forever | 19 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2025 | forever | 20 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2026 | forever | 21 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2027 | forever | 22 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2028 | forever | 23 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2029 | forever | 24 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2030 | forever | 25 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2031 | forever | 26 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2032 | forever | 27 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2033 | forever | 28 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2034 | forever | 29 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2035 | forever | 30 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2036 | forever | 31 | wow-forever/items/armor-mail-chest.md | WoW Forever items: Armor Mail Chest | unchanged |
| 2037 | forever | 0 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | flagged |
| 2038 | forever | 1 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2039 | forever | 2 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2040 | forever | 3 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2041 | forever | 4 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2042 | forever | 5 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2043 | forever | 6 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2044 | forever | 7 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2045 | forever | 8 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2046 | forever | 9 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2047 | forever | 10 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2048 | forever | 11 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2049 | forever | 12 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2050 | forever | 13 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2051 | forever | 14 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2052 | forever | 15 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2053 | forever | 16 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2054 | forever | 17 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2055 | forever | 18 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2056 | forever | 19 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2057 | forever | 20 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2058 | forever | 21 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2059 | forever | 22 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2060 | forever | 23 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2061 | forever | 24 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2062 | forever | 25 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2063 | forever | 26 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2064 | forever | 27 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2065 | forever | 28 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2066 | forever | 29 | wow-forever/items/armor-mail-feet.md | WoW Forever items: Armor Mail Feet | unchanged |
| 2067 | forever | 0 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | flagged |
| 2068 | forever | 1 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2069 | forever | 2 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2070 | forever | 3 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2071 | forever | 4 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2072 | forever | 5 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2073 | forever | 6 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2074 | forever | 7 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2075 | forever | 8 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2076 | forever | 9 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2077 | forever | 10 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | flagged |
| 2078 | forever | 11 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | flagged |
| 2079 | forever | 12 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | flagged |
| 2080 | forever | 13 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2081 | forever | 14 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2082 | forever | 15 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2083 | forever | 16 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2084 | forever | 17 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | flagged |
| 2085 | forever | 18 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2086 | forever | 19 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2087 | forever | 20 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2088 | forever | 21 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2089 | forever | 22 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2090 | forever | 23 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2091 | forever | 24 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2092 | forever | 25 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2093 | forever | 26 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2094 | forever | 27 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2095 | forever | 28 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2096 | forever | 29 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2097 | forever | 30 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2098 | forever | 31 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2099 | forever | 32 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2100 | forever | 33 | wow-forever/items/armor-mail-hands.md | WoW Forever items: Armor Mail Hands | unchanged |
| 2101 | forever | 0 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | flagged |
| 2102 | forever | 1 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2103 | forever | 2 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2104 | forever | 3 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2105 | forever | 4 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2106 | forever | 5 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2107 | forever | 6 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2108 | forever | 7 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2109 | forever | 8 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2110 | forever | 9 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2111 | forever | 10 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2112 | forever | 11 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2113 | forever | 12 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2114 | forever | 13 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2115 | forever | 14 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2116 | forever | 15 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2117 | forever | 16 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2118 | forever | 17 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2119 | forever | 18 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2120 | forever | 19 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2121 | forever | 20 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2122 | forever | 21 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2123 | forever | 22 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2124 | forever | 23 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2125 | forever | 24 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2126 | forever | 25 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2127 | forever | 26 | wow-forever/items/armor-mail-head.md | WoW Forever items: Armor Mail Head | unchanged |
| 2128 | forever | 0 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | flagged |
| 2129 | forever | 1 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2130 | forever | 2 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2131 | forever | 3 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2132 | forever | 4 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2133 | forever | 5 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2134 | forever | 6 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2135 | forever | 7 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2136 | forever | 8 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2137 | forever | 9 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2138 | forever | 10 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2139 | forever | 11 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2140 | forever | 12 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2141 | forever | 13 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2142 | forever | 14 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2143 | forever | 15 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2144 | forever | 16 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2145 | forever | 17 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2146 | forever | 18 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2147 | forever | 19 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2148 | forever | 20 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2149 | forever | 21 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2150 | forever | 22 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2151 | forever | 23 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2152 | forever | 24 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2153 | forever | 25 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2154 | forever | 26 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2155 | forever | 27 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2156 | forever | 28 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2157 | forever | 29 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2158 | forever | 30 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2159 | forever | 31 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2160 | forever | 32 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2161 | forever | 33 | wow-forever/items/armor-mail-legs.md | WoW Forever items: Armor Mail Legs | unchanged |
| 2162 | forever | 0 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | flagged |
| 2163 | forever | 1 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2164 | forever | 2 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2165 | forever | 3 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2166 | forever | 4 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2167 | forever | 5 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2168 | forever | 6 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2169 | forever | 7 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2170 | forever | 8 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2171 | forever | 9 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2172 | forever | 10 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2173 | forever | 11 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2174 | forever | 12 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2175 | forever | 13 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2176 | forever | 14 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2177 | forever | 15 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2178 | forever | 16 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2179 | forever | 17 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2180 | forever | 18 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2181 | forever | 19 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2182 | forever | 20 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2183 | forever | 21 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2184 | forever | 22 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2185 | forever | 23 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2186 | forever | 24 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2187 | forever | 25 | wow-forever/items/armor-mail-shoulder.md | WoW Forever items: Armor Mail Shoulder | unchanged |
| 2188 | forever | 0 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | flagged |
| 2189 | forever | 1 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2190 | forever | 2 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2191 | forever | 3 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2192 | forever | 4 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2193 | forever | 5 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2194 | forever | 6 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2195 | forever | 7 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2196 | forever | 8 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2197 | forever | 9 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2198 | forever | 10 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2199 | forever | 11 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2200 | forever | 12 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2201 | forever | 13 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2202 | forever | 14 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2203 | forever | 15 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2204 | forever | 16 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2205 | forever | 17 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2206 | forever | 18 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2207 | forever | 19 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2208 | forever | 20 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2209 | forever | 21 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2210 | forever | 22 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2211 | forever | 23 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2212 | forever | 24 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | flagged |
| 2213 | forever | 25 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2214 | forever | 26 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2215 | forever | 27 | wow-forever/items/armor-mail-waist.md | WoW Forever items: Armor Mail Waist | unchanged |
| 2216 | forever | 0 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2217 | forever | 1 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2218 | forever | 2 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2219 | forever | 3 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2220 | forever | 4 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2221 | forever | 5 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2222 | forever | 6 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2223 | forever | 7 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2224 | forever | 8 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2225 | forever | 9 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2226 | forever | 10 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2227 | forever | 11 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2228 | forever | 12 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2229 | forever | 13 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2230 | forever | 14 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2231 | forever | 15 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2232 | forever | 16 | wow-forever/items/armor-mail-wrist.md | WoW Forever items: Armor Mail Wrist | unchanged |
| 2233 | forever | 0 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | flagged |
| 2234 | forever | 1 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2235 | forever | 2 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2236 | forever | 3 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2237 | forever | 4 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2238 | forever | 5 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2239 | forever | 6 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2240 | forever | 7 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2241 | forever | 8 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2242 | forever | 9 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2243 | forever | 10 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2244 | forever | 11 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2245 | forever | 12 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2246 | forever | 13 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2247 | forever | 14 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2248 | forever | 15 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2249 | forever | 16 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2250 | forever | 17 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2251 | forever | 18 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2252 | forever | 19 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2253 | forever | 20 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2254 | forever | 21 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2255 | forever | 22 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2256 | forever | 23 | wow-forever/items/armor-plate-chest.md | WoW Forever items: Armor Plate Chest | unchanged |
| 2257 | forever | 0 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | flagged |
| 2258 | forever | 1 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2259 | forever | 2 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2260 | forever | 3 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2261 | forever | 4 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2262 | forever | 5 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2263 | forever | 6 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2264 | forever | 7 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2265 | forever | 8 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2266 | forever | 9 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2267 | forever | 10 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2268 | forever | 11 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2269 | forever | 12 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2270 | forever | 13 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2271 | forever | 14 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2272 | forever | 15 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2273 | forever | 16 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2274 | forever | 17 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2275 | forever | 18 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2276 | forever | 19 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2277 | forever | 20 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2278 | forever | 21 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2279 | forever | 22 | wow-forever/items/armor-plate-feet.md | WoW Forever items: Armor Plate Feet | unchanged |
| 2280 | forever | 0 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2281 | forever | 1 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2282 | forever | 2 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2283 | forever | 3 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2284 | forever | 4 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2285 | forever | 5 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2286 | forever | 6 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2287 | forever | 7 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2288 | forever | 8 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2289 | forever | 9 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2290 | forever | 10 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2291 | forever | 11 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2292 | forever | 12 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2293 | forever | 13 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2294 | forever | 14 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2295 | forever | 15 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2296 | forever | 16 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2297 | forever | 17 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2298 | forever | 18 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2299 | forever | 19 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2300 | forever | 20 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2301 | forever | 21 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2302 | forever | 22 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2303 | forever | 23 | wow-forever/items/armor-plate-hands.md | WoW Forever items: Armor Plate Hands | unchanged |
| 2304 | forever | 0 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2305 | forever | 1 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2306 | forever | 2 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2307 | forever | 3 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2308 | forever | 4 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2309 | forever | 5 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2310 | forever | 6 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2311 | forever | 7 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2312 | forever | 8 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2313 | forever | 9 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2314 | forever | 10 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2315 | forever | 11 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2316 | forever | 12 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2317 | forever | 13 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2318 | forever | 14 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2319 | forever | 15 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2320 | forever | 16 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2321 | forever | 17 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2322 | forever | 18 | wow-forever/items/armor-plate-head.md | WoW Forever items: Armor Plate Head | unchanged |
| 2323 | forever | 0 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | flagged |
| 2324 | forever | 1 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2325 | forever | 2 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2326 | forever | 3 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2327 | forever | 4 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2328 | forever | 5 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2329 | forever | 6 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2330 | forever | 7 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2331 | forever | 8 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2332 | forever | 9 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2333 | forever | 10 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2334 | forever | 11 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2335 | forever | 12 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2336 | forever | 13 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2337 | forever | 14 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2338 | forever | 15 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2339 | forever | 16 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2340 | forever | 17 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2341 | forever | 18 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2342 | forever | 19 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2343 | forever | 20 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2344 | forever | 21 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2345 | forever | 22 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2346 | forever | 23 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2347 | forever | 24 | wow-forever/items/armor-plate-legs.md | WoW Forever items: Armor Plate Legs | unchanged |
| 2348 | forever | 0 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2349 | forever | 1 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2350 | forever | 2 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2351 | forever | 3 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2352 | forever | 4 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2353 | forever | 5 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2354 | forever | 6 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2355 | forever | 7 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2356 | forever | 8 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2357 | forever | 9 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2358 | forever | 10 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2359 | forever | 11 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2360 | forever | 12 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2361 | forever | 13 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2362 | forever | 14 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2363 | forever | 15 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2364 | forever | 16 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2365 | forever | 17 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2366 | forever | 18 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2367 | forever | 19 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2368 | forever | 20 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2369 | forever | 21 | wow-forever/items/armor-plate-shoulder.md | WoW Forever items: Armor Plate Shoulder | unchanged |
| 2370 | forever | 0 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2371 | forever | 1 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2372 | forever | 2 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2373 | forever | 3 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2374 | forever | 4 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2375 | forever | 5 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2376 | forever | 6 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2377 | forever | 7 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2378 | forever | 8 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2379 | forever | 9 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2380 | forever | 10 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2381 | forever | 11 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2382 | forever | 12 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2383 | forever | 13 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2384 | forever | 14 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2385 | forever | 15 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2386 | forever | 16 | wow-forever/items/armor-plate-waist.md | WoW Forever items: Armor Plate Waist | unchanged |
| 2387 | forever | 0 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2388 | forever | 1 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2389 | forever | 2 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2390 | forever | 3 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2391 | forever | 4 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2392 | forever | 5 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2393 | forever | 6 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2394 | forever | 7 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2395 | forever | 8 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2396 | forever | 9 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2397 | forever | 10 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2398 | forever | 11 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2399 | forever | 12 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2400 | forever | 13 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2401 | forever | 14 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2402 | forever | 15 | wow-forever/items/armor-plate-wrist.md | WoW Forever items: Armor Plate Wrist | unchanged |
| 2403 | forever | 0 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2404 | forever | 1 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2405 | forever | 2 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2406 | forever | 3 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2407 | forever | 4 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2408 | forever | 5 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2409 | forever | 6 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2410 | forever | 7 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2411 | forever | 8 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2412 | forever | 9 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2413 | forever | 10 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2414 | forever | 11 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2415 | forever | 12 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2416 | forever | 13 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2417 | forever | 14 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2418 | forever | 15 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2419 | forever | 16 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2420 | forever | 17 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2421 | forever | 18 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2422 | forever | 19 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2423 | forever | 20 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2424 | forever | 21 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2425 | forever | 22 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2426 | forever | 23 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2427 | forever | 24 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2428 | forever | 25 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2429 | forever | 26 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2430 | forever | 27 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2431 | forever | 28 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2432 | forever | 29 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2433 | forever | 30 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2434 | forever | 31 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | flagged |
| 2435 | forever | 32 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2436 | forever | 33 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2437 | forever | 34 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2438 | forever | 35 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2439 | forever | 36 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2440 | forever | 37 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2441 | forever | 38 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2442 | forever | 39 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2443 | forever | 40 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2444 | forever | 41 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2445 | forever | 42 | wow-forever/items/back-cloaks.md | WoW Forever items: Back Cloaks | unchanged |
| 2446 | forever | 0 | wow-forever/items/neck.md | WoW Forever items: Neck | flagged |
| 2447 | forever | 1 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2448 | forever | 2 | wow-forever/items/neck.md | WoW Forever items: Neck | flagged |
| 2449 | forever | 3 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2450 | forever | 4 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2451 | forever | 5 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2452 | forever | 6 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2453 | forever | 7 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2454 | forever | 8 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2455 | forever | 9 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2456 | forever | 10 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2457 | forever | 11 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2458 | forever | 12 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2459 | forever | 13 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2460 | forever | 14 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2461 | forever | 15 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2462 | forever | 16 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2463 | forever | 17 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2464 | forever | 18 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2465 | forever | 19 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2466 | forever | 20 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2467 | forever | 21 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2468 | forever | 22 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2469 | forever | 23 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2470 | forever | 24 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2471 | forever | 25 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2472 | forever | 26 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2473 | forever | 27 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2474 | forever | 28 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2475 | forever | 29 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2476 | forever | 30 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2477 | forever | 31 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2478 | forever | 32 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2479 | forever | 33 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2480 | forever | 34 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2481 | forever | 35 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2482 | forever | 36 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2483 | forever | 37 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2484 | forever | 38 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2485 | forever | 39 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2486 | forever | 40 | wow-forever/items/neck.md | WoW Forever items: Neck | unchanged |
| 2487 | forever | 0 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | flagged |
| 2488 | forever | 1 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2489 | forever | 2 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2490 | forever | 3 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2491 | forever | 4 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2492 | forever | 5 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2493 | forever | 6 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2494 | forever | 7 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2495 | forever | 8 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2496 | forever | 9 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2497 | forever | 10 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2498 | forever | 11 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2499 | forever | 12 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2500 | forever | 13 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2501 | forever | 14 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2502 | forever | 15 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2503 | forever | 16 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2504 | forever | 17 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2505 | forever | 18 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2506 | forever | 19 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | flagged |
| 2507 | forever | 20 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2508 | forever | 21 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2509 | forever | 22 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2510 | forever | 23 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2511 | forever | 24 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2512 | forever | 25 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2513 | forever | 26 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2514 | forever | 27 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2515 | forever | 28 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2516 | forever | 29 | wow-forever/items/off-hand-held-items.md | WoW Forever items: Off Hand Held Items | unchanged |
| 2517 | forever | 0 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | flagged |
| 2518 | forever | 1 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2519 | forever | 2 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2520 | forever | 3 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2521 | forever | 4 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2522 | forever | 5 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2523 | forever | 6 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2524 | forever | 7 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2525 | forever | 8 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2526 | forever | 9 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2527 | forever | 10 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2528 | forever | 11 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2529 | forever | 12 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2530 | forever | 13 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2531 | forever | 14 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | flagged |
| 2532 | forever | 15 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2533 | forever | 16 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2534 | forever | 17 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2535 | forever | 18 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2536 | forever | 19 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2537 | forever | 20 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2538 | forever | 21 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2539 | forever | 22 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2540 | forever | 23 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2541 | forever | 24 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | flagged |
| 2542 | forever | 25 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2543 | forever | 26 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2544 | forever | 27 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2545 | forever | 28 | wow-forever/items/off-hand-shields.md | WoW Forever items: Off Hand Shields | unchanged |
| 2546 | forever | 0 | wow-forever/items/relics.md | WoW Forever items: Relics | flagged |
| 2547 | forever | 1 | wow-forever/items/relics.md | WoW Forever items: Relics | unchanged |
| 2548 | forever | 0 | wow-forever/items/rings.md | WoW Forever items: Rings | flagged |
| 2549 | forever | 1 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2550 | forever | 2 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2551 | forever | 3 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2552 | forever | 4 | wow-forever/items/rings.md | WoW Forever items: Rings | flagged |
| 2553 | forever | 5 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2554 | forever | 6 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2555 | forever | 7 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2556 | forever | 8 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2557 | forever | 9 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2558 | forever | 10 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2559 | forever | 11 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2560 | forever | 12 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2561 | forever | 13 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2562 | forever | 14 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2563 | forever | 15 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2564 | forever | 16 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2565 | forever | 17 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2566 | forever | 18 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2567 | forever | 19 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2568 | forever | 20 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2569 | forever | 21 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2570 | forever | 22 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2571 | forever | 23 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2572 | forever | 24 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2573 | forever | 25 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2574 | forever | 26 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2575 | forever | 27 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2576 | forever | 28 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2577 | forever | 29 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2578 | forever | 30 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2579 | forever | 31 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2580 | forever | 32 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2581 | forever | 33 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2582 | forever | 34 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2583 | forever | 35 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2584 | forever | 36 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2585 | forever | 37 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2586 | forever | 38 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2587 | forever | 39 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2588 | forever | 40 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2589 | forever | 41 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2590 | forever | 42 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2591 | forever | 43 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2592 | forever | 44 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2593 | forever | 45 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2594 | forever | 46 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2595 | forever | 47 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2596 | forever | 48 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2597 | forever | 49 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2598 | forever | 50 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2599 | forever | 51 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2600 | forever | 52 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2601 | forever | 53 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2602 | forever | 54 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2603 | forever | 55 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2604 | forever | 56 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2605 | forever | 57 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2606 | forever | 58 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2607 | forever | 59 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2608 | forever | 60 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2609 | forever | 61 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2610 | forever | 62 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2611 | forever | 63 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2612 | forever | 64 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2613 | forever | 65 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2614 | forever | 66 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2615 | forever | 67 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2616 | forever | 68 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2617 | forever | 69 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2618 | forever | 70 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2619 | forever | 71 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2620 | forever | 72 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2621 | forever | 73 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2622 | forever | 74 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2623 | forever | 75 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2624 | forever | 76 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2625 | forever | 77 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2626 | forever | 78 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2627 | forever | 79 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2628 | forever | 80 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2629 | forever | 81 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2630 | forever | 82 | wow-forever/items/rings.md | WoW Forever items: Rings | unchanged |
| 2631 | forever | 0 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | flagged |
| 2632 | forever | 1 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | flagged |
| 2633 | forever | 2 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2634 | forever | 3 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2635 | forever | 4 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2636 | forever | 5 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2637 | forever | 6 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2638 | forever | 7 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2639 | forever | 8 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2640 | forever | 9 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2641 | forever | 10 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2642 | forever | 11 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2643 | forever | 12 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | flagged |
| 2644 | forever | 13 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2645 | forever | 14 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2646 | forever | 15 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2647 | forever | 16 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2648 | forever | 17 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2649 | forever | 18 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | flagged |
| 2650 | forever | 19 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | flagged |
| 2651 | forever | 20 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2652 | forever | 21 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2653 | forever | 22 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2654 | forever | 23 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2655 | forever | 24 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2656 | forever | 25 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2657 | forever | 26 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2658 | forever | 27 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2659 | forever | 28 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2660 | forever | 29 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2661 | forever | 30 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2662 | forever | 31 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2663 | forever | 32 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2664 | forever | 33 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2665 | forever | 34 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2666 | forever | 35 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2667 | forever | 36 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2668 | forever | 37 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2669 | forever | 38 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2670 | forever | 39 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2671 | forever | 40 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2672 | forever | 41 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2673 | forever | 42 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2674 | forever | 43 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2675 | forever | 44 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2676 | forever | 45 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2677 | forever | 46 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2678 | forever | 47 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2679 | forever | 48 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2680 | forever | 49 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2681 | forever | 50 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2682 | forever | 51 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2683 | forever | 52 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2684 | forever | 53 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2685 | forever | 54 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2686 | forever | 55 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2687 | forever | 56 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2688 | forever | 57 | wow-forever/items/trinkets.md | WoW Forever items: Trinkets | unchanged |
| 2689 | forever | 0 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | flagged |
| 2690 | forever | 1 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2691 | forever | 2 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2692 | forever | 3 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2693 | forever | 4 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2694 | forever | 5 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2695 | forever | 6 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | flagged |
| 2696 | forever | 7 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2697 | forever | 8 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2698 | forever | 9 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2699 | forever | 10 | wow-forever/items/weapons-bow.md | WoW Forever items: Weapons Bow | unchanged |
| 2700 | forever | 0 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | unchanged |
| 2701 | forever | 1 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | unchanged |
| 2702 | forever | 2 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | unchanged |
| 2703 | forever | 3 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | unchanged |
| 2704 | forever | 4 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | flagged |
| 2705 | forever | 5 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | unchanged |
| 2706 | forever | 6 | wow-forever/items/weapons-crossbow.md | WoW Forever items: Weapons Crossbow | unchanged |
| 2707 | forever | 0 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | flagged |
| 2708 | forever | 1 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2709 | forever | 2 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2710 | forever | 3 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | flagged |
| 2711 | forever | 4 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2712 | forever | 5 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2713 | forever | 6 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2714 | forever | 7 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2715 | forever | 8 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2716 | forever | 9 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2717 | forever | 10 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2718 | forever | 11 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2719 | forever | 12 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2720 | forever | 13 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2721 | forever | 14 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2722 | forever | 15 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2723 | forever | 16 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | flagged |
| 2724 | forever | 17 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | flagged |
| 2725 | forever | 18 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2726 | forever | 19 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2727 | forever | 20 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2728 | forever | 21 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2729 | forever | 22 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2730 | forever | 23 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2731 | forever | 24 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2732 | forever | 25 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2733 | forever | 26 | wow-forever/items/weapons-dagger.md | WoW Forever items: Weapons Dagger | unchanged |
| 2734 | forever | 0 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2735 | forever | 1 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2736 | forever | 2 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2737 | forever | 3 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2738 | forever | 4 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2739 | forever | 5 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2740 | forever | 6 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2741 | forever | 7 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2742 | forever | 8 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2743 | forever | 9 | wow-forever/items/weapons-fist-weapon.md | WoW Forever items: Weapons Fist Weapon | unchanged |
| 2744 | forever | 0 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2745 | forever | 1 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2746 | forever | 2 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2747 | forever | 3 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2748 | forever | 4 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2749 | forever | 5 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2750 | forever | 6 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2751 | forever | 7 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2752 | forever | 8 | wow-forever/items/weapons-gun.md | WoW Forever items: Weapons Gun | unchanged |
| 2753 | forever | 0 | wow-forever/items/weapons-miscellaneous.md | WoW Forever items: Weapons Miscellaneous | unchanged |
| 2754 | forever | 0 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | flagged |
| 2755 | forever | 1 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2756 | forever | 2 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2757 | forever | 3 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2758 | forever | 4 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2759 | forever | 5 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2760 | forever | 6 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2761 | forever | 7 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2762 | forever | 8 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2763 | forever | 9 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2764 | forever | 10 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2765 | forever | 11 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2766 | forever | 12 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2767 | forever | 13 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2768 | forever | 14 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2769 | forever | 15 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2770 | forever | 16 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2771 | forever | 17 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2772 | forever | 18 | wow-forever/items/weapons-one-handed-axe.md | WoW Forever items: Weapons One Handed Axe | unchanged |
| 2773 | forever | 0 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | flagged |
| 2774 | forever | 1 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2775 | forever | 2 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2776 | forever | 3 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | flagged |
| 2777 | forever | 4 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2778 | forever | 5 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2779 | forever | 6 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2780 | forever | 7 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2781 | forever | 8 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2782 | forever | 9 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2783 | forever | 10 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2784 | forever | 11 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2785 | forever | 12 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2786 | forever | 13 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2787 | forever | 14 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2788 | forever | 15 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2789 | forever | 16 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2790 | forever | 17 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2791 | forever | 18 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2792 | forever | 19 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2793 | forever | 20 | wow-forever/items/weapons-one-handed-mace.md | WoW Forever items: Weapons One Handed Mace | unchanged |
| 2794 | forever | 0 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | flagged |
| 2795 | forever | 1 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2796 | forever | 2 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | flagged |
| 2797 | forever | 3 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2798 | forever | 4 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | flagged |
| 2799 | forever | 5 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2800 | forever | 6 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2801 | forever | 7 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2802 | forever | 8 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2803 | forever | 9 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2804 | forever | 10 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2805 | forever | 11 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2806 | forever | 12 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2807 | forever | 13 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2808 | forever | 14 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2809 | forever | 15 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2810 | forever | 16 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2811 | forever | 17 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2812 | forever | 18 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2813 | forever | 19 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2814 | forever | 20 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2815 | forever | 21 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2816 | forever | 22 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2817 | forever | 23 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2818 | forever | 24 | wow-forever/items/weapons-one-handed-sword.md | WoW Forever items: Weapons One Handed Sword | unchanged |
| 2819 | forever | 0 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2820 | forever | 1 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2821 | forever | 2 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2822 | forever | 3 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2823 | forever | 4 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2824 | forever | 5 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | flagged |
| 2825 | forever | 6 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2826 | forever | 7 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2827 | forever | 8 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2828 | forever | 9 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2829 | forever | 10 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2830 | forever | 11 | wow-forever/items/weapons-polearm.md | WoW Forever items: Weapons Polearm | unchanged |
| 2831 | forever | 0 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | flagged |
| 2832 | forever | 1 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2833 | forever | 2 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2834 | forever | 3 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2835 | forever | 4 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2836 | forever | 5 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2837 | forever | 6 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2838 | forever | 7 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2839 | forever | 8 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2840 | forever | 9 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2841 | forever | 10 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | flagged |
| 2842 | forever | 11 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2843 | forever | 12 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2844 | forever | 13 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2845 | forever | 14 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2846 | forever | 15 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2847 | forever | 16 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2848 | forever | 17 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | flagged |
| 2849 | forever | 18 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2850 | forever | 19 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2851 | forever | 20 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2852 | forever | 21 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2853 | forever | 22 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2854 | forever | 23 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2855 | forever | 24 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2856 | forever | 25 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2857 | forever | 26 | wow-forever/items/weapons-staff.md | WoW Forever items: Weapons Staff | unchanged |
| 2858 | forever | 0 | wow-forever/items/weapons-thrown.md | WoW Forever items: Weapons Thrown | flagged |
| 2859 | forever | 1 | wow-forever/items/weapons-thrown.md | WoW Forever items: Weapons Thrown | unchanged |
| 2860 | forever | 2 | wow-forever/items/weapons-thrown.md | WoW Forever items: Weapons Thrown | unchanged |
| 2861 | forever | 3 | wow-forever/items/weapons-thrown.md | WoW Forever items: Weapons Thrown | unchanged |
| 2862 | forever | 4 | wow-forever/items/weapons-thrown.md | WoW Forever items: Weapons Thrown | unchanged |
| 2863 | forever | 5 | wow-forever/items/weapons-thrown.md | WoW Forever items: Weapons Thrown | unchanged |
| 2864 | forever | 0 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | flagged |
| 2865 | forever | 1 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2866 | forever | 2 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2867 | forever | 3 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2868 | forever | 4 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2869 | forever | 5 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2870 | forever | 6 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2871 | forever | 7 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2872 | forever | 8 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2873 | forever | 9 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2874 | forever | 10 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2875 | forever | 11 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2876 | forever | 12 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2877 | forever | 13 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | flagged |
| 2878 | forever | 14 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2879 | forever | 15 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2880 | forever | 16 | wow-forever/items/weapons-two-handed-axe.md | WoW Forever items: Weapons Two Handed Axe | unchanged |
| 2881 | forever | 0 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | flagged |
| 2882 | forever | 1 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2883 | forever | 2 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2884 | forever | 3 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2885 | forever | 4 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2886 | forever | 5 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2887 | forever | 6 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2888 | forever | 7 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2889 | forever | 8 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2890 | forever | 9 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2891 | forever | 10 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2892 | forever | 11 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2893 | forever | 12 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2894 | forever | 13 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2895 | forever | 14 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2896 | forever | 15 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2897 | forever | 16 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2898 | forever | 17 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2899 | forever | 18 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2900 | forever | 19 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2901 | forever | 20 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2902 | forever | 21 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2903 | forever | 22 | wow-forever/items/weapons-two-handed-mace.md | WoW Forever items: Weapons Two Handed Mace | unchanged |
| 2904 | forever | 0 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | flagged |
| 2905 | forever | 1 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2906 | forever | 2 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2907 | forever | 3 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2908 | forever | 4 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2909 | forever | 5 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2910 | forever | 6 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2911 | forever | 7 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2912 | forever | 8 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2913 | forever | 9 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2914 | forever | 10 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2915 | forever | 11 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2916 | forever | 12 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2917 | forever | 13 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2918 | forever | 14 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2919 | forever | 15 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2920 | forever | 16 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2921 | forever | 17 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2922 | forever | 18 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2923 | forever | 19 | wow-forever/items/weapons-two-handed-sword.md | WoW Forever items: Weapons Two Handed Sword | unchanged |
| 2924 | forever | 0 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | flagged |
| 2925 | forever | 1 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2926 | forever | 2 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2927 | forever | 3 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | flagged |
| 2928 | forever | 4 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2929 | forever | 5 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2930 | forever | 6 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2931 | forever | 7 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2932 | forever | 8 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2933 | forever | 9 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2934 | forever | 10 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2935 | forever | 11 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2936 | forever | 12 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2937 | forever | 13 | wow-forever/items/weapons-wand.md | WoW Forever items: Weapons Wand | unchanged |
| 2938 | forever | 0 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid Leveling Weapons (WoW Forever) - Balance Druid, caster, levels 1-20 | unchanged |
| 2939 | forever | 1 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - verified weapon proficiency | flagged |
| 2940 | forever | 2 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - how Balance Druid weapon picks are chosen | flagged |
| 2941 | forever | 3 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid (caster): quick table by level | unchanged |
| 2942 | forever | 4 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 1-10 | unchanged |
| 2943 | forever | 5 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 1-10 | unchanged |
| 2944 | forever | 6 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 1-10 | unchanged |
| 2945 | forever | 7 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 1-10 | unchanged |
| 2946 | forever | 8 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 1-10 | unchanged |
| 2947 | forever | 9 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 1-10 | unchanged |
| 2948 | forever | 10 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2949 | forever | 11 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2950 | forever | 12 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2951 | forever | 13 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2952 | forever | 14 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2953 | forever | 15 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2954 | forever | 16 | wow-forever/leveling-weapons/druid-balance-caster-1-20.md | Druid (WoW Forever) - Balance Druid, caster, levels 11-20 | unchanged |
| 2955 | forever | 0 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid Leveling Weapons (WoW Forever) - Balance Druid, caster, levels 21-40 | unchanged |
| 2956 | forever | 1 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - verified weapon proficiency | flagged |
| 2957 | forever | 2 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - how Balance Druid weapon picks are chosen | flagged |
| 2958 | forever | 3 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid (caster): quick table by level | unchanged |
| 2959 | forever | 4 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 21-30 | unchanged |
| 2960 | forever | 5 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 21-30 | unchanged |
| 2961 | forever | 6 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 21-30 | unchanged |
| 2962 | forever | 7 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 21-30 | unchanged |
| 2963 | forever | 8 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 21-30 | unchanged |
| 2964 | forever | 9 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 31-40 | unchanged |
| 2965 | forever | 10 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 31-40 | unchanged |
| 2966 | forever | 11 | wow-forever/leveling-weapons/druid-balance-caster-21-40.md | Druid (WoW Forever) - Balance Druid, caster, levels 31-40 | unchanged |
| 2967 | forever | 0 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid Leveling Weapons (WoW Forever) - Balance Druid, caster, levels 41-60 | unchanged |
| 2968 | forever | 1 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - verified weapon proficiency | flagged |
| 2969 | forever | 2 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - how Balance Druid weapon picks are chosen | flagged |
| 2970 | forever | 3 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid (caster): quick table by level | unchanged |
| 2971 | forever | 4 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid (caster): quick table by level | unchanged |
| 2972 | forever | 5 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid, caster, levels 41-50 | unchanged |
| 2973 | forever | 6 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid, caster, levels 41-50 | unchanged |
| 2974 | forever | 7 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid, caster, levels 41-50 | unchanged |
| 2975 | forever | 8 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid, caster, levels 51-60 | unchanged |
| 2976 | forever | 9 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid, caster, levels 51-60 | unchanged |
| 2977 | forever | 10 | wow-forever/leveling-weapons/druid-balance-caster-41-60.md | Druid (WoW Forever) - Balance Druid, caster, levels 51-60 | unchanged |
| 2978 | forever | 0 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid Leveling Weapons (WoW Forever) - Feral Druid (cat and bear), two-hander | unchanged |
| 2979 | forever | 1 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - verified weapon proficiency | flagged |
| 2980 | forever | 2 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - how Feral Druid (cat and bear) weapon picks are chosen | flagged |
| 2981 | forever | 3 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear) (two-hander): quick table by level | unchanged |
| 2982 | forever | 4 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 1-10 | unchanged |
| 2983 | forever | 5 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 1-10 | unchanged |
| 2984 | forever | 6 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 1-10 | unchanged |
| 2985 | forever | 7 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 11-20 | unchanged |
| 2986 | forever | 8 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 11-20 | unchanged |
| 2987 | forever | 9 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 11-20 | unchanged |
| 2988 | forever | 10 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 11-20 | unchanged |
| 2989 | forever | 11 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 21-30 | unchanged |
| 2990 | forever | 12 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 21-30 | unchanged |
| 2991 | forever | 13 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 21-30 | unchanged |
| 2992 | forever | 14 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 31-40 | unchanged |
| 2993 | forever | 15 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 31-40 | unchanged |
| 2994 | forever | 16 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 41-50 | unchanged |
| 2995 | forever | 17 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 41-50 | unchanged |
| 2996 | forever | 18 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 51-60 | unchanged |
| 2997 | forever | 19 | wow-forever/leveling-weapons/druid-feral-two-hand.md | Druid (WoW Forever) - Feral Druid (cat and bear), two-hander, levels 51-60 | unchanged |
| 2998 | forever | 0 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid Leveling Weapons (WoW Forever) - Restoration Druid, healer, levels 1-30 | unchanged |
| 2999 | forever | 1 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - verified weapon proficiency | flagged |
| 3000 | forever | 2 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - how Restoration Druid weapon picks are chosen | flagged |
| 3001 | forever | 3 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid (healer): quick table by level | unchanged |
| 3002 | forever | 4 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid (healer): quick table by level | unchanged |
| 3003 | forever | 5 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 1-10 | unchanged |
| 3004 | forever | 6 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 1-10 | unchanged |
| 3005 | forever | 7 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 1-10 | unchanged |
| 3006 | forever | 8 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 1-10 | unchanged |
| 3007 | forever | 9 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 1-10 | unchanged |
| 3008 | forever | 10 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 11-20 | unchanged |
| 3009 | forever | 11 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 11-20 | unchanged |
| 3010 | forever | 12 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 11-20 | unchanged |
| 3011 | forever | 13 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 11-20 | unchanged |
| 3012 | forever | 14 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 11-20 | unchanged |
| 3013 | forever | 15 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 11-20 | unchanged |
| 3014 | forever | 16 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 21-30 | unchanged |
| 3015 | forever | 17 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 21-30 | unchanged |
| 3016 | forever | 18 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 21-30 | unchanged |
| 3017 | forever | 19 | wow-forever/leveling-weapons/druid-restoration-healer-1-30.md | Druid (WoW Forever) - Restoration Druid, healer, levels 21-30 | unchanged |
| 3018 | forever | 0 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid Leveling Weapons (WoW Forever) - Restoration Druid, healer, levels 31-60 | unchanged |
| 3019 | forever | 1 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - verified weapon proficiency | flagged |
| 3020 | forever | 2 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - how Restoration Druid weapon picks are chosen | flagged |
| 3021 | forever | 3 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid (healer): quick table by level | unchanged |
| 3022 | forever | 4 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid (healer): quick table by level | unchanged |
| 3023 | forever | 5 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 31-40 | unchanged |
| 3024 | forever | 6 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 31-40 | unchanged |
| 3025 | forever | 7 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 31-40 | unchanged |
| 3026 | forever | 8 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 31-40 | unchanged |
| 3027 | forever | 9 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 41-50 | unchanged |
| 3028 | forever | 10 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 41-50 | unchanged |
| 3029 | forever | 11 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 41-50 | unchanged |
| 3030 | forever | 12 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 51-60 | unchanged |
| 3031 | forever | 13 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 51-60 | unchanged |
| 3032 | forever | 14 | wow-forever/leveling-weapons/druid-restoration-healer-31-60.md | Druid (WoW Forever) - Restoration Druid, healer, levels 51-60 | unchanged |
| 3033 | forever | 0 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter Leveling Weapons (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 1-30 | unchanged |
| 3034 | forever | 1 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - verified weapon proficiency | flagged |
| 3035 | forever | 2 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen | flagged |
| 3036 | forever | 3 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs) (dual wield melee (off hand from level 20)): quick table by level | unchanged |
| 3037 | forever | 4 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 1-10 | unchanged |
| 3038 | forever | 5 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 1-10 | unchanged |
| 3039 | forever | 6 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 1-10 | unchanged |
| 3040 | forever | 7 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 1-10 | unchanged |
| 3041 | forever | 8 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 11-20 | unchanged |
| 3042 | forever | 9 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 11-20 | unchanged |
| 3043 | forever | 10 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 11-20 | unchanged |
| 3044 | forever | 11 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 21-30 | unchanged |
| 3045 | forever | 12 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 21-30 | unchanged |
| 3046 | forever | 13 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 21-30 | unchanged |
| 3047 | forever | 14 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 21-30 | unchanged |
| 3048 | forever | 15 | wow-forever/leveling-weapons/hunter-melee-dual-wield-1-30.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 21-30 | unchanged |
| 3049 | forever | 0 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter Leveling Weapons (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-60 | unchanged |
| 3050 | forever | 1 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - verified weapon proficiency | flagged |
| 3051 | forever | 2 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen | flagged |
| 3052 | forever | 3 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs) (dual wield melee (off hand from level 20)): quick table by level | unchanged |
| 3053 | forever | 4 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3054 | forever | 5 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3055 | forever | 6 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3056 | forever | 7 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3057 | forever | 8 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3058 | forever | 9 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3059 | forever | 10 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 31-40 | unchanged |
| 3060 | forever | 11 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 41-50 | unchanged |
| 3061 | forever | 12 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 41-50 | unchanged |
| 3062 | forever | 13 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 41-50 | unchanged |
| 3063 | forever | 14 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 41-50 | unchanged |
| 3064 | forever | 15 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 51-60 | unchanged |
| 3065 | forever | 16 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 51-60 | unchanged |
| 3066 | forever | 17 | wow-forever/leveling-weapons/hunter-melee-dual-wield-31-60.md | Hunter (WoW Forever) - Hunter (all specs), dual wield melee (off hand from level 20), levels 51-60 | unchanged |
| 3067 | forever | 0 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter Leveling Weapons (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 1-30 | unchanged |
| 3068 | forever | 1 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - verified weapon proficiency | flagged |
| 3069 | forever | 2 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen | flagged |
| 3070 | forever | 3 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs) (two-hand melee weapon): quick table by level | unchanged |
| 3071 | forever | 4 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 1-10 | unchanged |
| 3072 | forever | 5 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 1-10 | unchanged |
| 3073 | forever | 6 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 1-10 | unchanged |
| 3074 | forever | 7 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 11-20 | unchanged |
| 3075 | forever | 8 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 11-20 | unchanged |
| 3076 | forever | 9 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 11-20 | unchanged |
| 3077 | forever | 10 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 21-30 | unchanged |
| 3078 | forever | 11 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 21-30 | unchanged |
| 3079 | forever | 12 | wow-forever/leveling-weapons/hunter-melee-two-hand-1-30.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 21-30 | unchanged |
| 3080 | forever | 0 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter Leveling Weapons (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 31-60 | unchanged |
| 3081 | forever | 1 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - verified weapon proficiency | flagged |
| 3082 | forever | 2 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen | flagged |
| 3083 | forever | 3 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs) (two-hand melee weapon): quick table by level | unchanged |
| 3084 | forever | 4 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 31-40 | unchanged |
| 3085 | forever | 5 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 31-40 | unchanged |
| 3086 | forever | 6 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 31-40 | unchanged |
| 3087 | forever | 7 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 41-50 | unchanged |
| 3088 | forever | 8 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 41-50 | unchanged |
| 3089 | forever | 9 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 51-60 | unchanged |
| 3090 | forever | 10 | wow-forever/leveling-weapons/hunter-melee-two-hand-31-60.md | Hunter (WoW Forever) - Hunter (all specs), two-hand melee weapon, levels 51-60 | unchanged |
| 3091 | forever | 0 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter Leveling Weapons (WoW Forever) - Hunter (all specs), ranged weapon | unchanged |
| 3092 | forever | 1 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - verified weapon proficiency | flagged |
| 3093 | forever | 2 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - how Hunter (all specs) weapon picks are chosen | unchanged |
| 3094 | forever | 3 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs) (ranged weapon): quick table by level | unchanged |
| 3095 | forever | 4 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs) (ranged weapon): quick table by level | unchanged |
| 3096 | forever | 5 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 1-10 | unchanged |
| 3097 | forever | 6 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 1-10 | unchanged |
| 3098 | forever | 7 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 11-20 | unchanged |
| 3099 | forever | 8 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 11-20 | unchanged |
| 3100 | forever | 9 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 21-30 | unchanged |
| 3101 | forever | 10 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 21-30 | unchanged |
| 3102 | forever | 11 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 31-40 | unchanged |
| 3103 | forever | 12 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 31-40 | unchanged |
| 3104 | forever | 13 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 41-50 | unchanged |
| 3105 | forever | 14 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 41-50 | unchanged |
| 3106 | forever | 15 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 51-60 | unchanged |
| 3107 | forever | 16 | wow-forever/leveling-weapons/hunter-ranged-weapon.md | Hunter (WoW Forever) - Hunter (all specs), ranged weapon, levels 51-60 | unchanged |
| 3108 | forever | 0 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage Leveling Weapons (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-20 | unchanged |
| 3109 | forever | 1 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - verified weapon proficiency | flagged |
| 3110 | forever | 2 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - how Arcane, Fire and Frost Mage weapon picks are chosen | flagged |
| 3111 | forever | 3 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level | flagged |
| 3112 | forever | 4 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level | flagged |
| 3113 | forever | 5 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-10 | unchanged |
| 3114 | forever | 6 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-10 | unchanged |
| 3115 | forever | 7 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-10 | unchanged |
| 3116 | forever | 8 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-10 | unchanged |
| 3117 | forever | 9 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-10 | unchanged |
| 3118 | forever | 10 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 1-10 | unchanged |
| 3119 | forever | 11 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3120 | forever | 12 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3121 | forever | 13 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3122 | forever | 14 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3123 | forever | 15 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3124 | forever | 16 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3125 | forever | 17 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3126 | forever | 18 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-1-20.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 11-20 | unchanged |
| 3127 | forever | 0 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage Leveling Weapons (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-40 | unchanged |
| 3128 | forever | 1 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - verified weapon proficiency | flagged |
| 3129 | forever | 2 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - how Arcane, Fire and Frost Mage weapon picks are chosen | flagged |
| 3130 | forever | 3 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level | flagged |
| 3131 | forever | 4 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level | flagged |
| 3132 | forever | 5 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-30 | unchanged |
| 3133 | forever | 6 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-30 | unchanged |
| 3134 | forever | 7 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-30 | unchanged |
| 3135 | forever | 8 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-30 | unchanged |
| 3136 | forever | 9 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-30 | unchanged |
| 3137 | forever | 10 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 21-30 | unchanged |
| 3138 | forever | 11 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 31-40 | unchanged |
| 3139 | forever | 12 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 31-40 | unchanged |
| 3140 | forever | 13 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 31-40 | unchanged |
| 3141 | forever | 14 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-21-40.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 31-40 | unchanged |
| 3142 | forever | 0 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage Leveling Weapons (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 41-60 | unchanged |
| 3143 | forever | 1 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - verified weapon proficiency | flagged |
| 3144 | forever | 2 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - how Arcane, Fire and Frost Mage weapon picks are chosen | flagged |
| 3145 | forever | 3 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level | flagged |
| 3146 | forever | 4 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage (caster): quick table by level | flagged |
| 3147 | forever | 5 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 41-50 | unchanged |
| 3148 | forever | 6 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 41-50 | unchanged |
| 3149 | forever | 7 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 41-50 | unchanged |
| 3150 | forever | 8 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 41-50 | unchanged |
| 3151 | forever | 9 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 51-60 | unchanged |
| 3152 | forever | 10 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 51-60 | unchanged |
| 3153 | forever | 11 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 51-60 | unchanged |
| 3154 | forever | 12 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 51-60 | unchanged |
| 3155 | forever | 13 | wow-forever/leveling-weapons/mage-arcane-fire-frost-caster-41-60.md | Mage (WoW Forever) - Arcane, Fire and Frost Mage, caster, levels 51-60 | unchanged |
| 3156 | forever | 0 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin Leveling Weapons (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 1-30 | unchanged |
| 3157 | forever | 1 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - verified weapon proficiency | flagged |
| 3158 | forever | 2 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - how Holy Paladin weapon picks are chosen | flagged |
| 3159 | forever | 3 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin (one-hand and shield (healing)): quick table by level | unchanged |
| 3160 | forever | 4 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 1-10 | unchanged |
| 3161 | forever | 5 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 1-10 | unchanged |
| 3162 | forever | 6 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 1-10 | unchanged |
| 3163 | forever | 7 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 1-10 | unchanged |
| 3164 | forever | 8 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 1-10 | unchanged |
| 3165 | forever | 9 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 11-20 | unchanged |
| 3166 | forever | 10 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 11-20 | unchanged |
| 3167 | forever | 11 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 11-20 | unchanged |
| 3168 | forever | 12 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 21-30 | unchanged |
| 3169 | forever | 13 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-1-30.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 21-30 | unchanged |
| 3170 | forever | 0 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin Leveling Weapons (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 31-60 | unchanged |
| 3171 | forever | 1 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - verified weapon proficiency | flagged |
| 3172 | forever | 2 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - how Holy Paladin weapon picks are chosen | flagged |
| 3173 | forever | 3 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin (one-hand and shield (healing)): quick table by level | unchanged |
| 3174 | forever | 4 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 31-40 | unchanged |
| 3175 | forever | 5 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 31-40 | unchanged |
| 3176 | forever | 6 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 41-50 | unchanged |
| 3177 | forever | 7 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 41-50 | unchanged |
| 3178 | forever | 8 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 41-50 | unchanged |
| 3179 | forever | 9 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 51-60 | unchanged |
| 3180 | forever | 10 | wow-forever/leveling-weapons/paladin-holy-one-hand-shield-31-60.md | Paladin (WoW Forever) - Holy Paladin, one-hand and shield (healing), levels 51-60 | unchanged |
| 3181 | forever | 0 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin Leveling Weapons (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-30 | unchanged |
| 3182 | forever | 1 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - verified weapon proficiency | flagged |
| 3183 | forever | 2 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - how Protection Paladin weapon picks are chosen | flagged |
| 3184 | forever | 3 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin (one-hand and shield): quick table by level | unchanged |
| 3185 | forever | 4 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-10 | unchanged |
| 3186 | forever | 5 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-10 | unchanged |
| 3187 | forever | 6 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-10 | unchanged |
| 3188 | forever | 7 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-10 | unchanged |
| 3189 | forever | 8 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-10 | unchanged |
| 3190 | forever | 9 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 1-10 | unchanged |
| 3191 | forever | 10 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 11-20 | unchanged |
| 3192 | forever | 11 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 11-20 | unchanged |
| 3193 | forever | 12 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 11-20 | unchanged |
| 3194 | forever | 13 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 11-20 | unchanged |
| 3195 | forever | 14 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 21-30 | unchanged |
| 3196 | forever | 15 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 21-30 | unchanged |
| 3197 | forever | 16 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 21-30 | unchanged |
| 3198 | forever | 17 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-1-30.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 21-30 | unchanged |
| 3199 | forever | 0 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin Leveling Weapons (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-60 | unchanged |
| 3200 | forever | 1 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - verified weapon proficiency | flagged |
| 3201 | forever | 2 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - how Protection Paladin weapon picks are chosen | flagged |
| 3202 | forever | 3 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin (one-hand and shield): quick table by level | unchanged |
| 3203 | forever | 4 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-40 | unchanged |
| 3204 | forever | 5 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-40 | unchanged |
| 3205 | forever | 6 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-40 | unchanged |
| 3206 | forever | 7 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-40 | unchanged |
| 3207 | forever | 8 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-40 | unchanged |
| 3208 | forever | 9 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 31-40 | unchanged |
| 3209 | forever | 10 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 41-50 | unchanged |
| 3210 | forever | 11 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 41-50 | unchanged |
| 3211 | forever | 12 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 41-50 | unchanged |
| 3212 | forever | 13 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 51-60 | unchanged |
| 3213 | forever | 14 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 51-60 | unchanged |
| 3214 | forever | 15 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 51-60 | unchanged |
| 3215 | forever | 16 | wow-forever/leveling-weapons/paladin-protection-one-hand-shield-31-60.md | Paladin (WoW Forever) - Protection Paladin, one-hand and shield, levels 51-60 | flagged |
| 3216 | forever | 0 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin Leveling Weapons (WoW Forever) - Retribution Paladin, two-hander, levels 1-30 | unchanged |
| 3217 | forever | 1 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - verified weapon proficiency | flagged |
| 3218 | forever | 2 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - how Retribution Paladin weapon picks are chosen | flagged |
| 3219 | forever | 3 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin (two-hander): quick table by level | unchanged |
| 3220 | forever | 4 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 1-10 | unchanged |
| 3221 | forever | 5 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 1-10 | unchanged |
| 3222 | forever | 6 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 1-10 | unchanged |
| 3223 | forever | 7 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 11-20 | unchanged |
| 3224 | forever | 8 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 11-20 | unchanged |
| 3225 | forever | 9 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 11-20 | unchanged |
| 3226 | forever | 10 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 21-30 | unchanged |
| 3227 | forever | 11 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 21-30 | unchanged |
| 3228 | forever | 12 | wow-forever/leveling-weapons/paladin-retribution-two-hand-1-30.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 21-30 | unchanged |
| 3229 | forever | 0 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin Leveling Weapons (WoW Forever) - Retribution Paladin, two-hander, levels 31-60 | unchanged |
| 3230 | forever | 1 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - verified weapon proficiency | flagged |
| 3231 | forever | 2 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - how Retribution Paladin weapon picks are chosen | flagged |
| 3232 | forever | 3 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin (two-hander): quick table by level | unchanged |
| 3233 | forever | 4 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 31-40 | unchanged |
| 3234 | forever | 5 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 31-40 | unchanged |
| 3235 | forever | 6 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 31-40 | unchanged |
| 3236 | forever | 7 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 41-50 | unchanged |
| 3237 | forever | 8 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 41-50 | unchanged |
| 3238 | forever | 9 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 51-60 | unchanged |
| 3239 | forever | 10 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Paladin (WoW Forever) - Retribution Paladin, two-hander, levels 51-60 | unchanged |
| 3240 | forever | 11 | wow-forever/leveling-weapons/paladin-retribution-two-hand-31-60.md | Retribution Paladin (WoW Forever) - level 39 weapon answer (question: best weapon for a level 39 Retribution Paladin in WoW Forever) | unchanged |
| 3241 | forever | 0 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest Leveling Weapons (WoW Forever) - Holy and Discipline Priest, healer, levels 1-20 | unchanged |
| 3242 | forever | 1 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - verified weapon proficiency | flagged |
| 3243 | forever | 2 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - how Holy and Discipline Priest weapon picks are chosen | flagged |
| 3244 | forever | 3 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest (healer): quick table by level | unchanged |
| 3245 | forever | 4 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest (healer): quick table by level | unchanged |
| 3246 | forever | 5 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3247 | forever | 6 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3248 | forever | 7 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3249 | forever | 8 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3250 | forever | 9 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3251 | forever | 10 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3252 | forever | 11 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 1-10 | unchanged |
| 3253 | forever | 12 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3254 | forever | 13 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3255 | forever | 14 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3256 | forever | 15 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3257 | forever | 16 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3258 | forever | 17 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3259 | forever | 18 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3260 | forever | 19 | wow-forever/leveling-weapons/priest-holy-discipline-healer-1-20.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 11-20 | unchanged |
| 3261 | forever | 0 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest Leveling Weapons (WoW Forever) - Holy and Discipline Priest, healer, levels 21-40 | unchanged |
| 3262 | forever | 1 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - verified weapon proficiency | flagged |
| 3263 | forever | 2 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - how Holy and Discipline Priest weapon picks are chosen | flagged |
| 3264 | forever | 3 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest (healer): quick table by level | unchanged |
| 3265 | forever | 4 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest (healer): quick table by level | unchanged |
| 3266 | forever | 5 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 21-30 | unchanged |
| 3267 | forever | 6 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 21-30 | unchanged |
| 3268 | forever | 7 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 21-30 | unchanged |
| 3269 | forever | 8 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 21-30 | unchanged |
| 3270 | forever | 9 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 21-30 | unchanged |
| 3271 | forever | 10 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 31-40 | unchanged |
| 3272 | forever | 11 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 31-40 | unchanged |
| 3273 | forever | 12 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 31-40 | unchanged |
| 3274 | forever | 13 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 31-40 | unchanged |
| 3275 | forever | 14 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 31-40 | unchanged |
| 3276 | forever | 15 | wow-forever/leveling-weapons/priest-holy-discipline-healer-21-40.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 31-40 | unchanged |
| 3277 | forever | 0 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest Leveling Weapons (WoW Forever) - Holy and Discipline Priest, healer, levels 41-60 | unchanged |
| 3278 | forever | 1 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - verified weapon proficiency | flagged |
| 3279 | forever | 2 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - how Holy and Discipline Priest weapon picks are chosen | flagged |
| 3280 | forever | 3 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest (healer): quick table by level | unchanged |
| 3281 | forever | 4 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest (healer): quick table by level | unchanged |
| 3282 | forever | 5 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 41-50 | unchanged |
| 3283 | forever | 6 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 41-50 | unchanged |
| 3284 | forever | 7 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 41-50 | unchanged |
| 3285 | forever | 8 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 51-60 | unchanged |
| 3286 | forever | 9 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 51-60 | unchanged |
| 3287 | forever | 10 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 51-60 | unchanged |
| 3288 | forever | 11 | wow-forever/leveling-weapons/priest-holy-discipline-healer-41-60.md | Priest (WoW Forever) - Holy and Discipline Priest, healer, levels 51-60 | unchanged |
| 3289 | forever | 0 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest Leveling Weapons (WoW Forever) - Shadow Priest, caster, levels 1-20 | unchanged |
| 3290 | forever | 1 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - verified weapon proficiency | flagged |
| 3291 | forever | 2 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - how Shadow Priest weapon picks are chosen | flagged |
| 3292 | forever | 3 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest (caster): quick table by level | unchanged |
| 3293 | forever | 4 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest (caster): quick table by level | unchanged |
| 3294 | forever | 5 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3295 | forever | 6 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3296 | forever | 7 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3297 | forever | 8 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3298 | forever | 9 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3299 | forever | 10 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3300 | forever | 11 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 1-10 | unchanged |
| 3301 | forever | 12 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3302 | forever | 13 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3303 | forever | 14 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3304 | forever | 15 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3305 | forever | 16 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3306 | forever | 17 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3307 | forever | 18 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3308 | forever | 19 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3309 | forever | 20 | wow-forever/leveling-weapons/priest-shadow-caster-1-20.md | Priest (WoW Forever) - Shadow Priest, caster, levels 11-20 | unchanged |
| 3310 | forever | 0 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest Leveling Weapons (WoW Forever) - Shadow Priest, caster, levels 21-40 | unchanged |
| 3311 | forever | 1 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - verified weapon proficiency | flagged |
| 3312 | forever | 2 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - how Shadow Priest weapon picks are chosen | flagged |
| 3313 | forever | 3 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest (caster): quick table by level | unchanged |
| 3314 | forever | 4 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest (caster): quick table by level | unchanged |
| 3315 | forever | 5 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 21-30 | unchanged |
| 3316 | forever | 6 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 21-30 | unchanged |
| 3317 | forever | 7 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 21-30 | unchanged |
| 3318 | forever | 8 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 21-30 | unchanged |
| 3319 | forever | 9 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 21-30 | unchanged |
| 3320 | forever | 10 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 21-30 | unchanged |
| 3321 | forever | 11 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 31-40 | unchanged |
| 3322 | forever | 12 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 31-40 | unchanged |
| 3323 | forever | 13 | wow-forever/leveling-weapons/priest-shadow-caster-21-40.md | Priest (WoW Forever) - Shadow Priest, caster, levels 31-40 | unchanged |
| 3324 | forever | 0 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest Leveling Weapons (WoW Forever) - Shadow Priest, caster, levels 41-60 | unchanged |
| 3325 | forever | 1 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - verified weapon proficiency | flagged |
| 3326 | forever | 2 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - how Shadow Priest weapon picks are chosen | flagged |
| 3327 | forever | 3 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest (caster): quick table by level | unchanged |
| 3328 | forever | 4 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest (caster): quick table by level | flagged |
| 3329 | forever | 5 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 41-50 | unchanged |
| 3330 | forever | 6 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 41-50 | unchanged |
| 3331 | forever | 7 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 41-50 | unchanged |
| 3332 | forever | 8 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 41-50 | unchanged |
| 3333 | forever | 9 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 51-60 | unchanged |
| 3334 | forever | 10 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 51-60 | unchanged |
| 3335 | forever | 11 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 51-60 | unchanged |
| 3336 | forever | 12 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 51-60 | unchanged |
| 3337 | forever | 13 | wow-forever/leveling-weapons/priest-shadow-caster-41-60.md | Priest (WoW Forever) - Shadow Priest, caster, levels 51-60 | unchanged |
| 3338 | forever | 0 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue Leveling Weapons (WoW Forever) - Assassination Rogue, daggers only, levels 1-20 | unchanged |
| 3339 | forever | 1 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - verified weapon proficiency | flagged |
| 3340 | forever | 2 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - how Assassination Rogue weapon picks are chosen | flagged |
| 3341 | forever | 3 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue (daggers only): quick table by level | unchanged |
| 3342 | forever | 4 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 1-10 | unchanged |
| 3343 | forever | 5 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 1-10 | unchanged |
| 3344 | forever | 6 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 1-10 | unchanged |
| 3345 | forever | 7 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 1-10 | unchanged |
| 3346 | forever | 8 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 1-10 | unchanged |
| 3347 | forever | 9 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 1-10 | unchanged |
| 3348 | forever | 10 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3349 | forever | 11 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3350 | forever | 12 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3351 | forever | 13 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3352 | forever | 14 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3353 | forever | 15 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3354 | forever | 16 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3355 | forever | 17 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3356 | forever | 18 | wow-forever/leveling-weapons/rogue-assassination-daggers-1-20.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 11-20 | unchanged |
| 3357 | forever | 0 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue Leveling Weapons (WoW Forever) - Assassination Rogue, daggers only, levels 21-40 | unchanged |
| 3358 | forever | 1 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - verified weapon proficiency | flagged |
| 3359 | forever | 2 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - how Assassination Rogue weapon picks are chosen | flagged |
| 3360 | forever | 3 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue (daggers only): quick table by level | unchanged |
| 3361 | forever | 4 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 21-30 | unchanged |
| 3362 | forever | 5 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 21-30 | unchanged |
| 3363 | forever | 6 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 21-30 | unchanged |
| 3364 | forever | 7 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 21-30 | unchanged |
| 3365 | forever | 8 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 21-30 | unchanged |
| 3366 | forever | 9 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 21-30 | unchanged |
| 3367 | forever | 10 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3368 | forever | 11 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3369 | forever | 12 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3370 | forever | 13 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3371 | forever | 14 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3372 | forever | 15 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3373 | forever | 16 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3374 | forever | 17 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 31-40 | unchanged |
| 3375 | forever | 18 | wow-forever/leveling-weapons/rogue-assassination-daggers-21-40.md | Assassination Rogue (WoW Forever) - level 29 weapon answer (question: best weapon for a level 29 Assassination Rogue in WoW Forever) | unchanged |
| 3376 | forever | 0 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue Leveling Weapons (WoW Forever) - Assassination Rogue, daggers only, levels 41-60 | unchanged |
| 3377 | forever | 1 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - verified weapon proficiency | flagged |
| 3378 | forever | 2 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - how Assassination Rogue weapon picks are chosen | flagged |
| 3379 | forever | 3 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue (daggers only): quick table by level | unchanged |
| 3380 | forever | 4 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 41-50 | unchanged |
| 3381 | forever | 5 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 41-50 | unchanged |
| 3382 | forever | 6 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 41-50 | unchanged |
| 3383 | forever | 7 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 41-50 | unchanged |
| 3384 | forever | 8 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 41-50 | unchanged |
| 3385 | forever | 9 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 41-50 | unchanged |
| 3386 | forever | 10 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 51-60 | unchanged |
| 3387 | forever | 11 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 51-60 | unchanged |
| 3388 | forever | 12 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 51-60 | unchanged |
| 3389 | forever | 13 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 51-60 | unchanged |
| 3390 | forever | 14 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 51-60 | unchanged |
| 3391 | forever | 15 | wow-forever/leveling-weapons/rogue-assassination-daggers-41-60.md | Rogue (WoW Forever) - Assassination Rogue, daggers only, levels 51-60 | unchanged |
| 3392 | forever | 0 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue Leveling Weapons (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-20 | unchanged |
| 3393 | forever | 1 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - verified weapon proficiency | flagged |
| 3394 | forever | 2 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - how Combat and Subtlety Rogue weapon picks are chosen | flagged |
| 3395 | forever | 3 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue (any one-handed type): quick table by level | unchanged |
| 3396 | forever | 4 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-10 | unchanged |
| 3397 | forever | 5 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-10 | unchanged |
| 3398 | forever | 6 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-10 | unchanged |
| 3399 | forever | 7 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-10 | unchanged |
| 3400 | forever | 8 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-10 | unchanged |
| 3401 | forever | 9 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 1-10 | unchanged |
| 3402 | forever | 10 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3403 | forever | 11 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3404 | forever | 12 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3405 | forever | 13 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3406 | forever | 14 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3407 | forever | 15 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3408 | forever | 16 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3409 | forever | 17 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-1-20.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 11-20 | unchanged |
| 3410 | forever | 0 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue Leveling Weapons (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-40 | unchanged |
| 3411 | forever | 1 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - verified weapon proficiency | flagged |
| 3412 | forever | 2 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - how Combat and Subtlety Rogue weapon picks are chosen | flagged |
| 3413 | forever | 3 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue (any one-handed type): quick table by level | unchanged |
| 3414 | forever | 4 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3415 | forever | 5 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3416 | forever | 6 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3417 | forever | 7 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3418 | forever | 8 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3419 | forever | 9 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3420 | forever | 10 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 21-30 | unchanged |
| 3421 | forever | 11 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3422 | forever | 12 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3423 | forever | 13 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3424 | forever | 14 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3425 | forever | 15 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3426 | forever | 16 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3427 | forever | 17 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3428 | forever | 18 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3429 | forever | 19 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3430 | forever | 20 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-21-40.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 31-40 | unchanged |
| 3431 | forever | 0 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue Leveling Weapons (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-60 | unchanged |
| 3432 | forever | 1 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - verified weapon proficiency | flagged |
| 3433 | forever | 2 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - how Combat and Subtlety Rogue weapon picks are chosen | flagged |
| 3434 | forever | 3 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue (any one-handed type): quick table by level | unchanged |
| 3435 | forever | 4 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-50 | unchanged |
| 3436 | forever | 5 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-50 | unchanged |
| 3437 | forever | 6 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-50 | unchanged |
| 3438 | forever | 7 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-50 | unchanged |
| 3439 | forever | 8 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-50 | unchanged |
| 3440 | forever | 9 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 41-50 | unchanged |
| 3441 | forever | 10 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 51-60 | unchanged |
| 3442 | forever | 11 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 51-60 | unchanged |
| 3443 | forever | 12 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 51-60 | unchanged |
| 3444 | forever | 13 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 51-60 | unchanged |
| 3445 | forever | 14 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 51-60 | unchanged |
| 3446 | forever | 15 | wow-forever/leveling-weapons/rogue-combat-subtlety-any-one-hand-41-60.md | Rogue (WoW Forever) - Combat and Subtlety Rogue, any one-handed type, levels 51-60 | unchanged |
| 3447 | forever | 0 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman Leveling Weapons (WoW Forever) - Elemental Shaman, caster, levels 1-20 | unchanged |
| 3448 | forever | 1 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3449 | forever | 2 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - how Elemental Shaman weapon picks are chosen | flagged |
| 3450 | forever | 3 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman (caster): quick table by level | unchanged |
| 3451 | forever | 4 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 1-10 | unchanged |
| 3452 | forever | 5 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 1-10 | unchanged |
| 3453 | forever | 6 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 1-10 | unchanged |
| 3454 | forever | 7 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 1-10 | unchanged |
| 3455 | forever | 8 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 1-10 | unchanged |
| 3456 | forever | 9 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 1-10 | unchanged |
| 3457 | forever | 10 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3458 | forever | 11 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3459 | forever | 12 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3460 | forever | 13 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3461 | forever | 14 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3462 | forever | 15 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3463 | forever | 16 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3464 | forever | 17 | wow-forever/leveling-weapons/shaman-elemental-caster-1-20.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 11-20 | unchanged |
| 3465 | forever | 0 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman Leveling Weapons (WoW Forever) - Elemental Shaman, caster, levels 21-40 | unchanged |
| 3466 | forever | 1 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3467 | forever | 2 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - how Elemental Shaman weapon picks are chosen | flagged |
| 3468 | forever | 3 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman (caster): quick table by level | unchanged |
| 3469 | forever | 4 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 21-30 | unchanged |
| 3470 | forever | 5 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 21-30 | unchanged |
| 3471 | forever | 6 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 21-30 | unchanged |
| 3472 | forever | 7 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 21-30 | unchanged |
| 3473 | forever | 8 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 31-40 | unchanged |
| 3474 | forever | 9 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 31-40 | unchanged |
| 3475 | forever | 10 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 31-40 | unchanged |
| 3476 | forever | 11 | wow-forever/leveling-weapons/shaman-elemental-caster-21-40.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 31-40 | unchanged |
| 3477 | forever | 0 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman Leveling Weapons (WoW Forever) - Elemental Shaman, caster, levels 41-60 | unchanged |
| 3478 | forever | 1 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3479 | forever | 2 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - how Elemental Shaman weapon picks are chosen | flagged |
| 3480 | forever | 3 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman (caster): quick table by level | unchanged |
| 3481 | forever | 4 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman (caster): quick table by level | unchanged |
| 3482 | forever | 5 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 41-50 | unchanged |
| 3483 | forever | 6 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 41-50 | unchanged |
| 3484 | forever | 7 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 41-50 | unchanged |
| 3485 | forever | 8 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 51-60 | unchanged |
| 3486 | forever | 9 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 51-60 | unchanged |
| 3487 | forever | 10 | wow-forever/leveling-weapons/shaman-elemental-caster-41-60.md | Shaman (WoW Forever) - Elemental Shaman, caster, levels 51-60 | unchanged |
| 3488 | forever | 0 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman Leveling Weapons (WoW Forever) - Enhancement Shaman, two-hander, levels 1-30 | unchanged |
| 3489 | forever | 1 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3490 | forever | 2 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - how Enhancement Shaman weapon picks are chosen | flagged |
| 3491 | forever | 3 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman (two-hander): quick table by level | unchanged |
| 3492 | forever | 4 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 1-10 | unchanged |
| 3493 | forever | 5 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 1-10 | unchanged |
| 3494 | forever | 6 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 1-10 | unchanged |
| 3495 | forever | 7 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 11-20 | unchanged |
| 3496 | forever | 8 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 11-20 | unchanged |
| 3497 | forever | 9 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 11-20 | unchanged |
| 3498 | forever | 10 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 11-20 | unchanged |
| 3499 | forever | 11 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 21-30 | unchanged |
| 3500 | forever | 12 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 21-30 | unchanged |
| 3501 | forever | 13 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-1-30.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 21-30 | unchanged |
| 3502 | forever | 0 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman Leveling Weapons (WoW Forever) - Enhancement Shaman, two-hander, levels 31-60 | unchanged |
| 3503 | forever | 1 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3504 | forever | 2 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - how Enhancement Shaman weapon picks are chosen | flagged |
| 3505 | forever | 3 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman (two-hander): quick table by level | unchanged |
| 3506 | forever | 4 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 31-40 | unchanged |
| 3507 | forever | 5 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 31-40 | unchanged |
| 3508 | forever | 6 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 31-40 | unchanged |
| 3509 | forever | 7 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 41-50 | unchanged |
| 3510 | forever | 8 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 41-50 | unchanged |
| 3511 | forever | 9 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 51-60 | unchanged |
| 3512 | forever | 10 | wow-forever/leveling-weapons/shaman-enhancement-two-hand-31-60.md | Shaman (WoW Forever) - Enhancement Shaman, two-hander, levels 51-60 | unchanged |
| 3513 | forever | 0 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman Leveling Weapons (WoW Forever) - Restoration Shaman, healer, levels 1-20 | unchanged |
| 3514 | forever | 1 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3515 | forever | 2 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - how Restoration Shaman weapon picks are chosen | flagged |
| 3516 | forever | 3 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman (healer): quick table by level | unchanged |
| 3517 | forever | 4 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 1-10 | unchanged |
| 3518 | forever | 5 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 1-10 | unchanged |
| 3519 | forever | 6 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 1-10 | unchanged |
| 3520 | forever | 7 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 1-10 | unchanged |
| 3521 | forever | 8 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 1-10 | unchanged |
| 3522 | forever | 9 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 1-10 | unchanged |
| 3523 | forever | 10 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3524 | forever | 11 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3525 | forever | 12 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3526 | forever | 13 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3527 | forever | 14 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3528 | forever | 15 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3529 | forever | 16 | wow-forever/leveling-weapons/shaman-restoration-healer-1-20.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 11-20 | unchanged |
| 3530 | forever | 0 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman Leveling Weapons (WoW Forever) - Restoration Shaman, healer, levels 21-40 | unchanged |
| 3531 | forever | 1 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3532 | forever | 2 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - how Restoration Shaman weapon picks are chosen | flagged |
| 3533 | forever | 3 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman (healer): quick table by level | unchanged |
| 3534 | forever | 4 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 21-30 | unchanged |
| 3535 | forever | 5 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 21-30 | unchanged |
| 3536 | forever | 6 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 21-30 | unchanged |
| 3537 | forever | 7 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 21-30 | unchanged |
| 3538 | forever | 8 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 31-40 | unchanged |
| 3539 | forever | 9 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 31-40 | unchanged |
| 3540 | forever | 10 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 31-40 | unchanged |
| 3541 | forever | 11 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 31-40 | unchanged |
| 3542 | forever | 12 | wow-forever/leveling-weapons/shaman-restoration-healer-21-40.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 31-40 | unchanged |
| 3543 | forever | 0 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman Leveling Weapons (WoW Forever) - Restoration Shaman, healer, levels 41-60 | unchanged |
| 3544 | forever | 1 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - verified weapon proficiency | flagged |
| 3545 | forever | 2 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - how Restoration Shaman weapon picks are chosen | flagged |
| 3546 | forever | 3 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman (healer): quick table by level | unchanged |
| 3547 | forever | 4 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman (healer): quick table by level | unchanged |
| 3548 | forever | 5 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 41-50 | unchanged |
| 3549 | forever | 6 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 41-50 | unchanged |
| 3550 | forever | 7 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 41-50 | unchanged |
| 3551 | forever | 8 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 41-50 | unchanged |
| 3552 | forever | 9 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 51-60 | unchanged |
| 3553 | forever | 10 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 51-60 | unchanged |
| 3554 | forever | 11 | wow-forever/leveling-weapons/shaman-restoration-healer-41-60.md | Shaman (WoW Forever) - Restoration Shaman, healer, levels 51-60 | unchanged |
| 3555 | forever | 0 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock Leveling Weapons (WoW Forever) - Warlock (all specs), caster, levels 1-20 | unchanged |
| 3556 | forever | 1 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - verified weapon proficiency | flagged |
| 3557 | forever | 2 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - how Warlock (all specs) weapon picks are chosen | flagged |
| 3558 | forever | 3 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level | flagged |
| 3559 | forever | 4 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level | flagged |
| 3560 | forever | 5 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 1-10 | unchanged |
| 3561 | forever | 6 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 1-10 | unchanged |
| 3562 | forever | 7 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 1-10 | unchanged |
| 3563 | forever | 8 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 1-10 | unchanged |
| 3564 | forever | 9 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 1-10 | unchanged |
| 3565 | forever | 10 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 1-10 | unchanged |
| 3566 | forever | 11 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3567 | forever | 12 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3568 | forever | 13 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3569 | forever | 14 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3570 | forever | 15 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3571 | forever | 16 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3572 | forever | 17 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3573 | forever | 18 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-1-20.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 11-20 | unchanged |
| 3574 | forever | 0 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock Leveling Weapons (WoW Forever) - Warlock (all specs), caster, levels 21-40 | unchanged |
| 3575 | forever | 1 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - verified weapon proficiency | flagged |
| 3576 | forever | 2 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - how Warlock (all specs) weapon picks are chosen | flagged |
| 3577 | forever | 3 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level | flagged |
| 3578 | forever | 4 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level | flagged |
| 3579 | forever | 5 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 21-30 | unchanged |
| 3580 | forever | 6 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 21-30 | unchanged |
| 3581 | forever | 7 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 21-30 | unchanged |
| 3582 | forever | 8 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 21-30 | unchanged |
| 3583 | forever | 9 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 21-30 | unchanged |
| 3584 | forever | 10 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 21-30 | unchanged |
| 3585 | forever | 11 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 31-40 | unchanged |
| 3586 | forever | 12 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 31-40 | unchanged |
| 3587 | forever | 13 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 31-40 | unchanged |
| 3588 | forever | 14 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-21-40.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 31-40 | unchanged |
| 3589 | forever | 0 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock Leveling Weapons (WoW Forever) - Warlock (all specs), caster, levels 41-60 | unchanged |
| 3590 | forever | 1 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - verified weapon proficiency | flagged |
| 3591 | forever | 2 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - how Warlock (all specs) weapon picks are chosen | flagged |
| 3592 | forever | 3 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level | flagged |
| 3593 | forever | 4 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs) (caster): quick table by level | flagged |
| 3594 | forever | 5 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 41-50 | unchanged |
| 3595 | forever | 6 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 41-50 | unchanged |
| 3596 | forever | 7 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 41-50 | unchanged |
| 3597 | forever | 8 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 41-50 | unchanged |
| 3598 | forever | 9 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 51-60 | unchanged |
| 3599 | forever | 10 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 51-60 | unchanged |
| 3600 | forever | 11 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 51-60 | unchanged |
| 3601 | forever | 12 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 51-60 | unchanged |
| 3602 | forever | 13 | wow-forever/leveling-weapons/warlock-affliction-demonology-destruction-caster-41-60.md | Warlock (WoW Forever) - Warlock (all specs), caster, levels 51-60 | unchanged |
| 3603 | forever | 0 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior Leveling Weapons (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-30 | unchanged |
| 3604 | forever | 1 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3605 | forever | 2 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - how Arms and leveling Warrior weapon picks are chosen | flagged |
| 3606 | forever | 3 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior (two-hander): quick table by level | unchanged |
| 3607 | forever | 4 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-10 | unchanged |
| 3608 | forever | 5 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-10 | unchanged |
| 3609 | forever | 6 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-10 | unchanged |
| 3610 | forever | 7 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-10 | unchanged |
| 3611 | forever | 8 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-10 | unchanged |
| 3612 | forever | 9 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 1-10 | unchanged |
| 3613 | forever | 10 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 11-20 | unchanged |
| 3614 | forever | 11 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 11-20 | unchanged |
| 3615 | forever | 12 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 11-20 | unchanged |
| 3616 | forever | 13 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 11-20 | unchanged |
| 3617 | forever | 14 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 11-20 | unchanged |
| 3618 | forever | 15 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 11-20 | unchanged |
| 3619 | forever | 16 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 21-30 | unchanged |
| 3620 | forever | 17 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 21-30 | unchanged |
| 3621 | forever | 18 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 21-30 | unchanged |
| 3622 | forever | 19 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 21-30 | unchanged |
| 3623 | forever | 20 | wow-forever/leveling-weapons/warrior-arms-two-hand-1-30.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 21-30 | unchanged |
| 3624 | forever | 0 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior Leveling Weapons (WoW Forever) - Arms and leveling Warrior, two-hander, levels 31-60 | unchanged |
| 3625 | forever | 1 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3626 | forever | 2 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - how Arms and leveling Warrior weapon picks are chosen | flagged |
| 3627 | forever | 3 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior (two-hander): quick table by level | unchanged |
| 3628 | forever | 4 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 31-40 | unchanged |
| 3629 | forever | 5 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 31-40 | unchanged |
| 3630 | forever | 6 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 31-40 | unchanged |
| 3631 | forever | 7 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 31-40 | unchanged |
| 3632 | forever | 8 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 41-50 | unchanged |
| 3633 | forever | 9 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 41-50 | unchanged |
| 3634 | forever | 10 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 41-50 | unchanged |
| 3635 | forever | 11 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 41-50 | unchanged |
| 3636 | forever | 12 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 51-60 | unchanged |
| 3637 | forever | 13 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 51-60 | unchanged |
| 3638 | forever | 14 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 51-60 | unchanged |
| 3639 | forever | 15 | wow-forever/leveling-weapons/warrior-arms-two-hand-31-60.md | Warrior (WoW Forever) - Arms and leveling Warrior, two-hander, levels 51-60 | unchanged |
| 3640 | forever | 0 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior Leveling Weapons (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-20 | unchanged |
| 3641 | forever | 1 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3642 | forever | 2 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - how Fury Warrior weapon picks are chosen | flagged |
| 3643 | forever | 3 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior (dual wield (off hand from level 20)): quick table by level | unchanged |
| 3644 | forever | 4 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-10 | unchanged |
| 3645 | forever | 5 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-10 | unchanged |
| 3646 | forever | 6 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-10 | unchanged |
| 3647 | forever | 7 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-10 | unchanged |
| 3648 | forever | 8 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-10 | unchanged |
| 3649 | forever | 9 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 1-10 | unchanged |
| 3650 | forever | 10 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 11-20 | unchanged |
| 3651 | forever | 11 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 11-20 | unchanged |
| 3652 | forever | 12 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 11-20 | unchanged |
| 3653 | forever | 13 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 11-20 | unchanged |
| 3654 | forever | 14 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 11-20 | unchanged |
| 3655 | forever | 15 | wow-forever/leveling-weapons/warrior-fury-dual-wield-1-20.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 11-20 | unchanged |
| 3656 | forever | 0 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior Leveling Weapons (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-40 | unchanged |
| 3657 | forever | 1 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3658 | forever | 2 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - how Fury Warrior weapon picks are chosen | flagged |
| 3659 | forever | 3 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior (dual wield (off hand from level 20)): quick table by level | unchanged |
| 3660 | forever | 4 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3661 | forever | 5 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3662 | forever | 6 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3663 | forever | 7 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3664 | forever | 8 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3665 | forever | 9 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3666 | forever | 10 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 21-30 | unchanged |
| 3667 | forever | 11 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3668 | forever | 12 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3669 | forever | 13 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3670 | forever | 14 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3671 | forever | 15 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3672 | forever | 16 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3673 | forever | 17 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3674 | forever | 18 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3675 | forever | 19 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3676 | forever | 20 | wow-forever/leveling-weapons/warrior-fury-dual-wield-21-40.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 31-40 | unchanged |
| 3677 | forever | 0 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior Leveling Weapons (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-60 | unchanged |
| 3678 | forever | 1 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3679 | forever | 2 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - how Fury Warrior weapon picks are chosen | flagged |
| 3680 | forever | 3 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior (dual wield (off hand from level 20)): quick table by level | unchanged |
| 3681 | forever | 4 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3682 | forever | 5 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3683 | forever | 6 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3684 | forever | 7 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3685 | forever | 8 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3686 | forever | 9 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3687 | forever | 10 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 41-50 | unchanged |
| 3688 | forever | 11 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 51-60 | unchanged |
| 3689 | forever | 12 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 51-60 | unchanged |
| 3690 | forever | 13 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 51-60 | unchanged |
| 3691 | forever | 14 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 51-60 | unchanged |
| 3692 | forever | 15 | wow-forever/leveling-weapons/warrior-fury-dual-wield-41-60.md | Warrior (WoW Forever) - Fury Warrior, dual wield (off hand from level 20), levels 51-60 | unchanged |
| 3693 | forever | 0 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior Leveling Weapons (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-20 | unchanged |
| 3694 | forever | 1 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3695 | forever | 2 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - how Protection Warrior weapon picks are chosen | flagged |
| 3696 | forever | 3 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior (one-hand and shield): quick table by level | unchanged |
| 3697 | forever | 4 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3698 | forever | 5 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3699 | forever | 6 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3700 | forever | 7 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3701 | forever | 8 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3702 | forever | 9 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3703 | forever | 10 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3704 | forever | 11 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 1-10 | unchanged |
| 3705 | forever | 12 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 11-20 | unchanged |
| 3706 | forever | 13 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 11-20 | unchanged |
| 3707 | forever | 14 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 11-20 | unchanged |
| 3708 | forever | 15 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 11-20 | unchanged |
| 3709 | forever | 16 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 11-20 | unchanged |
| 3710 | forever | 17 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-1-20.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 11-20 | unchanged |
| 3711 | forever | 0 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior Leveling Weapons (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-40 | unchanged |
| 3712 | forever | 1 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3713 | forever | 2 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - how Protection Warrior weapon picks are chosen | flagged |
| 3714 | forever | 3 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior (one-hand and shield): quick table by level | unchanged |
| 3715 | forever | 4 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-30 | unchanged |
| 3716 | forever | 5 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-30 | unchanged |
| 3717 | forever | 6 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-30 | unchanged |
| 3718 | forever | 7 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-30 | unchanged |
| 3719 | forever | 8 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-30 | unchanged |
| 3720 | forever | 9 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 21-30 | unchanged |
| 3721 | forever | 10 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3722 | forever | 11 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3723 | forever | 12 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3724 | forever | 13 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3725 | forever | 14 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3726 | forever | 15 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3727 | forever | 16 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-21-40.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 31-40 | unchanged |
| 3728 | forever | 0 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior Leveling Weapons (WoW Forever) - Protection Warrior, one-hand and shield, levels 41-60 | unchanged |
| 3729 | forever | 1 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - verified weapon proficiency | flagged |
| 3730 | forever | 2 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - how Protection Warrior weapon picks are chosen | flagged |
| 3731 | forever | 3 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior (one-hand and shield): quick table by level | unchanged |
| 3732 | forever | 4 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior (one-hand and shield): quick table by level | unchanged |
| 3733 | forever | 5 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 41-50 | unchanged |
| 3734 | forever | 6 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 41-50 | unchanged |
| 3735 | forever | 7 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 41-50 | unchanged |
| 3736 | forever | 8 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 41-50 | unchanged |
| 3737 | forever | 9 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 51-60 | unchanged |
| 3738 | forever | 10 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 51-60 | unchanged |
| 3739 | forever | 11 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 51-60 | unchanged |
| 3740 | forever | 12 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 51-60 | unchanged |
| 3741 | forever | 13 | wow-forever/leveling-weapons/warrior-protection-one-hand-shield-41-60.md | Warrior (WoW Forever) - Protection Warrior, one-hand and shield, levels 51-60 | flagged |
| 3742 | forever | 0 | wow-forever/overview.md | What Is WoW Forever? Overview and Key Facts (WoW Forever) | unchanged |
| 3743 | forever | 1 | wow-forever/overview.md | What WoW Forever is (WoW Forever) | unchanged |
| 3744 | forever | 2 | wow-forever/overview.md | WoW Forever - what stays like Classic | unchanged |
| 3745 | forever | 3 | wow-forever/overview.md | WoW Forever - biggest changes from Classic Era | unchanged |
| 3746 | forever | 4 | wow-forever/overview.md | WoW Forever - biggest changes from Classic Era | unchanged |
| 3747 | forever | 5 | wow-forever/overview.md | WoW Forever - rulesets instead of realms | unchanged |
| 3748 | forever | 6 | wow-forever/overview.md | WoW Forever - schedule and roadmap | unchanged |
| 3749 | forever | 0 | wow-forever/races.md | Races and Race-Class Combinations (WoW Forever) | unchanged |
| 3750 | forever | 1 | wow-forever/races.md | WoW Forever races and factions | unchanged |
| 3751 | forever | 2 | wow-forever/races.md | WoW Forever allowed classes per race | unchanged |
| 3752 | forever | 3 | wow-forever/races.md | WoW Forever racial abilities (launch versions) | unchanged |
| 3753 | forever | 0 | wow-forever/raids.md | Raids (WoW Forever) | unchanged |
| 3754 | forever | 1 | wow-forever/raids.md | WoW Forever first raid tier (opened December 9, 2026) | unchanged |
| 3755 | forever | 2 | wow-forever/raids.md | WoW Forever raid preparation and attunement | unchanged |
| 3756 | forever | 3 | wow-forever/raids.md | WoW Forever raid roadmap | unchanged |
| 3757 | forever | 0 | wow-forever/stats-and-hit-cap.md | Stats, Hit Cap, Crit, Expertise and Defense (WoW Forever) | unchanged |
| 3758 | forever | 1 | wow-forever/stats-and-hit-cap.md | WoW Forever hit cap | unchanged |
| 3759 | forever | 2 | wow-forever/stats-and-hit-cap.md | WoW Forever one hit stat and one crit stat | unchanged |
| 3760 | forever | 3 | wow-forever/stats-and-hit-cap.md | WoW Forever talents that add hit (max rank) | unchanged |
| 3761 | forever | 4 | wow-forever/stats-and-hit-cap.md | WoW Forever critical strikes | unchanged |
| 3762 | forever | 5 | wow-forever/stats-and-hit-cap.md | WoW Forever expertise | unchanged |
| 3763 | forever | 6 | wow-forever/stats-and-hit-cap.md | WoW Forever weapon skill | unchanged |
| 3764 | forever | 7 | wow-forever/stats-and-hit-cap.md | WoW Forever spell power, damage and healing | unchanged |
| 3765 | forever | 8 | wow-forever/stats-and-hit-cap.md | WoW Forever defense cap for tanks | unchanged |
| 3766 | forever | 9 | wow-forever/stats-and-hit-cap.md | WoW Forever other stats | unchanged |

## npm test

npm test: pass. 63 tests, 0 failed, 0 skipped. Command: npm test. Duration 963ms.
