# Pixel Knight: the build system (card R3, #30)

Status: **design, with the pure core implemented.** This page merges the oaths and the shard shop into one build system, using the vocabulary fixed in [MECHANICS.md](./MECHANICS.md) section 7 and the verdicts in [ROGUELITE-SURFACE.md](./ROGUELITE-SURFACE.md) rows 2 and 4. The rules live in `src/build.ts`; nothing in `src/game.ts`, `src/hud.ts` or the saves changes in this slice. Where a number is a proposal it says so, and section 7 lists what the owners must confirm before the UI and gear slices are built.

## 1. One system, one vocabulary

| Word | Means | Replaces |
|---|---|---|
| **Archetype** | where a build starts: Unbound, Glass Vow, Swarm Pact, Greed Pact; chosen on the title screen between adventures | the run-start oath pick |
| **Skill** | one node on the skill tree | one rank of a meta upgrade |
| **Adventure** | one pass through the game | the only player-facing word for it; `run` survives only in the save key, *playthrough* is prose for docs |
| **Shard** | the adventure currency: what the merchant prices in | Ember Shards in the old meta shop. "Meta shard" is retired; shards left at the end of an adventure are banked as skill points (1 : 1, owner can change) |
| **Skill point** | the banked profile currency that buys skills and pays the respec fee | separate from shards; carries over between adventures. A node that costs 25 skill points costs 25 skill points, not shards |
| **Respec** | refund every skill for a fee, only at a shrine | nothing (new) |
| **Gear** | items placed in the world: the 13 relics, Gale Dash, Heart Locket | relic offers (card R4 places them) |

Retired in player-facing text: *oath*, *meta shard*, *meta upgrade*, *relic offer*. The save field names (`meta.shards`, `meta.upgrades`, the oath id in the setup store) stay as they are in this slice, so no player loses progress.

## 2. Archetypes

The four oaths become four archetypes with **identical numbers** (damage, score and shard multipliers and the starting HP penalty are read from `OATHS` in `src/runmods.ts`, not copied). Only the framing changes: an archetype is chosen on the title screen and changed only between adventures (never by a respec, section 4). Oaths are not deleted by this slice; the archetype table is built from them.

## 3. The skill tree

The tree has three open branches and one archetype-gated branch. It holds today's shop, one node per rank, with the same prices and effects, plus seven new nodes (owner: a large tree, about 24 nodes):

| Branch | Skills (rank order) | Cost per node |
|---|---|---|
| iron | `iron.vitality-1..3`, `iron.aegis-1`, `iron.aegis-2` | 25, 50, 75; 55, 80 |
| edge | `edge.keen-1..3`, `edge.riposte-1..3`, `edge.finisher-1`, `edge.coldeye-1`, `edge.knock-1` | 30, 60, 90; 28, 50, 72; 70, 60, 45 |
| wind | `wind.swift-1..3`, `wind.quiver-1..3`, `wind.longstep-1`, `wind.spin-1`, `wind.bounce-1` | 25, 50, 75; 30, 60, 90; 55, 50, 65 |
| vow (Glass Vow only) | `vow.steady-1` | 40 |

