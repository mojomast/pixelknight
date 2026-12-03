# Fight length per area against its band (card #98)

One table: every one of the 26 areas, its measured fight length, hits taken, falls or revives, foe count, the band it is meant to hit, and the delta. This page collates measured numbers only. It measures nothing new, retunes nothing, and proposes no curve or policy (that is #71 PACE and #69 BAND).

**Sources.** Every number is copied from [FIGHT-LENGTH.md](FIGHT-LENGTH.md) (`FL`), which holds the measurements of cards #47 (press pilot, 3 seeds per area), #54 (survivor pilot, 6 seeds), #55 (vault reclassified as a puzzle room) and #56 (belfry and bell-spire re-measured with 24 seeds). Reproduce with `npm run measure:fights`.

**Precedence rule.** Use the survivor/follow-up row (`FL #54`, `FL #56`) where one exists, else the #47 press row. The press pilot stops when the first arena wave is down, so its arena rows understate the fight: belfry and bell-spire are 1 foe and 12.8 s / 15.5 s there, against 18 / 17 foes and 59.7 s / 72.4 s with the survivor pilot (4.7x, `FL` card #56 section). Rows that use a follow-up measurement cite it.

**Bands** (owners, [DECISION-PACK.md](./DECISION-PACK.md) decisions 6-8, 2026-12-02): standard 12-25 s, named elite 25-45 s, wave arena 60-120 s, boss 60-90 s, puzzle 5-15 s. A wave arena is an `elite` room with a set piece. A room with band `none` (sanctuaries, and rooms with 0 foes) has no target and is excluded from the in/out counts.

**Columns.** `delta s` is the mean minus the nearest band edge (0 in band), copied from the `outside` column of `FL` where given. Negative is too short, positive would be too long. `falls/revives`: the press pilot ends a run on a fall (`falls`, a count over the runs); the survivor pilot never dies and reports `revives`, the shrine revives a knight with no healing would have spent. These are different measures and are not added together. `hits` is mean hits taken per run.

## The table

| area | kind | band | band s | foes | mean s | sd s | min-max s | hits | falls/revives | source | delta s | in/out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| courtyard | courtyard | standard | 12-25 | 6 | 2.9 | 0.1 | 2.78-3.02 | 0 | 0 falls | FL #47 | -9.1 | too short |
| cloister | crypt | standard | 12-25 | 4 | 5.8 | 0.7 | 5.17-6.77 | 1 | 0 falls | FL #47 | -6.2 | too short |
| well | well | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| forge | forge | standard | 12-25 | 8 | 11.4 | 4.4 | 7.82-17.57 | 2 | 0 falls | FL #47 | -0.6 | too short |
| crypt | crypt | standard | 12-25 | 5 | 8.4 | 0.4 | 7.9-8.67 | 2.3 | 0 falls | FL #47 | -3.6 | too short |
| rookery | elite | arena | 60-120 | 17 | 70.8 | 9.3 | 63.85-86.85 | 20.5 | 1.5 revives | FL #54 (#47: 0 foes, band none) | 0 | in |
| belfry | elite | arena | 60-120 | 18 | 59.7 | 4.9 | 51.07-65.35 | 12.9 | 1.2 revives | FL #56 (#47 press: 12.8 s, wave one only) | -0.3 | too short |
| sanctum | boss | boss | 60-90 | 1 | 6.4 | 0 | 6.4-6.48 | 1.3 | 0 falls | FL #47 | -53.6 | too short |
| sanctuary | sanctuary | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| vault | puzzle | puzzle | 5-15 | 3 | 5.9 | 0.5 | 5.43-6.53 | 9.7 | 0 revives | FL #54, band per FL #55 (#47: no mean, 1 fall) | 0 | in |
| gauntlet | elite | arena | 60-120 | 25 | 76.9 | 11.3 | 67.12-92.73 | 11.2 | 2.3 revives | FL #54 (#47: no mean, 3 falls) | 0 | in |
| cinder-foundry | forge | standard | 12-25 | 13 | 14.1 | 1.8 | 11.87-16.32 | 3 | 0 falls | FL #47 | 0 | in |
| cinder-cooling | puzzle | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| cinder-cache | forge | standard | 12-25 | 9 | 7.9 | 0.6 | 7.15-8.5 | 1.7 | 0 falls | FL #47 | -4.1 | too short |
| sunken-undercroft | crypt | standard | 12-25 | 5 | 10.1 | 1.1 | 8.92-11.58 | 1.7 | 0 falls | FL #47 | -1.9 | too short |
| sunken-mosaic | puzzle | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| sunken-cache | crypt | standard | 12-25 | 5 | 7.2 | 1.2 | 5.58-8.45 | 0.3 | 0 falls | FL #47 | -4.8 | too short |
| bell-spire | elite | arena | 60-120 | 17 | 72.4 | 9.5 | 58.93-79.52 | 10.5 | 1.3 revives | FL #56 (#47 press: 15.5 s, wave one only) | 0 | in |
| bell-chapel | sanctuary | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| bell-cache | courtyard | standard | 12-25 | 8 | 4.4 | 0.2 | 4.23-4.68 | 0.7 | 0 falls | FL #47 | -7.6 | too short |
| ossuary-garden | courtyard | standard | 12-25 | 13 | 11.1 | 0.2 | 10.9-11.28 | 0.7 | 0 falls | FL #47 | -0.9 | too short |
| ossuary-memorial | courtyard | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| ossuary-cache | crypt | standard | 12-25 | 5 | 7.2 | 1 | 6.02-8.53 | 1 | 0 falls | FL #47 | -4.8 | too short |
| gale-aerie | elite | elite | 25-45 | 4 | 11.3 | 0.9 | 10.38-12.23 | 0.3 | 0 falls | FL #47 | -13.7 | too short |
| gale-loft | puzzle | none | none | 0 | - | - | - | 0 | 0 falls | FL #47 (0 foes) | - | n/a |
| saltglass-cache | crypt | standard | 12-25 | 3 | 11.1 | 2.6 | 8.3-14.62 | 1.3 | 0 falls | FL #47 | -0.9 | too short |

Notes on the follow-up rows (all from `FL`):
- Cleared runs behind each mean: vault 4/6, gauntlet 3/6, rookery 4/6, belfry 6/24, bell-spire 3/24. The rest hit the 150 s cap. The means are survivorship-biased and bell-spire's rests on 3 runs (`FL` card #56 caveats). Hits and revives are over all runs.
- Rookery: the #47 press row had 0 foes (band `none` as entered); the #54 survivor pilot clears its arena (The Rooks' Last Vigil) and measures it against the arena band, so by the precedence rule it is a measured row.
- Belfry's 59.7 s is 0.3 s under the arena band; that is within the spread (sd 4.9) and is counted as too short because the table is mechanical.
- Vault: the #54 row was originally -9.1 s against the standard band; #55 reclassified it to `puzzle` (5-15 s), so it is in band. Nothing about the room changed.
- Gauntlet, rookery, belfry and bell-spire: the 'foes' figure is the most foes seen in one run, arena waves included.

## Summary sheet

| measure | count | areas |
|---|---|---|
| areas in the table | 26 | all |
| no fight (band none, 0 foes, excluded) | 7 | well, sanctuary, cinder-cooling, sunken-mosaic, bell-chapel, ossuary-memorial, gale-loft |
| measured | 19 | the other rows |
| in band | 5 | rookery, vault, gauntlet, cinder-foundry, bell-spire |
| too short | 14 | courtyard, cloister, forge, crypt, belfry, sanctum, cinder-cache, sunken-undercroft, sunken-cache, bell-cache, ossuary-garden, ossuary-cache, gale-aerie, saltglass-cache |
| too long | 0 | none |

Reconciliation: 7 no fight + 19 measured = 26 areas; 5 in + 14 short + 0 long = 19 measured.

Three worst too short, by |delta|:
1. sanctum, -53.6 s (boss, 6.4 s against 60-90 s)
2. gale-aerie, -13.7 s (named elite, 11.3 s against 25-45 s)
3. courtyard, -9.1 s (standard, 2.9 s against 12-25 s)

Three worst too long: none. No measured area is above its band, so there is nothing to rank.

## Source list

- `FL #47` ([FIGHT-LENGTH.md](FIGHT-LENGTH.md), main table): press pilot, 3 seeds per area, all 26 areas. Provides foes, mean, spread, hits, falls and the outside figure for every row without a follow-up row. Arena rows are wave one only.
- `FL #54` ([FIGHT-LENGTH.md](FIGHT-LENGTH.md), follow-up table; raw cells in [fight-length/results.jsonl](fight-length/results.jsonl)): survivor pilot, 6 seeds. Provides vault, gauntlet and rookery, with revives instead of falls.
- `FL #55` ([FIGHT-LENGTH.md](FIGHT-LENGTH.md), Plate Vault section): vault reclassified to a `puzzle` room, band 5-15 s, so the vault is in band.
- `FL #56` ([FIGHT-LENGTH.md](FIGHT-LENGTH.md), re-measured section): belfry and bell-spire with the survivor pilot, 24 seeds each. Replaces their wave-one press rows.

Not measured: no area is missing a number. The seven no-fight areas have no fight to measure and no band.
