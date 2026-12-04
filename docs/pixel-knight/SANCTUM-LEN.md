# Sanctum boss length (card #140, slices C-E)

This page classifies the six `FL` sanctum seeds as boss-engaged or not and reports the survivor fight length. Slice C retunes the fight with add waves only: the phase table owes several sequential waves per phase and the boss stays warded until the current wave is cleared, so no boss HP is inflated (still 21 in this setup; `18` base). The 60-90 s band is recorded in [FIGHT-LENGTH.md](FIGHT-LENGTH.md).

## Slice D: the stranded wave shade

Slice C left FL-4 and FL-6 capped at 240 s with the boss warded and one wave shade still at full HP in
`patrol`. The cause is the spawn state, not the ward rule: `spawnFoe` starts a shade in `patrol`, and
the shade patrol only walks at the knight when `lineClear` is true. When a solid prop sits between the
shade and the knight, the shade wanders on its seeded goal while the warded boss waits for that wave,
so neither side can end the fight. A real player can be stuck the same way.

The fix is in [`src/core/foephases.ts`](../../src/core/foephases.ts) and
[`src/enemy.ts`](../../src/enemy.ts): `huntsKnight` marks a shade whose `summonedBy` is set as a wave
shade, and the shade patrol branch closes on the knight for those foes even when sight is blocked.
Ordinary shades keep their sight-gated patrol, and the ward check is unchanged.

## Slice E: eight waves per phase

Slice D measured a mean fight of 56.7 s over 13 waves (32 shades): all six seeds engaged and cleared,
but the mean was a few seconds under the 60-90 s band. Time in this fight is roughly linear in the
number of shades killed, so slice E raises only the phase table's `waves` counts in
[`src/content/foes.ts`](../../src/content/foes.ts): phase 2 owes 8 waves of 2 shades and phase 3 owes
8 waves of 3, 40 shades total instead of 32. `adds` and the boss HP are untouched, so the fight gets
longer through phases and waves, not HP inflation.

Estimate: at the slice D per-shade cost, 40 shades is 40/32 = 1.25 times the 32-shade fight, which
puts the mean near 70 s, comfortably inside 60-90 s and still far under the 240 s cap. This is an
estimate only; the table below is regenerated from a real run and is never edited by hand.

## Retune after #145: three shades per phase-2 wave

Once #145 made the harness deterministic, the 8-of-2 / 8-of-3 table measured FL-4 at 57.97 s (under
60) and FL-5 at 92.78 s (over 90), so only four of six seeds were in the band. A no-commit sweep (check
run W140) varied `waves`, `adds` and the phase `atHp` thresholds one at a time. Phase 2 calling 3 shades
per wave (8 waves of 3 in both phases, 48 shades, boss HP unchanged) was the only variant with all six
seeds well inside 60-90 s, so it is the shipped tune. The table below is the real run of that build.

## Slice E: the sidestep control seeds

`huntsKnight` in [`src/core/foephases.ts`](../../src/core/foephases.ts) is restricted to wave-spawned
shades: it returns true only for a shade whose `summonedBy` is set, and only
[`src/systems/bosswave.ts`](../../src/systems/bosswave.ts) sets that field, so fights outside the
sanctum wave keep their sight-gated patrol.

Measured at 2e2f8d3 (check run G140j), each seed run with the sidestep off and on: FL-3, FL-5 and FL-6
are identical in both modes (ttk, duration, fightS, engageS, hitsTaken, damageFrames). FL-1, FL-2 and
FL-4 cap at 240 s without the sidestep (FL-1 engages at 1.25 s, then the straight pilot wedges during
the add-wave chase; FL-2 and FL-4 never reach the boss). So FL-1 is no longer an unblocked control,
and `tests/pk-140-pilot-sidestep.test.mjs` now checks FL-3, FL-5 and FL-6 instead.

## Method

Each seed is run through the M5 sweep harness cell `area:sanctum` with pilot `survivor`, the shipped `DEFAULT_WEIGHT` and the slice-A pilot `sidestep` enabled. The sidestep only rounds a solid prop the straight-line pilot would wedge on, so all six seeds reach the boss. The control test (`tests/pk-140-pilot-sidestep.test.mjs`) compares the two modes on the same build; its FL-1 premise and the slice E finding are recorded above. The harness runs every cell in its own process, so a seed reproduces independently of the other five. Background: [LEVER-SWEEP.md](LEVER-SWEEP.md) and `tests/harness/sweep-encounter.mjs`.

Per seed the table records:

