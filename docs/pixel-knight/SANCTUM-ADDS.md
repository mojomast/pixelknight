# Sanctum add-wave shades (card #127)

Measurement only. This card asks one question: on sanctum seed `FL-5` the `survivor` pilot clears the
Sovereign Beetle in 6.52 s before the phase-2 add wave, but with the wave it falls at 8.65 s with both
`shade`s still alive. Are those shades reachable and killable from the pilot's path (intended
difficulty), or are they in an unreachable spot (a #124-style defect)? No foe HP, wave size, pilot or
tuning value was changed here.

## Method

The base numbers come from the shared M5 sweep cell (`runCell` in
`tests/harness/sweep-encounter.mjs`) for `area:sanctum`, seeds `FL-1` to `FL-6`, `pilot: 'survivor'`,
and the shipped `DEFAULT_WEIGHT` combat feel. That is the same cell behind the sanctum row in
[FIGHT-LENGTH.md](FIGHT-LENGTH.md). The pilot refills the knight's health every frame, so a death in
the cell is the boss and its adds out-damaging a knight that is standing in them, not a real player's
health pool running out.

Because a cell only reports the foes still alive when it ends, the report also runs a traced pass of
the same survivor pilot. For every `shade` the add wave spawns it records the closest it ever got to
the knight, how many hit points it lost, and how many seconds it stayed alive. A shade that loses HP
was reached and hit; a shade that never leaves full HP while the knight fights next to it is the
unreachable case. Both passes use the real start path (the game seed, the seeded `Math.random`
stream, and the cell's small start offset), so the same seed always gives the same numbers.

The add wave itself is `src/game.ts` line 3127: when the boss enters phase 2 (`cue: 'addwave'`) it
spawns two `shade`s at `boss.x ± 2.4`, `boss.z + 1.2`.

## Rerun

```
node --experimental-strip-types scripts/sanctum-adds-report.mjs
node --experimental-strip-types scripts/sanctum-adds-report.mjs --from-results
node --experimental-strip-types --test tests/pk-127-sanctum-adds.test.mjs
```

The first command runs the six cells and the six traces and prints the JSON plus the two tables
below. `--from-results` re-renders the tables from the committed
[fight-length/sanctum-adds-127.jsonl](fight-length/sanctum-adds-127.jsonl) cells without booting the game
(the six pre-#140 sanctum survivor cells, frozen by card #152 when `results.jsonl` was regenerated with the post-#140 fight).

## Per-seed result

<!-- table:start -->
| seed | survived | duration s | timeToDie s | foes left | shades spawned | shade outcome |
|---|---|---|---|---|---|---|
| FL-1 | yes | 9.7 | - | - | 2 | both killed |
| FL-2 | yes | 240 | - | boss:idle:21/21@-0.3,-4.5 | 0 | not spawned |
| FL-3 | yes | 12.03 | - | - | 2 | both killed |
| FL-4 | yes | 240 | - | boss:idle:21/21@-0.3,-3.9 | 0 | not spawned |
| FL-5 | no | 8.65 | 8.65 | shade:patrol:4/5@1.7,-4.4; shade:recover:2/5@-1.7,-5.8 | 2 | 4/5@1.7,-4.4; 2/5@-1.7,-5.8 |
| FL-6 | yes | 9.62 | - | - | 2 | both killed |
<!-- table:end -->

`FL-2` and `FL-4` never damage the boss, so the phase never fires and no add wave exists; those are
the pre-existing pilot stalls already listed in FIGHT-LENGTH.md. On the four seeds where the wave
does fire, the shades are killed on three (`FL-1`, `FL-3`, `FL-6`). On `FL-5` they are the only foes
left when the knight falls.

## Shades at the end of the fight

<!-- shades:start -->
| seed | shade | hp at end | position | damage taken |
|---|---|---|---|---|
| FL-1 | both | - | - | killed |
| FL-3 | both | - | - | killed |
| FL-5 | 1 | 4/5 | 1.7,-4.4 | 1 |
| FL-5 | 2 | 2/5 | -1.7,-5.8 | 3 |
| FL-6 | both | - | - | killed |
<!-- shades:end -->

The traced pass additionally reports, per shade, `minDistance` to the knight, `hitsTaken`, and
`aliveSeconds`; `--from-results` cannot show those (they are not in a runCell), so the table above
uses the reproducible end state. On `FL-5` both shades had lost HP by the time the knight fell (1 and
3 points), and their final positions are inside the sanctum arena (`±19.8 × ±16.8`) and clear of the
four pillar solids. The traced pass is what reports their closest approach; the reproducible end state
(HP lost and final position) is enough to show the knight reached them.

## Answer

> **2026-12-04, predates #140:** the tables and answer here are the committed pre-#140 cells. On the #140 build (eight-wave phases), live FL-5 under the survivor pilot clears in 78.43 s: the waves spawn 40 shades and all of them die (measured by frank-bot at 82f26fa). After the #145 harness clock fix and the three-shade phase-2 retune, live FL-5 clears in 80.82 s with 48 shades, all killed (check run G140qr at 9fbb8ec); `tests/pk-127-sanctum-adds.test.mjs` checks the live run. After the game-polish pass (2026-12-05: snagged shades now route around corners, and the soft target needs sight), live FL-5 clears in 87.15 s and still no foe survives; [SANCTUM-LEN.md](SANCTUM-LEN.md) has the regenerated table.


**reachable - FL-5 death is difficulty (numbers).** The shades are not stuck behind geometry: the
pilot reached and damaged both of them before it died, and on three of the four seeds that spawn the
wave it killed both. `FL-5` is a numbers outcome (boss plus two flanking shades out-damage a knight
standing in the middle of them), not an unreachable path. Fixing the length of the fight or the
pressure of the wave is a separate tuning/design decision; this card changes neither.