24 nodes, **1,330** skill points in total (the first 17 nodes, **905** points, are today's shop). A node needs its listed prerequisite first: the previous rank of its line, and for the new nodes `iron.aegis-2` needs `iron.aegis-1`, `edge.knock-1` needs `edge.keen-1`, `edge.finisher-1` needs `edge.keen-2`, `edge.coldeye-1` needs `edge.keen-3`, `wind.longstep-1` needs `wind.swift-2`, `wind.spin-1` needs `wind.swift-3`, `wind.bounce-1` needs `wind.quiver-3`. `vow.steady-1` can be bought only while the archetype is Glass Vow. Effects of the new nodes: second shield per room, finishers +1 damage, status crits +25 %, knockback +20 %, dodge i-frames +10 %, Spin cooldown -15 %, javelins bounce once more. These seven nodes are a proposal the owner can change.

Size is **decided** (Kyle, 2026-12-02 2:39 AM ET): a large tree of about 24 nodes, up from 17 (905 points) to 24 (1,330 points), shipped in the R3 wiring PR (#27). Skill points are the banked profile currency (the field `meta.shards`), so skills and points carry over between adventures.

## 4. Respec

Respec at a shrine (the checkpoint shrines, not the sanctuaries) refunds **every** spent skill into skill points. It does not change the archetype: that changes only between adventures, on the title screen.

- Fee: **10 %** of the points spent, rounded up. Respeccing with nothing spent is free.
- The fee comes out of the refund, so the balance never goes negative: `refund = spent − ceil(spent × 0.10)`.
- Fee and refund use the same constant, `RESPEC_FEE_RATE` in `src/build.ts`, and a test asserts the refund.
- Partial respec (refund one node) is not offered in v1.

## 5. Gear layering (documented, built by R4)

Stats are layered in one order, so every source has a place and a tester knows where a number came from: archetype, then skills, then gear, then challenge modifiers and curses. `computeBuildStats` in `src/relics.ts` already folds ranks and gear in that spirit; the wiring slice keeps its output identical by feeding it the legacy rank record that `legacyUpgradesOf` rebuilds from the owned skills. Gear drops and the equip path are card R4's placement work; this slice adds none.

## 6. Migration table

Every one of the 7 old meta upgrades has a named disposition. None is "kept as is".

| Old upgrade | Ranks | Disposition | Becomes | Why |
|---|---|---|---|---|
| Vitality (`vitality`) | 3 | converted | `iron.vitality-1..3` | +1 max HP per rank, same cost |
| Keen Edge (`keenEdge`) | 3 | converted | `edge.keen-1..3` | +10 % crit per rank, same cost |
| Swift Boots (`swiftBoots`) | 3 | converted | `wind.swift-1..3` | speed and dash cooldown, same cost |
| Arcane Quiver (`arcaneQuiver`) | 3 | converted | `wind.quiver-1..3` | javelin cooldown and pierce, same cost |
| Aegis Ward (`aegisWard`) | 1 | converted | `iron.aegis-1` | +1 shield per room, same cost |
| Riposte Drill (`focusDrill`) | 3 | converted | `edge.riposte-1..3` | +25 % riposte charge per rank, same cost |
| Oath Brand (`oathBrand`) | 1 | converted | `vow.steady-1` | it only ever mattered under Glass Vow, so it becomes a Glass Vow skill |

Nothing is removed in this slice, so no player is refunded by migration. `migrateLegacy` turns an old rank record into owned skills one for one, and a test proves the points spent before and after are equal for every possible record.

## 7. Decisions for the owners

Recommended answers are first.

1. **Tree size.** **Decided 2026-12-02 (Kyle, 2:39 AM ET):** a large tree, about 24 nodes (17 today), built in the R3 wiring PR.
2. **Respec fee.** Recommended 10 % of points spent, refund of the rest. Alternatives: free, or a flat fee.
3. **Archetype changes.** **Decided 2026-12-02 (Kyle, 2:39 AM ET):** only between adventures, on the title screen; a respec never changes it.
4. **Skill points on a new playthrough.** **Decided 2026-12-02 (Kyle, 2:38 AM ET):** the profile keeps skills and skill points.
5. **Currencies.** **Decided 2026-12-02 (Kyle, 2:38 AM ET):** two separate currencies: shards (merchant, during an adventure) and skill points (banked, for the tree and respec). Leftover shards bank into skill points 1 : 1.
6. **Health and stamina secrets.** **Decided 2026-12-02 (Kyle, 2:39 AM ET):** rename them so 'shard' means only the currency. Proposed: *Heartstone* and *Windstone*, owner to confirm.
7. **The title subtitle** ("Oaths still bind the run.") **Decided 2026-12-02 (Kyle, 2:39 AM ET):** keep it as it is.

## 8. What this slice does and does not do

Done and tested: the tree drives the build (`skillEffects`, `computeBuildStats`), buying and respec on the profile (`buyMetaSkill`, `respecMeta`), the title tab that shows the tree, and respec at a shrine (interact at a shrine offers it). Also in `src/build.ts`: archetype table, tree data, buying with prerequisites, respec at the documented fee, the migration table, and the two conversions between the old rank record and owned skills.

Not done, and why:

- **Spending points during an adventure:** the tree is shown on the title only. After a respec at a shrine the knight is weaker until the points are spent on the title's Sanctuary tab (Quit to title saves the adventure). An in-adventure spending screen would be a new card.
- **Gear drop and equip path:** card R4 (#31) owns placement; this card only fixes the vocabulary and the layering order.
- **Save fields:** unchanged on purpose, so existing profiles keep working.

## 9. Owned relics in the profile (card #83)

The meta profile (`pixel_knight_neon_meta_v1`) carries `ownedRelics`, the relic ids the player owns, found once and kept across adventures. `META_VERSION` is 2; a profile with no `v` is version 1, so it loads with no owned relics and everything else kept. Unknown ids are dropped on read, duplicates collapse, and a newer-version profile falls back to defaults (a stash like the run save's on card #72 is a follow-up). Loadout UI and find-once placement are later cards. Before the first v2 save over an older or unreadable profile, the old document is kept once, verbatim, under `pixel_knight_neon_meta_v1_backup` (never overwritten).

## 10. Persistent gear (G2) and the farming target

**G2, persistent gear, is decided.** Relics persist on the profile. **Decided 2026-12-02 18:42 ET (Kyle):** G2, persistent gear; relics carry over in the profile. This **supersedes** the 2026-12-02 06:44 ET answer that relics last one adventure. The profile is the meta document section 9 describes: the field `ownedRelics` holds the relic ids the player owns, and the field `meta.shards` holds the banked skill points.

**What carries over between adventures:**

- Skill points and the skills bought with them are banked on the profile, so both carry over (section 3).
- Leftover shards at the end of an adventure bank into skill points (1 : 1), so they carry over as skill points (section 1).
- Owned relics now carry over on the profile: a relic found in a hall, bought in a shop or paid by an arena is kept (section 9 and `ownedRelics` in `src/meta.ts`).

**What resets:** the adventure itself. Room progress and the current adventure's shard wallet do not carry forward as such; at the end of the adventure the leftover shards are banked as skill points (section 1). The archetype is chosen between adventures (section 2).

**The farming target.** **TARGET, decided 2026-12-02 18:50 ET (Kyle):** a meaningful upgrade about every 10 minutes. This is a target only: nothing is measured against it yet, and shards earned per foe or per route lap are unmeasured. No farming rate is claimed here.

**The relic split and shop prices.** There are 13 relics, from the placement data in `src/content/relicplacements.ts` and the arena rewards in `src/content/setpieces.ts`: 7 hall pickups, 2 shop stock, and 4 arena rewards. The shop prices are 90 shards for `greed_crown` and 130 shards for `thermal_shock`.

**Find-once (card #85).** Each relic is acquired once per profile, checked against `ownedRelics`. A hall pickup disappears once its relic is owned (and is not placed again on re-entry). The shop shelf drops an owned relic and shows it as a muted OWNED row that cannot be bought. An arena pays its reward once, because its id is recorded in `extra.arenas`. A save with no owned set (version 1, or an empty set) sees every relic as available, so the migration is not a lockout. **Rule decided by the card holder: a duplicate grants nothing.** The one-line alternative the owners could pick later is shards instead of nothing; no shard amount is set here. Tests: `tests/pk-g85-find-once.test.mjs`.
