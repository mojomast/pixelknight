# Decision pack for the owners: route, gear farm, fight-length bands (card #74)

Status: **draft for the owners. Nothing here is decided.** Every recommendation below is a recommendation; the answers are yours. Each decision can be answered in one sentence. Where a number was never measured, the pack says so instead of estimating.

Sources: [FIGHT-LENGTH.md](./FIGHT-LENGTH.md) (cards #47, #54, #55, #56; all fight times are scripted-pilot times, not human times), [BUILD-SYSTEM.md](./BUILD-SYSTEM.md), [MECHANICS.md](./MECHANICS.md), [SPEC.md](../../SPEC.md), the proposed chapter in PR #40, and the combat-engagement research relayed on #55. Card counts are sizing estimates, not measurements.

## Already decided (do not reopen)

- 45-60 minutes to first completion, built for replay; replay is build-driven (gear farming plus a large respec-able skill tree); NG+ deferred (SPEC.md).
- Skill tree: 24 nodes, respec at shrines, shards bank 1:1 into skill points, skill tree and merchant use separate currencies (BUILD-SYSTEM.md section 7).
- Relics last one adventure; 4 arena-reward relics stay; two relic shops at 90 and 130 shards (owner answers, 2026-12-02 06:44 ET).
- Plate Vault is a puzzle room with a 5-15 s guard fight (card #55).

---

## Decision 1: the first-chapter route (card #63, questions 1, 3 and 4)

**What the proposal is.** Sunlit Courtyard, then Flooded Cloister (earn Phase Step), back through the Courtyard, west through the Phase gate to Ash Crypt (earn Rook Climb, the end of the playtest). Lantern Sanctuary is an optional stop south of the Courtyard. The Cloister is a dead end for the route, so the Courtyard is visited twice.

| room | on route as | foes (measured roster) | fight time, mean s (3 seeds) | what the player learns | free relic after the hall is cleared |
|---|---|---|---|---|---|
| Sunlit Courtyard | start, hub, shrine | 6: beetle, skeleton, gargoyle (asleep), 3 mites | 2.9 | movement, spin against the mite pack, the shrine | cinder_edge |
| Flooded Cloister | Phase Step grant | 4: 2 skeletons, wisp, hexer | 5.8 | Phase Step; deflect or interrupt a ranged and a support foe | aegis_crest |
| Ash Crypt | Rook Climb grant, end | 5: 2 skeletons, wisp, hexer, bulwark | 8.4 | Rook Climb; flank a shielded tank | vampiric_chalice |
| Lantern Sanctuary | optional | none | - | rest: heal or 30 shards; shop (greed_crown, 90 shards) | none (shop) |

Measured fighting on the three combat rooms adds up to **17.1 s**. Everything else on a 10-15 minute route (walking, dialogue, the gate, learning) has **not been measured**.

**Alternatives worth considering.**

| option | change | consequence in numbers | cost |
|---|---|---|---|
| A. As proposed | 3 combat rooms plus optional Sanctuary | 17.1 s fight time, 3 free relics, 1 optional shop | 0 extra cards |
| B. Cut the optional Sanctuary | 3 rooms only | same 17.1 s; the only shop and the heal-or-shards rest leave the chapter | 0 extra cards |
| C. Extend the Cloister | longer Cloister fight | Cloister is 5.8 s; the standard floor is 15 s (9.2 s under) and the research band floor is 12 s (6.2 s under) | overlaps the Cloister encounter card (#64); about 1 card |

**Sub-questions.**

- *Is the Sanctuary optional or required (Q3)?* The three route relics are free pickups, so there is no gear *choice* on the route except the Sanctuary shop (90 shards). Shard income per room is **not measured**, so a first-time player may not afford it. Options: stays optional, or required.
- *Is 10-15 minutes for a first-time or a returning player (Q4)?* At the SPEC average (45-60 min over 26 areas, about 1.7-2.3 min per area), 3 rooms is about 5-7 minutes and 4 rooms about 7-9 minutes. 10-15 minutes is roughly 1.5-3 times that, which fits a first-time player who is learning, not a returning one.

**Recommendation.** A. Keep the Sanctuary optional (a required fourth room with unmeasured shard income adds risk; the playtest, card #66, already asks whether players notice a gear choice). Read 10-15 minutes as the first-time target. Reason: the route reuses rooms that exist and are tested, and the arithmetic fits.

## Decision 2: one shared foe family (card #63, question 2)

The skeleton appears in all three route rooms (1 in the Courtyard, 2 in the Cloister, 2 in the Crypt). The Cloister's own roster is three kinds (skeleton, wisp, hexer), which would be three art families.

| option | family | evidence |
|---|---|---|
| A. Skeleton | one kind, fodder role, 0.42 s tell, counter: step outside the slash arc | present in 3 of 3 route rooms, 5 skeletons across the route |
| B. The Cloister's own roster | skeleton, wisp, hexer | 3 kinds to draw and telegraph; wisp and hexer are the ranged and support roles |
| C. A new kind | none exists yet | not measured, needs a new foe card and art |

**Recommendation.** A. Reason: it is the only kind already in every route room, so the art packet (card #65) and the encounter (card #64) cover the whole route with one silhouette set.

## Decision 3: what the gear-farming loop is (card #67)

**What exists today (counts).**

- Relics: **13** = 7 hall pickups (courtyard, cloister, forge, crypt, cinder-foundry, sunken-undercroft, bell-cache) + 2 shop stock (greed_crown 90 at the Lantern Sanctuary, thermal_shock 130 at Silent Clapper Chapel) + 4 arena rewards (rookery, belfry, gauntlet, bell-spire). Pickup positions and the remaining hall assignments are still a placeholder table.
- Merchant stock: 8 items (3 consumables, 3 boons, 2 trinkets, 12-65 shards each).
- Skill tree: 24 nodes, 1,330 points in total to buy everything. Respec costs 10 % of points spent.
- Sources of shards that are authored: 30 at the Moonwell seal, 30 at a sanctuary hearth if you pick shards over a heal. **Shards earned per foe or per route lap are not measured.**
- Measured time cost of a re-run: the 3-room route is **17.1 s** of fighting plus unmeasured traversal. The only long fights are the arenas (gauntlet 76.9 s, rookery 70.8 s; belfry 59.7 s on the 6 of 24 pilot runs that clear).

**Three farm models.**

| model | what is farmed | where it comes from | what it changes | consequence | cost |
|---|---|---|---|---|---|
| G1. Banked shards | shards that bank into skill points | re-finishing any route | the skill tree only; relics reset each adventure (as decided) | works today; a lap of the 3-room route is 17.1 s of fight, so laps are cheap and the loop has no time cost until income is measured and tuned | about 2 cards (measure shard income per lap, tune it) |
| G2. Persistent gear | the 13 relics, kept in the profile | finding them once, then choosing a loadout | gear stats and verbs | reverses the "relics last one adventure" answer; needs a profile field, a save migration and a loadout screen | about 4-5 cards |
| G3. Repeatable elite and arena drops | drops from re-clearing an arena or elite | the four arenas (gauntlet, rookery, belfry, bell-spire) | gear | the only model with a natural time cost (60-77 s fights); clear rates are 3-6 of 6-24 pilot runs and human clear rates are **not measured**; drop tables cannot be designed before this answer | about 5-6 cards |

**Questions #67 asks, and where they stand.** Q5 (does a farm reset) is already decided for relics (they reset per adventure) and for skills and shards (they persist). Q4 (minutes per meaningful upgrade) needs a number from the owners; none exists to measure against yet.

**Recommendation.** G1 now, with a card to measure shard income per lap; revisit G3 after the first-player playtest. Reason: G1 is the only model consistent with every answer already given, and G2 and G3 both need numbers nobody has measured.

## Decision 4: fight-length band policy (card #69 and the standard floor)

**Measured against the current bands** (FIGHT-LENGTH.md; pilot times):

| group | current band | measured | gap |
|---|---|---|---|
| standard rooms (12 with foes) | 15-30 s | 2.9-14.1 s, median about 8 s; all 12 under 15 s, 11 of 12 under 12 s | the research floor of 12 s would put only 1 of 12 in band |
| puzzle (vault, card #55) | 5-15 s | 5.9 s | in band |
| wave arenas | 60-120 s | gauntlet 76.9 s, rookery 70.8 s, bell-spire 72.4 s (3 of 24 clear), belfry 59.7 s (6 of 24 clear; 0.3 s under) | in band or at its edge |
| single named elite | 60-120 s | gale-aerie 11.3 s (press pilot, not re-measured) | 48.7 s under |
| boss | 120-180 s | sanctum 6.4 s (press pilot, one foe; not re-measured with the survivor pilot) | 113.6 s under |

**Two policies.**

| policy | meaning | consequence | cost |
|---|---|---|---|
| P1. Bands are targets | a room outside its band is a defect to retune | 16 rows are outside today; reaching 120 s on the boss by hit points alone means roughly 336 HP instead of 18 (research estimate, a 19x sponge) | many cards: a retune per group, at least 3 |
| P2. Bands describe what ships | FIGHT-LENGTH.md is regenerated from the harness; a room is flagged only when it regresses or is an outlier | no retuning from pilot numbers; the M1 validator and the #47 thresholds become descriptive | 1-2 cards |

**Recommendation.** P2 for the rooms that exist, and use the research numbers as the target for newly authored rooms. Reason: every number above is a scripted-pilot time, and nobody has measured a human fight yet (card #66 will).

## Decision 5: named elites (card #69, question 1)

Research recommendation, relayed on #55: a named single elite gets 25-45 s through phases (a second tell), not more HP; wave arenas keep 60-120 s because waves, not hit points, already make them long.

| option | consequence |
|---|---|
| A. Phases, target 25-45 s for a single named elite; arenas keep 60-120 s | Gale Harrier already has two phases and is the template; Chain Seneschal (16 HP) would need a second tell. About 2-3 cards plus a re-measure |
| B. Keep hit points as the lever | a 16 HP Seneschal cannot honestly fill 60 s without becoming a sponge (research) |
| C. Drop the elite band | the elite row becomes descriptive (this is P2 applied to elites) |

**Recommendation.** A. Reason: it matches the template already in the build and the research, and it needs no HP inflation.

## Decision 6: boss band (card #69, question 2)

| option | band | consequence |
|---|---|---|
| A. 60-90 s with phases | per the research | the Sovereign Beetle changes pattern at half health and calls a short add wave; every boss row in FIGHT-LENGTH.md changes meaning |
| B. Keep 120-180 s | current | needs about 336 HP on an 18 HP boss, or a much larger moveset |
| C. In between, 90-120 s | none | no evidence either way; not measured |

**Recommendation.** A. Reason: the boss is 6.4 s today (pilot), and 60-90 s with phases is reachable without a sponge. The boss has not been measured with the survivor pilot, so the first card in this branch includes that measurement.

## What follows from the answers (not decisions)

The HP and poise pass (card #69, question 4) only starts after Decisions 5 and 6 land and is measured with `npm run measure:fights`.

## Numbers nobody has measured

- Human fight length, in any room (card #66).
- Shards earned per room or per route lap.
- Traversal and dialogue time on the 3-room route.
- The sanctum and gale-aerie under the survivor pilot.
- Human clear rates in the arenas.