- **outcome**: `cleared` (the room is clear), `died` (the knight falls) or `capped` (the survivor is still alive when the 240 s cap is reached).
- **duration s**: the whole cell, from entry to clear, fall or cap.
- **first boss hit s**: the harness's first-exchange timestamp, the first frame on which foe HP or knight HP drops. The sanctum boss is the only live foe before its half-health add wave, so this is the first boss hit in either direction. The harness records one combined timestamp; `hits taken` and `damage frames` are shown next to it because it does not timestamp the two directions separately.
- **hits taken**: times the knight lost health (the survivor pilot refills health, so it can take more than one death's worth).
- **damage frames**: frames on which foe health went down.
- **boss HP at end**: boss HP / boss max at the end of the cell. `0/21` means the boss died.
- **foes seen**: distinct foes the cell touched, add wave included.
- **classification**: `engaged` when the boss lost at least one HP, `not engaged` when it never did.

## Rerun

```
node --experimental-strip-types scripts/sanctum-length-report.mjs
```

The script is deterministic: the same seed produces the same cell and therefore the same row.

For one seed's per-second trace (knight, boss, pilot target, distance and the solids near the spawn-to-boss path):

```
node --experimental-strip-types scripts/sanctum-length-report.mjs --trace FL-2
```

The block below is the last committed run. Slice C changed the phase waves, so regenerate it from a real report before treating the numbers as current; the table is never edited by hand.

<!-- sanctum-len:start -->
| seed | outcome | duration s | first boss hit s | hits taken | damage frames | boss HP at end | foes seen | classification |
|---|---|---|---|---|---|---|---|---|
| FL-1 | cleared | 82.58 | 1.25 | 24 | 160 | 0/- | 49 | engaged |
| FL-2 | cleared | 71.58 | 2.18 | 22 | 149 | 0/- | 49 | engaged |
| FL-3 | cleared | 75.32 | 1.25 | 15 | 138 | 0/- | 49 | engaged |
| FL-4 | cleared | 69.67 | 2.07 | 11 | 137 | 0/- | 49 | engaged |
| FL-5 | cleared | 80.82 | 1.25 | 23 | 147 | 0/- | 49 | engaged |
| FL-6 | cleared | 76.65 | 1.25 | 26 | 150 | 0/- | 49 | engaged |

Cleared: 6/6. Mean fight time (first boss hit to clear): 74.6 s, spread 4.9 s. Engaged: 6/6; not engaged: 0/6.
<!-- sanctum-len:end -->

## Which side the gap was on (pre-slice-C)

The gap was on the **fast-fight** side, not on a boss that takes too long. When the knight reaches the boss it dies in 8.4-10.8 s (mean 9.2 s over the three clears), and FL-5 is a knight death at 8.65 s with the boss already dead and two adds still up. The boss HP at the end is `0/21` on every engaged seed, so no engaged seed is a low-damage stall.

A second, separate defect is the **no-engagement** side: FL-2 and FL-4 cap at 240 s with the boss at `21/21`, zero presses and zero damage frames. The pilot never starts the fight on those two seeds. That is the pilot/pathing stall already recorded in the sanctum notes of [FIGHT-LENGTH.md](FIGHT-LENGTH.md), not a length effect of the boss.

So 4 of 6 seeds are boss-engaged; 3 of those clear in about 9 s and 1 is a fast death. The mean is short because the engaged fight is short, while 2 of 6 seeds never engage at all.

Slice C applies the owner's Dec 3 call: the engaged fight is extended with sequential add waves (no HP inflation) and the report enables the pilot sidestep so all six seeds engage. This paragraph records the pre-slice-C analysis that motivated the retune.

## Why FL-2 and FL-4 never engaged (straight-line trace)

The report now enables the pilot sidestep, so the measured table engages both seeds. This section
still describes the untraced straight-line diagnostic (`--trace`), which has no sidestep and is kept
as evidence for why the tooling change was needed.

**Cause (one sentence).** The `grand` boss room scatters solid props from the `boss` prop kit, and on these two seeds a pillar-sized solid lands on the straight spawn-to-boss line; the survivor pilot steers straight at its target and has no obstacle avoidance, so it wedges on the near face of the prop while the boss charges into the far face, and the two never reach the pilot's 1.75 m attack range. A real player can step around the prop, so this is a **pilot-steering/measurement** failure caused by unlucky room dressing, not a broken boss, aggro radius, gate, spawn or a second foe.

### Evidence

**It is not boss aggro, a gate or another foe.**

- Both seeds end with the boss at `21/21`, `foesSeen` = 1, first boss hit `-`, hits taken 0 and damage frames 0 (table above). The boss is awake and cycling `idle`/`tele`/`charge`/`recover` for the whole 240 s; it is simply kept away from the knight.
- `wakeBoss` runs as soon as the sanctum is entered (`src/game.ts:1897`), so the boss starts in `idle`, not `sleep`. The trace's pilot target is `boss` on every sampled second.
- The only portal is the south entrance at `z = +15.25`, behind the knight; the north, east and west sides are walls. There is no door or gate between the knight and the boss.
- The boss room contains exactly one foe (`spawnPlan('boss', …)` in `src/roomplan.ts`), so nothing else can capture the pilot.

**The blocker is a scattered prop solid.**

- `src/rooms.ts:972` appends the prop layer's solids to `room.solids`, and `src/propkit.ts:315` marks `pillar`, `statue` and `obelisk` (all in the `boss` kit) as solid.
- The scatter seed is `hashSeed('sanctum:' + rng.next())` (`src/rooms.ts:962`). Before that draw the run has consumed 3 legacy room draws for the courtyard (`advanceLegacyRoomRolls`, visited 0), 6 courtyard torches, one mite-pack draw, one courtyard dressing draw, 3 legacy draws for the sanctum (visited 1) and 8 sanctum torches: 22 draws. The same seed therefore always places the same prop.
- FL-2 (scatter seed `3864878004`) places a pillar solid at centre `(-0.86, -2.13)`, half-size `1.20`: AABB `x [-2.06, 0.35]`, `z [-3.33, -0.93]`.
- FL-4 (scatter seed `3525854993`) places one at centre `(-1.33, -1.56)`, half-size `1.11`: AABB `x [-2.44, -0.22]`, `z [-2.67, -0.45]`.
- The knight starts at `(-0.61, 5.17)` on FL-2 and `(-0.63, 5.16)` on FL-4; the boss spawns at `(0.00, -4.98)`. Both blockers sit in the narrow centre lane, and neither of the four engaged seeds has a blocking solid on that lane.

**Trace excerpt.** Reproduce with `node --experimental-strip-types scripts/sanctum-length-report.mjs --trace FL-2` (same seed, same numbers):

| seed | t s | knight x,z | boss x,z | boss state | target | distance |
|---|---|---|---|---|---|---|
| FL-2 | 0 | -0.61, 5.17 | 0.00, -4.98 | idle | boss | 10.17 |
| FL-2 | 1 | -0.22, -0.40 | 0.00, -4.98 | tele | boss | 4.58 |
| FL-2 | 2 | -0.22, -0.40 | -0.36, -4.50 | recover | boss | 4.11 |
| FL-2 | 5 | -0.33, -0.40 | -0.33, -4.50 | idle | boss | 4.11 |
| FL-2 | 240 | -0.33, -0.40 | -0.33, -4.50 | idle | boss | 4.11 |
| FL-4 | 0 | -0.63, 5.16 | 0.00, -4.98 | idle | boss | 10.16 |
| FL-4 | 1 | -0.23, 0.04 | 0.00, -4.98 | tele | boss | 5.02 |
| FL-4 | 2 | -0.24, 0.04 | -0.37, -3.87 | recover | boss | 3.91 |
| FL-4 | 5 | -0.35, 0.04 | -0.34, -3.87 | idle | boss | 3.91 |
| FL-4 | 240 | -0.34, 0.04 | -0.34, -3.87 | idle | boss | 3.91 |

The knight stops at `z ≈ -0.40` (FL-2) and `z ≈ +0.04` (FL-4), just on the near side of the blocker's near face plus the player radius (`-0.93 + 0.42 = -0.51` and `-0.45 + 0.42 = -0.03`; the last step is quantised to a frame). The boss charges in from the far side and stops just beyond the far face minus the boss radius (`-3.33 - 1.05 = -4.38` and `-2.67 - 1.05 = -3.72`), giving the recorded end positions `@-0.3,-4.5` and `@-0.3,-3.9`. The gap stays 4.11 m / 3.91 m — well outside 1.75 m — for all 240 s, so the pilot never presses and the boss never loses HP. Control seed FL-1 reaches distance 1.75 at `t = 2` and takes boss HP off full; it has no solid on its lane.

Authoring note: this sandbox had no `node_modules`, so the harness could not be executed here. The draw order, blocker rectangles and sample positions above come from the shipped pure modules (`src/rng.ts`, `src/scatter.ts`, `src/core/roomrolls.ts`, `src/roomplan.ts`, `src/roomsize.ts`, `src/rooms.ts`) plus the same movement/AI rules, and the reproduction's boss end positions match the recorded cells (`-4.5` and `-3.9`) exactly. Run the `--trace` command above on a machine after `npm install` to print the live trace.

### Proposed fix (not applied)

Because a real player can walk around this prop, the game itself does not prevent the fight: the defect is the survivor pilot's straight-line steering. In `tests/harness/sweep-encounter.mjs:302`, the non-sentinel survivor branch always points `pad.axes` at the target and never sidesteps a solid; the sentinel branch above it already has a `stuck`/`flipAt` sidestep. The smallest candidate fix is therefore in the harness, **not in `src/`**: when the pilot's step is blocked and the target is not a sentinel, strafe perpendicular to the target for about 15 frames (reset `stuck` on real movement) so it rounds the prop. Per the card brief, no `src/`, content or geometry value is proposed or changed here.
