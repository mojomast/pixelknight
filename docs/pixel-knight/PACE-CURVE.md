# Pacing curve: measured against designed (card #71)

Status: **the curve's targets are now data in `src/content/areas.ts` (`FIGHT_TARGET_S`). No fight, foe or spawning number was changed by this card.** The shape is a design choice and the owners may move any number in that table without touching code. Section 3 is the curve, section 8 is the measured-vs-target table.

## 1. Inputs

- **Designed intensity** (0 to 1 per area) is already in `src/content/areas.ts` and described in `src/pacing.ts`. It is the designer's curve: it rises along the critical path, forms a sawtooth with rests, and the boss room is exactly 1.
- **Measured fight length** is in [FIGHT-LENGTH.md](./FIGHT-LENGTH.md): the survivor pilot where it exists (vault, rookery, gauntlet, belfry, bell-spire), the press pilot elsewhere. Both pilots play a knight with **no build** (no relics, no skill tree), so a real player with a build will be faster.
- **Bands** are the decided ones in section 3 (DECISION-PACK, Kyle 2026-12-02). The measurement tables in FIGHT-LENGTH.md still show the older M1 bands until card #87 lands.

## 2. The curve: what the data says

Across the 12 standard rooms that have a measurement, the rank correlation between designed intensity and measured fight length is **0.21**: the fights are barely ordered by how hard the room is meant to be. Examples: `bell-cache` (intensity 0.48) is the second-shortest standard fight at 4.4 s, while `ossuary-garden` (0.40) takes 11.1 s; `gale-aerie`, a mini-boss hall at 0.68, takes 11.3 s, about the length of a forge.

## 3. Targets for the standard rooms (decided: intensity-shaped)

