# Pixel Knight: the build system (card R3, #30)

Status: **design, with the pure core implemented.** This page merges the oaths and the shard shop into one build system, using the vocabulary fixed in [MECHANICS.md](./MECHANICS.md) section 7 and the verdicts in [ROGUELITE-SURFACE.md](./ROGUELITE-SURFACE.md) rows 2 and 4. The rules live in `src/build.ts`; nothing in `src/game.ts`, `src/hud.ts` or the saves changes in this slice. Where a number is a proposal it says so, and section 7 lists what the owners must confirm before the UI and gear slices are built.

## 1. One system, one vocabulary

| Word | Means | Replaces |
|---|---|---|
| **Archetype** | where a build starts: Unbound, Glass Vow, Swarm Pact, Greed Pact | the run-start oath pick |
| **Skill** | one node on the skill tree | one rank of a meta upgrade |
| **Adventure** | one pass through the game | the only player-facing word for it; `run` survives only in the save key, *playthrough* is prose for docs |
| **Shard** | the one currency and the balance the player holds | what the merchant prices in; Ember Shards in the old meta shop. "Meta shard" is retired |
| **Skill point** | the cost of one node, quoted in shards (a price unit, not a second balance) | a node that costs 25 skill points costs 25 shards |
| **Respec** | refund every skill for a fee, at a sanctuary | nothing (new) |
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

Size: **decided** (Kyle, 2026-12-02): a large tree of about 24 nodes. Skill points are the banked profile currency (the field `meta.shards`), so skills and points carry over between adventures.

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

1. **Tree size and the new nodes.** v1 keeps today's 17 skills (905 points). Do you want a larger tree now (about 1,200+ points to match "one third per playthrough"), and who designs the extra ~300 points of nodes? Recommended: ship the 17 first; add nodes in a later card once the gear placements (R4) show what builds exist.
2. **Respec fee.** Recommended 10 % of points spent, refund of the rest. Alternatives: free, or a flat fee.
3. **Archetype changes.** Recommended: only through a respec. The alternative is one free change per sanctuary visit.
4. **Skill points on a new playthrough.** MECHANICS.md question 4 (reset or accumulate); this design assumes the profile keeps them.
5. **One balance.** Today two wallets share the word shard: the run wallet that buys from the merchant, and the meta purse that buys upgrades. Recommended: one shard balance for the tree and the merchant (R4), as MECHANICS.md question 5 proposes. Until you answer, this slice does not touch either wallet.
6. **Health and stamina shards** are a third use of the word shard (secrets, not currency). Recommended: rename them *Heart Shard* and *Stamina Shard* in the UI so "shard" means only the currency.
7. **The oaths subtitle** on the title screen ("Oaths still bind the run.") is left alone by R2 and belongs here. Recommended: once archetypes ship, "Choose how your knight begins.", and the word *oath* disappears from the UI.

## 8. What this slice does and does not do

Done and tested: the tree drives the build (`skillEffects`, `computeBuildStats`), buying and respec on the profile (`buyMetaSkill`, `respecMeta`), the title tab that shows the tree, and respec at a shrine (interact at a shrine offers it). Also in `src/build.ts`: archetype table, tree data, buying with prerequisites, respec at the documented fee, the migration table, and the two conversions between the old rank record and owned skills.

Not done, and why:

- **Spending points during an adventure:** the tree is shown on the title only. After a respec at a shrine the knight is weaker until the points are spent on the title's Sanctuary tab (Quit to title saves the adventure). An in-adventure spending screen would be a new card.
- **Gear drop and equip path:** card R4 (#31) owns placement; this card only fixes the vocabulary and the layering order.
- **Save fields:** unchanged on purpose, so existing profiles keep working.
