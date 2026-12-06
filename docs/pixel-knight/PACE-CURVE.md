# Pacing curve: measured against designed (card #71)

Status: **the curve's targets are now data in `src/content/areas.ts` (`FIGHT_TARGET_S`). No fight, foe or spawning number was changed by this card.** The shape is a design choice and the owners may move any number in that table without touching code. The opening two rooms (`courtyard`, `cloister`) were moved out of the per-room table by the owner's 2026-12-05 decision (card #163): they are a ramp with their own 2.5-11 s band, and the standard 12-25 s band applies from `crypt` (Ash Crypt) on. Section 3 is the curve, section 8 is the measured-vs-target table.

## 1. Inputs

- **Designed intensity** (0 to 1 per area) is already in `src/content/areas.ts` and described in `src/pacing.ts`. It is the designer's curve: it rises along the critical path, forms a sawtooth with rests, and the boss room is exactly 1.
- **Measured fight length** is in [FIGHT-LENGTH.md](./FIGHT-LENGTH.md): the survivor pilot where it exists (vault, rookery, gauntlet, belfry, bell-spire), the press pilot elsewhere. Both pilots play a knight with **no build** (no relics, no skill tree), so a real player with a build will be faster.
- **Bands** are the decided ones in section 3 (DECISION-PACK, Kyle 2026-12-02). The measurement tables in FIGHT-LENGTH.md still show the older M1 bands until card #87 lands.

## 2. The curve: what the data says

Across the 12 standard rooms that have a measurement, the rank correlation between designed intensity and measured fight length is **0.21**: the fights are barely ordered by how hard the room is meant to be. Examples: `bell-cache` (intensity 0.48) is the second-shortest standard fight at 4.4 s, while `ossuary-garden` (0.40) takes 11.1 s; `gale-aerie`, a mini-boss hall at 0.68, takes 11.3 s, about the length of a forge.

## 3. Targets for the ten standard rooms from Ash Crypt on (decided: intensity-shaped)

**Update 2026-12-03:** the bands are decided. Kyle (card #74, 2026-12-02 18:42 ET, DECISION-PACK decisions 6 to 8) set: standard rooms 12-25 s, puzzle 5-15 s, wave arenas 60-120 s, single named elites 25-45 s with phases, boss 60-90 s with phases. Bands are targets, so a room outside its band is a defect (P1). The 120-180 s boss band and the 15-30 s standard band used in the first version of this page are superseded, and the elite, boss and arena work belongs to cards #87, #88, #89 and #93. The answer to the last open question is the **shape inside the standard band**: the band alone says nothing about which room is longer, so the target is scaled by designed intensity — 12 s at the lowest measured intensity, 25 s at the highest (section 7, answer 1).

**Update 2026-12-05:** Kyle (09:51 ET, recorded on card #163): "keep the opening rooms short as a ramp with their own ~3–11 s band; 12–25 s applies from Ash Crypt on". `courtyard` and `cloister` are the opening ramp band 2.5-11 s and have no per-room target. The targets cover the ten standard rooms from Ash Crypt on: 12 s at intensity 0.35 (`crypt`), 25 s at 0.55 (`cinder-foundry`), the rest in proportion to designed intensity.

Table: the ten targeted rooms follow that shape. This is arbitrary on purpose; it exists so there is a number to argue with. The alternative is a flat 12 s floor for all (what #93 does today). Gap = target minus measured.

| area | intensity | measured s | intensity-shaped target s | gap s (target − measured) |
|---|---|---|---|---|
| courtyard | 0.15 | 2.9 | opening band 2.5-11 | in band |
| cloister | 0.22 | 5.8 | opening band 2.5-11 | in band |
| crypt | 0.35 | 7.9 | 12 | 4.1 |
| forge | 0.38 | 9.1 | 14 | 4.9 |
| sunken-undercroft | 0.38 | 8.2 | 14 | 5.8 |
| ossuary-garden | 0.40 | 11.1 | 15 | 3.9 |
| saltglass-cache | 0.44 | 13.4 | 18 | 4.6 |
| sunken-cache | 0.45 | 7.2 | 19 | 11.8 |
| bell-cache | 0.48 | 4.4 | 20 | 15.6 |
| cinder-cache | 0.50 | 7.9 | 22 | 14.1 |
| ossuary-cache | 0.52 | 7.2 | 23 | 15.8 |
| cinder-foundry | 0.55 | 12.7 | 25 | 12.3 |

Measured values are from the fresh run in section 8 (the forge row is the 9.1 s press row, no longer mixed with the older 11.4 s). Targets are data: `FIGHT_TARGET_S` in `src/content/areas.ts`, locked to the shape by `tests/pk-fight-targets.test.mjs`.

## 4. Where scaling cannot be the answer

Ratios below use the old bands from the first version except where noted. The card says: do not raise HP globally to hit a target, and if a foe *type* has to change, say so. Ratio to reach each band minimum, from the measurements. The `direction` column is the data answer — what moves, if anything — and **no HP number is changed by this card**; every row is an input for #93 (retune) or #163 (standard-band content):

| Room | Ratio to band floor | direction | What that means |
|---|---|---|---|
| `sanctum` (boss) | 9.4x to the 60 s floor (18.8x to the old 120 s) | `phases` | Decided: phases, not hit points (card #89). Measured effect of the phase: +3 s. |
| `gale-aerie` (mini-boss) | 2.2x to the 25 s floor (5.3x to the old 60 s) | `phases` | Decided: phases, 25-45 s (card #88). Now 30 s, in band. |
| `courtyard` | 5.2x | `band-exception` | Decided: the opener keeps its short fight (2.9 s, one foe) as the opening ramp, band 2.5-11 s (Kyle 2026-12-05, card #163). No retune. |
| `bell-cache` | 3.4x | `type-or-count` | Eight foes dying in 4.4 s means they are mostly fodder. A foe *type* or count change, not HP. |
| `cloister` | 2.6x | `type-or-count` | One of the ten standard rooms tracked on #163. |
| `crypt`-kind rooms (`sunken-cache`, `ossuary-cache`, `sunken-undercroft`, `crypt`) | 1.5x to 2.1x | `type-or-count` | Same: room content, not a multiplier. |
| `forge`-kind rooms (`forge`, `cinder-foundry`, `cinder-cache`) | 1.1x to 1.9x | `hold` | Closest to band; `cinder-foundry` already lands inside 12-25 s. |

Rooms already in band: `rookery`, `gauntlet`, `bell-spire`, `vault`. `belfry` is in its 60-120 s arena band at 60.1 s (the 59.7 s / -0.3 s figure in older text is superseded by the 24-seed follow-up row).

## 5. Spikes and rests

The card asks for the three or four places difficulty is meant to spike. By designed intensity (`src/pacing.ts` `INTENSITY`) they are these four, and each one's measured duration is banded below (survivor pilot, seeds FL-1..FL-6; `belfry` and `bell-spire` at 24 seeds — `docs/pixel-knight/FIGHT-LENGTH.md`, follow-up table):

| Spike | intensity | band s | measured s | in band | what follows it in `AREAS` order |
|---|---|---|---|---|---|
| `sanctum` | 1.00 | 60-90 | 77.6 | yes | `sanctuary` 0.05 (rest) |
| `bell-spire` | 0.85 | 60-120 | 71.4 | yes | `bell-chapel` 0.04 (rest) |
| `gauntlet` | 0.78 | 60-120 | 76.5 | yes | `cinder-foundry` 0.55 (combat, not a rest) |
| `belfry` | 0.75 | 60-120 | 60.1 | yes, at the floor | `sanctum` 1.00 (a second peak) |

Data notes: all four sit inside their bands; `belfry` is 60.1 s against a 60 s floor, i.e. at the edge. The rule `src/pacing.ts` documents ("every peak >= 0.7 touches a rest <= 0.4") holds for `sanctum` and `bell-spire` in `AREAS` order only — `rookery` (0.72) and `belfry` (0.75) are back-to-back peaks with no rest between them, and `gauntlet` is followed by a 0.55 room. That is a property of the map table, not a fight-length change, and I changed none of it: whether those four should stay the hardest moments is the owners' call (#163 carries the ten short standard rooms).

**Scope of this page:** what this card changed is the duration targets only (`FIGHT_TARGET_S`). The `direction` column in section 4 and the spike table above are measured data and proposals for #93 / #163; no foe, spawn or HP number moves on this branch.

## 6. What I could not do

- **Reconcile with R4 (13 relics) and R3 (24 nodes).** The pilots play without a build, so the measurements say nothing about how much a build shortens a fight. Without that number I cannot say how much room the curve leaves for the build. A build-on pilot run is the missing measurement.
- **Measured-vs-target *after* the retune.** Section 8 is measured on main `5dcb297` with the targets in place but **before** #93 changes any foe or spawn number, so it is a before table. The after table needs #93 to land; `npm run measure:fights` produces it then, against the same 12 standard rooms.
- **Survivorship in the elite rows.** Most survivor runs hit the 150 s cap (see FIGHT-LENGTH.md), so the elite means are for runs the pilot finished.

## 7. Answers, and what is left

The three questions this page carried are answered from the code and the decisions already on the board; nothing here waits on an owner.

1. **Shape inside 12-25 s: intensity-shaped, with the table in section 3.** 12 s at the lowest measured intensity, 25 s at the highest, in proportion between. Reason: the engine already scales foes with intensity — `src/pacing.ts:163` `foeBudget` is `round(intensity * 6)` (`src/pacing.ts:167`) scaled by difficulty and monotonic in intensity, and `src/pacing.ts:20-24` documents the designed curve as a rising sawtooth along the critical path. A flat 12 s floor (what #93 says today) would put a one-foe courtyard and a nine-foe forge in the same band, erasing the curve the data already encodes.
2. **The opening courtyard (2.9 s): the opening ramp band, not a retune.** `src/content/areas.ts:92` gives it intensity 0.15, so `foeBudget` is 1 (`src/pacing.ts:163-172`); 2.9 s is the whole fight because there is one foe. Kyle's 2026-12-05 call (card #163) answers it: the courtyard keeps its short fight as the ramp, in the opening band 2.5-11 s, so no 12-25 s target applies and no hit points change.
3. **Build reconciliation (R3, R4): card #112 owns it.** A build-on pilot run is measured there before #93 retunes anything; the bands here describe a knight with no relics and no tree.

The targets are now data (`FIGHT_TARGET_S` in `src/content/areas.ts`), the measured-vs-target table is in section 8, and the rooms still under band are tracked on #148 (mechanic work) and the elite/boss cards.

## 8. Measured vs target on main `5dcb297` (before #93)

| area | intensity | target s | measured s | gap s | band |
|---|---|---|---|---|---|
| courtyard | 0.15 | 2.5-11 | 2.9 | - | in band |
| cloister | 0.22 | 2.5-11 | 5.8 | - | in band |
| crypt | 0.35 | 12 | 7.9 | -4.1 | out |
| forge | 0.38 | 14 | 9.1 | -4.9 | out |
| sunken-undercroft | 0.38 | 14 | 8.2 | -5.8 | out |
| ossuary-garden | 0.40 | 15 | 11.1 | -3.9 | out |
| saltglass-cache | 0.44 | 18 | 13.4 (survivor, 6 seeds; press dies on all 3) | -4.6 | in band |
| sunken-cache | 0.45 | 19 | 7.2 | -11.8 | out |
| bell-cache | 0.48 | 20 | 4.4 | -15.6 | out |
| cinder-cache | 0.50 | 22 | 7.9 | -14.1 | out |
| ossuary-cache | 0.52 | 23 | 7.2 | -15.8 | out |
| cinder-foundry | 0.55 | 25 | 12.7 | -12.3 | in band (12.7 s), 12.3 s under the shaped target |

4 of 12 standard rooms are inside their decided band (courtyard and cloister in the opening ramp, `saltglass-cache` and `cinder-foundry` in 12-25 s); 8 are under it.

Method: press pilot, seeds FL-1..FL-3, no build, `npm run measure:fights`, measured 2026-12-05 on main `5dcb297`. Gap = target minus measured (negative = short of target).

Owner: the residual gaps are #148's mechanic work and the elite/boss cards, not this card.