**Update 2026-12-03:** the bands are decided. Kyle (card #74, 2026-12-02 18:42 ET, DECISION-PACK decisions 6 to 8) set: standard rooms 12-25 s, puzzle 5-15 s, wave arenas 60-120 s, single named elites 25-45 s with phases, boss 60-90 s with phases. Bands are targets, so a room outside its band is a defect (P1). The 120-180 s boss band and the 15-30 s standard band used in the first version of this page are superseded, and the elite, boss and arena work belongs to cards #87, #88, #89 and #93. The answer to the last open question is the **shape inside the standard band**: the band alone says nothing about which room is longer, so the target is scaled by designed intensity — 12 s at the lowest measured intensity, 25 s at the highest (section 7, answer 1).

Table: the lowest-intensity standard room gets 12 s, the highest 25 s, the rest in proportion to designed intensity. This is arbitrary on purpose; it exists so there is a number to argue with. The alternative is a flat 12 s floor for all (what #93 does today). Gap = target minus measured.

| area | intensity | measured s | intensity-shaped target s | gap s (target − measured) |
|---|---|---|---|---|
| courtyard | 0.15 | 2.9 | 12 | 9.1 |
| cloister | 0.22 | 5.8 | 14 | 8.2 |
| crypt | 0.35 | 7.9 | 19 | 10.9 |
| forge | 0.38 | 9.1 | 19 | 9.9 |
| sunken-undercroft | 0.38 | 8.2 | 19 | 10.8 |
| ossuary-garden | 0.40 | 11.1 | 20 | 8.9 |
| saltglass-cache | 0.44 | 13.4 | 21 | 7.6 |
| sunken-cache | 0.45 | 7.2 | 22 | 14.8 |
| bell-cache | 0.48 | 4.4 | 23 | 18.6 |
| cinder-cache | 0.50 | 7.9 | 23 | 15.1 |
| ossuary-cache | 0.52 | 7.2 | 24 | 16.8 |
| cinder-foundry | 0.55 | 12.7 | 25 | 12.3 |

Measured values are from the fresh run in section 8 (the forge row is the 9.1 s press row, no longer mixed with the older 11.4 s). Targets are data: `FIGHT_TARGET_S` in `src/content/areas.ts`, locked to the shape by `tests/pk-fight-targets.test.mjs`.

## 4. Where scaling cannot be the answer

Ratios below use the old bands from the first version except where noted. The card says: do not raise HP globally to hit a target, and if a foe *type* has to change, say so. Ratio to reach each band minimum, from the measurements:

| Room | Needs | What that means |
|---|---|---|
| `sanctum` (boss) | 9.4x to the 60 s floor (18.8x to the old 120 s) | Decided: phases, not hit points (card #89). |
| `gale-aerie` (mini-boss) | 2.2x to the 25 s floor (5.3x to the old 60 s) | Decided: phases, 25-45 s (card #88). |
| `courtyard` | 5.2x | The opener at 2.9 s. Probably fine as an opener; the owners may want a lower band for it instead of a longer fight. |
| `bell-cache` | 3.4x | Eight foes dying in 4.4 s means they are mostly fodder. A foe *type* or count change, not HP. |
| `cloister` | 2.6x | |
| `crypt`-kind rooms (`sunken-cache`, `ossuary-cache`, `sunken-undercroft`, `crypt`) | 1.5x to 2.1x | |
| `forge`-kind rooms (`forge`, `cinder-foundry`, `cinder-cache`) | 1.1x to 1.9x | Closest to band. |

Rooms already in band: `rookery`, `gauntlet`, `bell-spire`, `vault`. `belfry` is 0.3 s under its minimum.

## 5. Spikes and rests

By designed intensity the spikes are `sanctum` (1.00), `bell-spire` (0.85), `gauntlet` (0.78), `belfry` (0.75), `rookery` (0.72) and `gale-aerie` (0.68), and `src/pacing.ts` documents the rule that every peak of 0.7 or more touches a rest of 0.4 or less (I did not re-check that rule here). Of those, only `bell-spire`, `gauntlet` and `rookery` are in their band today. Whether those should stay the three hardest moments is the owners' call; I changed none of it.

## 6. What I could not do

- **Reconcile with R4 (13 relics) and R3 (24 nodes).** The pilots play without a build, so the measurements say nothing about how much a build shortens a fight. Without that number I cannot say how much room the curve leaves for the build. A build-on pilot run is the missing measurement.
- **Measured-vs-target after a change.** There is no change to measure. After the owners pick targets, `npm run measure:fights` produces that table.
- **Survivorship in the elite rows.** Most survivor runs hit the 150 s cap (see FIGHT-LENGTH.md), so the elite means are for runs the pilot finished.

## 7. Answers, and what is left

The three questions this page carried are answered from the code and the decisions already on the board; nothing here waits on an owner.

1. **Shape inside 12-25 s: intensity-shaped, with the table in section 3.** 12 s at the lowest measured intensity, 25 s at the highest, in proportion between. Reason: the engine already scales foes with intensity — `src/pacing.ts:163` `foeBudget` is `round(intensity * 6)` (`src/pacing.ts:167`) scaled by difficulty and monotonic in intensity, and `src/pacing.ts:20-24` documents the designed curve as a rising sawtooth along the critical path. A flat 12 s floor (what #93 says today) would put a one-foe courtyard and a nine-foe forge in the same band, erasing the curve the data already encodes.
2. **The opening courtyard (2.9 s): a stated exception in #87's table, not a retune.** `src/content/areas.ts:92` gives it intensity 0.15, so `foeBudget` is 1 (`src/pacing.ts:163-172`); 2.9 s is the whole fight because there is one foe. Reaching 12 s there means inflating that foe's hit points, which this card forbids.
3. **Build reconciliation (R3, R4): card #112 owns it.** A build-on pilot run is measured there before #93 retunes anything; the bands here describe a knight with no relics and no tree.

The targets are now data (`FIGHT_TARGET_S` in `src/content/areas.ts`), the measured-vs-target table is in section 8, and the rooms still under band are tracked on #148 (mechanic work) and the elite/boss cards.

## 8. Measured vs target after card #93

| area | intensity | target s | measured s | gap s | band |
|---|---|---|---|---|---|
| courtyard | 0.15 | 12 | 2.9 | -9.1 | out |
| cloister | 0.22 | 14 | 5.8 | -8.2 | out |
| crypt | 0.35 | 19 | 7.9 | -10.9 | out |
| forge | 0.38 | 19 | 9.1 | -9.9 | out |
| sunken-undercroft | 0.38 | 19 | 8.2 | -10.8 | out |
| ossuary-garden | 0.40 | 20 | 11.1 | -8.9 | out |
| saltglass-cache | 0.44 | 21 | 13.4 (survivor, 6 seeds; press dies on all 3) | -7.6 | in band |
| sunken-cache | 0.45 | 22 | 7.2 | -14.8 | out |
| bell-cache | 0.48 | 23 | 4.4 | -18.6 | out |
| cinder-cache | 0.50 | 23 | 7.9 | -15.1 | out |
| ossuary-cache | 0.52 | 24 | 7.2 | -16.8 | out |
| cinder-foundry | 0.55 | 25 | 12.7 | -12.3 | in band (12.7 s), 12.3 s under the shaped target |

2 of 12 standard rooms are inside the decided band; 10 are under it.

Method: press pilot, seeds FL-1..FL-3, no build, `npm run measure:fights`, measured 2026-12-05 on main `5dcb297`. Gap = target minus measured (negative = short of target).

Owner: the residual gaps are #148's mechanic work and the elite/boss cards, not this card.
