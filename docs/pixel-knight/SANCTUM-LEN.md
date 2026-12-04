# Sanctum boss length (card #131, slice 1)

Measurement only. This page classifies the six `FL` sanctum seeds as boss-engaged or not and reports the numbers behind the 9.2 s survivor mean. Nothing here retunes the boss, changes its HP (still 21 in this setup) or moves the 60-90 s boss band. The band is recorded in [FIGHT-LENGTH.md](FIGHT-LENGTH.md).

## Method

Each seed is run through the M5 sweep harness cell `area:sanctum` with pilot `survivor` and the shipped `DEFAULT_WEIGHT`, the same cell that produces the sanctum row in [FIGHT-LENGTH.md](FIGHT-LENGTH.md). The harness runs every cell in its own process, so a seed reproduces independently of the other five. Background: [LEVER-SWEEP.md](LEVER-SWEEP.md) and `tests/harness/sweep-encounter.mjs`.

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

<!-- sanctum-len:start -->
| seed | outcome | duration s | first boss hit s | hits taken | damage frames | boss HP at end | foes seen | classification |
|---|---|---|---|---|---|---|---|---|
| FL-1 | cleared | 9.7 | 1.25 | 3 | 18 | 0/21 | 3 | engaged |
| FL-2 | capped | 240 | - | 0 | 0 | 21/21 | 1 | not engaged |
| FL-3 | cleared | 12.03 | 1.25 | 5 | 19 | 0/21 | 3 | engaged |
| FL-4 | capped | 240 | - | 0 | 0 | 21/21 | 1 | not engaged |
| FL-5 | died | 8.65 | 1.25 | 3 | 15 | 0/21 | 3 | engaged |
| FL-6 | cleared | 9.62 | 1.25 | 3 | 18 | 0/21 | 3 | engaged |

Cleared: 3/6. Mean fight time (first boss hit to clear): 9.2 s, spread 1.1 s. Engaged: 4/6; not engaged: 2/6.
<!-- sanctum-len:end -->

## Which side the gap is on

The gap is on the **fast-fight** side, not on a boss that takes too long. When the knight reaches the boss it dies in 8.4-10.8 s (mean 9.2 s over the three clears), and FL-5 is a knight death at 8.65 s with the boss already dead and two adds still up. The boss HP at the end is `0/21` on every engaged seed, so no engaged seed is a low-damage stall.

A second, separate defect is the **no-engagement** side: FL-2 and FL-4 cap at 240 s with the boss at `21/21`, zero presses and zero damage frames. The pilot never starts the fight on those two seeds. That is the pilot/pathing stall already recorded in the sanctum notes of [FIGHT-LENGTH.md](FIGHT-LENGTH.md), not a length effect of the boss.

So 4 of 6 seeds are boss-engaged; 3 of those clear in about 9 s and 1 is a fast death. The mean is short because the engaged fight is short, while 2 of 6 seeds never engage at all.

No fix is made here and no owner decision is taken. Closing the band gap needs an owner call: extend the engaged fight (for example more boss phases, a longer add wave, or a band revisit) and separately decide what to do about the two no-engagement seeds. Both are out of scope for this measurement slice.
