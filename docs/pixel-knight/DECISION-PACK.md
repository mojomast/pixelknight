# Decision pack for the owners: route, gear farm, fight-length bands (card #74)

Status: **decided.** Kyle answered all eight questions on **2026-12-02 18:42 ET** (t35s292; recorded on this card, comment 449). The options, measurements and original recommendations are kept below as the record the answers were made from. Nothing in this pack is implementation.

Sources: [FIGHT-LENGTH.md](./FIGHT-LENGTH.md) (cards #47, #54, #55, #56; all fight times are scripted-pilot times, not human times), [BUILD-SYSTEM.md](./BUILD-SYSTEM.md), [MECHANICS.md](./MECHANICS.md), [SPEC.md](../../SPEC.md), the proposed chapter in PR #40, and the combat-engagement research relayed on #55. Card counts are sizing estimates, not measurements.

## Recorded decisions (Kyle, 2026-12-02 18:42 ET)

1. **Route (#63):** keep Sunlit Courtyard → Flooded Cloister → Sunlit Courtyard → Ash Crypt (option A).
2. **Foe family (#63):** a **new** foe family (option C). None exists yet; a data card and an art packet have to be filed before #64 and #65 can finish.
3. **Lantern Sanctuary (#63):** **required** on the chapter route, not optional.
4. **Chapter length (#63):** 10–15 minutes is the target for a **first-time** player.
5. **Gear farm (#67):** **G2, persistent gear.** Relics carry over in the profile. This **supersedes** the 2026-12-02 06:44 ET answer that relics last one adventure.
6. **Band policy (#69):** **P1.** Bands are targets for **all** rooms: a room outside its band is a defect to retune. The standard-room target is **12–25 s** (research recommendation already adopted 2026-12-02 16:12 ET). Puzzle stays 5–15 s. Wave arenas stay 60–120 s.
7. **Elites (#69):** named single elites get **phases**, target **25–45 s**. Wave arenas keep 60–120 s.
8. **Boss (#69):** adopt **60–90 s with phases**, replacing 120–180 s.

The modest HP and poise pass starts only after 7 and 8 land, and is measured with `npm run measure:fights`.

## Already decided (do not reopen)

- 45-60 minutes to first completion, built for replay; replay is build-driven (gear farming plus a large respec-able skill tree); NG+ deferred (SPEC.md).
- Skill tree: 24 nodes, respec at shrines, shards bank 1:1 into skill points, skill tree and merchant use separate currencies (BUILD-SYSTEM.md section 7).
- Two relic shops at 90 and 130 shards; 4 arena-reward relics stay (owner answers, 2026-12-02 06:44 ET). The same answers said relics last one adventure; that clause is **superseded** by decision 5 above.
- Plate Vault is a puzzle room with a 5-15 s guard fight (card #55).

---

## Decision 1: the first-chapter route (card #63, questions 1, 3 and 4)

**Decided 2026-12-02 18:42 ET (Kyle, t35s292):** option A, the proposed route; Lantern Sanctuary is required; 10–15 minutes is the first-time-player target.

**What the proposal is.** Sunlit Courtyard, then Flooded Cloister (earn Phase Step), back through the Courtyard, west through the Phase gate to Ash Crypt (earn Rook Climb, the end of the playtest). Lantern Sanctuary sits south of the Courtyard. The Cloister is a dead end for the route, so the Courtyard is visited twice. With the Sanctuary required, the chapter is four rooms.

| room | on route as | foes (measured roster) | fight time, mean s (3 seeds) | what the player learns | free relic after the hall is cleared |
|---|---|---|---|---|---|
| Sunlit Courtyard | start, hub, shrine | 6: beetle, skeleton, gargoyle (asleep), 3 mites | 2.9 | movement, spin against the mite pack, the shrine | cinder_edge |
| Flooded Cloister | Phase Step grant | 4: 2 skeletons, wisp, hexer | 5.8 | Phase Step; deflect or interrupt a ranged and a support foe | aegis_crest |
| Ash Crypt | Rook Climb grant, end | 5: 2 skeletons, wisp, hexer, bulwark | 8.4 | Rook Climb; flank a shielded tank | vampiric_chalice |
| Lantern Sanctuary | required (was proposed optional) | none | - | rest: heal or 30 shards; shop (greed_crown, 90 shards) | none (shop) |

Measured fighting on the three combat rooms adds up to **17.1 s**. Everything else on a 10-15 minute route (walking, dialogue, the gate, learning) has **not been measured**. At the SPEC average (45-60 min over 26 areas, about 1.7-2.3 min per area), 3 rooms is about 5-7 minutes and 4 rooms about 7-9 minutes. 10-15 minutes is roughly 1.5-2 times a four-room average, which fits a first-time player who is learning.

**Alternatives that were considered.**

| option | change | consequence in numbers | cost |
|---|---|---|---|
| A. As proposed | 3 combat rooms plus Sanctuary | 17.1 s fight time, 3 free relics, 1 shop | 0 extra cards |
| B. Cut the Sanctuary | 3 rooms only | same 17.1 s; the only shop and the heal-or-shards rest leave the chapter | 0 extra cards |
| C. Extend the Cloister | longer Cloister fight | Cloister is 5.8 s; the standard floor is 15 s (9.2 s under) and the research band floor is 12 s (6.2 s under) | overlaps the Cloister encounter card (#64); about 1 card |

The original recommendation was A with the Sanctuary optional. Kyle kept A and made the Sanctuary required.

## Decision 2: one shared foe family (card #63, question 2)

**Decided 2026-12-02 18:42 ET (Kyle, t35s292):** option C, a new foe family.

The skeleton appears in all three route rooms (1 in the Courtyard, 2 in the Cloister, 2 in the Crypt). The Cloister's own roster is three kinds (skeleton, wisp, hexer), which would be three art families.

| option | family | evidence |
|---|---|---|
| A. Skeleton | one kind, fodder role, 0.42 s tell, counter: step outside the slash arc | present in 3 of 3 route rooms, 5 skeletons across the route |
| B. The Cloister's own roster | skeleton, wisp, hexer | 3 kinds to draw and telegraph; wisp and hexer are the ranged and support roles |
| C. A new kind | none exists yet | not measured, needs a new foe card and art |

The original recommendation was A. The new family has no name, role, tell or art yet, so #64 and #65 stay blocked on those follow-up cards.

## Decision 3: what the gear-farming loop is (card #67)

**Decided 2026-12-02 18:42 ET (Kyle, t35s292):** G2, persistent gear. Relics carry over in the profile. This supersedes the 2026-12-02 06:44 ET answer that relics last one adventure.

**What exists today (counts).**

- Relics: **13** = 7 hall pickups (courtyard, cloister, forge, crypt, cinder-foundry, sunken-undercroft, bell-cache) + 2 shop stock (greed_crown 90 at the Lantern Sanctuary, thermal_shock 130 at Silent Clapper Chapel) + 4 arena rewards (rookery, belfry, gauntlet, bell-spire). Pickup positions and the remaining hall assignments are still a placeholder table.
- Merchant stock: 8 items (3 consumables, 3 boons, 2 trinkets, 12-65 shards each).
- Skill tree: 24 nodes, 1,330 points in total to buy everything. Respec costs 10 % of points spent.
- Sources of shards that are authored: 30 at the Moonwell seal, 30 at a sanctuary hearth if you pick shards over a heal. **Shards earned per foe or per route lap are not measured.**
- Measured time cost of a re-run: the 3-room route is **17.1 s** of fighting plus unmeasured traversal. The only long fights are the arenas (gauntlet 76.9 s, rookery 70.8 s; belfry 59.7 s on the 6 of 24 pilot runs that clear).

**Three farm models.**

| model | what is farmed | where it comes from | what it changes | consequence | cost |
|---|---|---|---|---|---|
| G1. Banked shards | shards that bank into skill points | re-finishing any route | the skill tree only; relics reset each adventure | works today; a lap of the 3-room route is 17.1 s of fight, so laps are cheap and the loop has no time cost until income is measured and tuned | about 2 cards (measure shard income per lap, tune it) |
| G2. Persistent gear | the 13 relics, kept in the profile | finding them once, then choosing a loadout | gear stats and verbs | needs a profile field, a save migration and a loadout screen | about 4-5 cards |
| G3. Repeatable elite and arena drops | drops from re-clearing an arena or elite | the four arenas (gauntlet, rookery, belfry, bell-spire) | gear | the only model with a natural time cost (60-77 s fights); clear rates are 3-6 of 6-24 pilot runs and human clear rates are **not measured**; drop tables cannot be designed before this answer | about 5-6 cards |

**Questions #67 asks, and where they stand.** Q1–Q3 and Q5 are answered by G2: the farm is the 13 relics, found once (halls, shops, arenas), kept on the profile, and chosen as a loadout; they change gear stats and verbs, and they no longer reset with a new adventure. Skills and shards already persist. Q4 (minutes per meaningful upgrade) was answered 2026-12-02 18:50 ET (Kyle, t37s303; #67 comment 451): one meaningful upgrade every about 10 minutes, as a target, nothing measured against it yet.

The original recommendation was G1.

## Decision 4: fight-length band policy (card #69 and the standard floor)

**Decided 2026-12-02 18:42 ET (Kyle, t35s292):** P1, bands are targets for all rooms. The standard-room target is 12–25 s (research recommendation already adopted 2026-12-02 16:12 ET).

**Measured against the current bands** (FIGHT-LENGTH.md; pilot times):

| group | current band | measured | gap |
|---|---|---|---|
| standard rooms (12 with foes) | 15-30 s | 2.9-14.1 s, median about 8 s; all 12 under 15 s, 11 of 12 under 12 s | under the 12-25 s target, only 1 of 12 is in band (cinder-foundry, 14.1 s) |
| puzzle (vault, card #55) | 5-15 s | 5.9 s | in band |
| wave arenas | 60-120 s | gauntlet 76.9 s, rookery 70.8 s, bell-spire 72.4 s (3 of 24 clear), belfry 59.7 s (6 of 24 clear; 0.3 s under) | in band or at its edge |
| single named elite | 60-120 s | gale-aerie 11.3 s (press pilot, not re-measured) | 48.7 s under the old band; also under the new 25-45 s target |
| boss | 120-180 s | sanctum 6.4 s (press pilot, one foe; not re-measured with the survivor pilot) | 113.6 s under the old band; well under the new 60-90 s target |

**Two policies.**

| policy | meaning | consequence | cost |
|---|---|---|---|
| P1. Bands are targets | a room outside its band is a defect to retune | 16 rows are outside today; reaching 120 s on the boss by hit points alone means roughly 336 HP instead of 18 (research estimate, a 19x sponge). With the 12-25 s standard and the 60-90 s boss targets, the work is a retune of the under-band standard rooms plus the elite and boss phase cards, not a sponge | many cards: a retune per group, at least 3 |
| P2. Bands describe what ships | FIGHT-LENGTH.md is regenerated from the harness; a room is flagged only when it regresses or is an outlier | no retuning from pilot numbers; the M1 validator and the #47 thresholds become descriptive | 1-2 cards |

The original recommendation was P2 for existing rooms.

## Decision 5: named elites (card #69, question 1)

**Decided 2026-12-02 18:42 ET (Kyle, t35s292):** option A. Named single elites get phases, target 25–45 s; wave arenas keep 60–120 s.

Research recommendation, relayed on #55: a named single elite gets 25-45 s through phases (a second tell), not more HP; wave arenas keep 60-120 s because waves, not hit points, already make them long.

| option | consequence |
|---|---|
| A. Phases, target 25-45 s for a single named elite; arenas keep 60-120 s | Gale Harrier already has two phases and is the template; Chain Seneschal (16 HP) would need a second tell. About 2-3 cards plus a re-measure |
| B. Keep hit points as the lever | a 16 HP Seneschal cannot honestly fill 60 s without becoming a sponge (research) |
| C. Drop the elite band | the elite row becomes descriptive (this is P2 applied to elites) |

## Decision 6: boss band (card #69, question 2)

**Decided 2026-12-02 18:42 ET (Kyle, t35s292):** option A, 60–90 s with phases, replacing 120–180 s.

Amended 2026-12-05 09:51 ET (Kyle, via comment 1377, card #163): 12-25 s from Ash Crypt on; courtyard + cloister get a 3-11 s opening ramp band (floor set to 2.5 for the measured 2.877 s courtyard mean).

| option | band | consequence |
|---|---|---|
| A. 60-90 s with phases | per the research | the Sovereign Beetle changes pattern at half health and calls a short add wave; every boss row in FIGHT-LENGTH.md changes meaning |
| B. Keep 120-180 s | current | needs about 336 HP on an 18 HP boss, or a much larger moveset |
| C. In between, 90-120 s | none | no evidence either way; not measured |

The boss has not been measured with the survivor pilot, so the first card in this branch includes that measurement.

## What follows from the answers (not implementation)

These are proposed follow-up cards for frank-bot to create. This pack does not create them and does not start the work.

1. Write the decided route, the required Sanctuary and the first-time 10–15 minute target into [FIRST-CHAPTER.md](https://github.com/mojomast/pixelknight/blob/codex/first-chapter-collaboration/docs/pixel-knight/FIRST-CHAPTER.md) (the PR #40 proposal). About 1 card, or it can land as the last slice of #63.
2. New foe family, data: name, role, tell, counter, HP and poise, and a kind in the foe table. About 1 card. #64 and #65 cannot finish without it.
3. New foe family, art packet (the #65 work, aimed at the new family). About 1 card, or #65 once unblocked. The packet validator (#80) should land first.
4. G2 persistent gear, about 4–5 cards: a profile field for owned relics; a save migration; a loadout screen (choose which relics go into the next adventure); find-once placement semantics; write the answers into [BUILD-SYSTEM.md](./BUILD-SYSTEM.md).
5. Update the published band table and the M1 / #47 validator to the new targets (standard 12–25 s, named elite 25–45 s, arenas 60–120 s, boss 60–90 s, puzzle 5–15 s). About 1 card. Do this before the retunes so the harness flags the right rooms.
6. Rebalance the 11 of 12 standard rooms that sit under the 12 s floor to the 12–25 s target. About 1–2 cards. cinder-foundry (14.1 s) is already in band.
7. Named-elite phases (25–45 s), using Gale Harrier as the template; include a survivor-pilot re-measure of gale-aerie (11.3 s today on the press pilot). About 2–3 cards.
8. Boss phases (60–90 s), including a survivor-pilot measurement of the sanctum (6.4 s today on the press pilot, one foe). About 1–2 cards.
9. The modest HP and poise pass, only after 7 and 8 land, measured with `npm run measure:fights`. About 1 card.

## Numbers nobody has measured

- Human fight length, in any room (card #66).
- Shards earned per room or per route lap.
- Traversal and dialogue time on the four-room route.
- The sanctum and gale-aerie under the survivor pilot.
- Human clear rates in the arenas.
- Minutes per meaningful upgrade: the target is about 10 min (Kyle, 18:50 ET, #67 comment 451); nothing has been measured against it.
