# Fight length per room (card #47)

Method: each area is teleported into on a fresh seeded run and played by the scripted `press` pilot from the M5 sweep harness, on the shipped `DEFAULT_WEIGHT` combat feel. Every area gets N seeds. Fight time is measured from the first exchange of damage (foe HP or knight HP drops) to the last foe down; a fall ends the run, so revives are not simulated. Sleeping gargoyles are not counted as live foes. Harness background: [LEVER-SWEEP.md](LEVER-SWEEP.md).

Bands (targets for all rooms, decided by Kyle 2026-12-02, [DECISION-PACK.md](./DECISION-PACK.md) decisions 6–8): standard 12-25 s, named elite 25-45 s, wave arena 60-120 s, boss 60-90 s, puzzle 5-15 s. A wave arena is an `elite` room with a set piece; an `elite` room without one is a named elite. A room outside its band is a defect to retune; nothing was retuned here (card #87).

Reproduce:

```
npm run measure:fights
```

<!-- table:start -->
| area | kind | band | foes | runs | mean s | spread s | min-max s | hits | falls | outside |
|---|---|---|---|---|---|---|---|---|---|---|
| courtyard | courtyard | standard | 6 | 3 | 2.9 | 0.1 | 2.78-3.02 | 0 | 0 | -9.1 |
| cloister | crypt | standard | 4 | 3 | 5.8 | 0.7 | 5.17-6.77 | 1 | 0 | -6.2 |
| well | well | none | 0 | 3 | - | - | - | 0 | 0 | - |
| forge | forge | standard | 10 | 3 | 9.1 | 1.3 | 7.42-10.68 | 2.7 | 0 | -2.9 |
| crypt | crypt | standard | 5 | 3 | 7.9 | 0.6 | 7.13-8.67 | 2.3 | 0 | -4.1 |
| rookery | elite | none | 0 | 3 | - | - | - | 0 | 0 | - |
| belfry | elite | arena | 1 | 3 | 12.8 | 2.1 | 10.62-14.88 | 2.3 | 0 | -47.2 |
| sanctum | boss | boss | 1 | 3 | - | - | - | 2 | 2 | - |
| sanctuary | sanctuary | none | 0 | 3 | - | - | - | 0 | 0 | - |
| vault | puzzle | puzzle | 3 | 3 | - | - | - | 2.3 | 1 | - |
| gauntlet | elite | arena | 6 | 3 | - | - | - | 2.3 | 3 | - |
| cinder-foundry | forge | standard | 13 | 3 | 12.7 | 0 | 12.68-12.68 | 4.3 | 1 | 0 |
| cinder-cooling | puzzle | none | 0 | 3 | - | - | - | 0 | 0 | - |
| cinder-cache | forge | standard | 9 | 3 | 7.9 | 0.6 | 7.15-8.5 | 1.7 | 0 | -4.1 |
| sunken-undercroft | crypt | standard | 5 | 3 | 8.2 | 0.4 | 7.57-8.62 | 1.3 | 0 | -3.8 |
| sunken-mosaic | puzzle | none | 0 | 3 | - | - | - | 0 | 0 | - |
| sunken-cache | crypt | standard | 5 | 3 | 7.2 | 1.2 | 5.58-8.45 | 0.3 | 0 | -4.8 |
| bell-spire | elite | arena | 1 | 3 | 15.5 | 2.2 | 13.3-17.77 | 4.7 | 1 | -44.5 |
| bell-chapel | sanctuary | none | 0 | 3 | - | - | - | 0 | 0 | - |
| bell-cache | courtyard | standard | 8 | 3 | 4.4 | 0.2 | 4.23-4.68 | 0.7 | 0 | -7.6 |
| ossuary-garden | courtyard | standard | 13 | 3 | 11.1 | 0.2 | 10.9-11.28 | 0.7 | 0 | -0.9 |
| ossuary-memorial | courtyard | none | 0 | 3 | - | - | - | 0 | 0 | - |
| ossuary-cache | crypt | standard | 5 | 3 | 7.2 | 1 | 6.02-8.53 | 1 | 0 | -4.8 |
| gale-aerie | elite | elite | 4 | 3 | 27.6 | 0 | 27.62-27.62 | 5 | 2 | 0 |
| gale-loft | puzzle | none | 0 | 3 | - | - | - | 0 | 0 | - |
| saltglass-cache | crypt | standard | 5 | 3 | - | - | - | 2 | 3 | - |

Outside the band:
- courtyard: -9.1 s
- cloister: -6.2 s
- forge: -2.9 s
- crypt: -4.1 s
- belfry: -47.2 s
- cinder-cache: -4.1 s
- sunken-undercroft: -3.8 s
- sunken-cache: -4.8 s
- bell-spire: -44.5 s
- bell-cache: -7.6 s
- ossuary-garden: -0.9 s
- ossuary-cache: -4.8 s
<!-- table:end -->

## Fight length with a build on (card #112)

Method: the same M5 cells, the same seeds (`FL-1` to `FL-3`) and the same shipped `DEFAULT_WEIGHT` as the #47 press table above, but the knight starts with the named loadout `r3-t1`. The loadout is a stated measurement setup, not a tuning decision:

- **Relics:** `cinder_edge` (Sunlit Courtyard), `aegis_crest` (Flooded Cloister) and `vampiric_chalice` (Ash Crypt) — the three relic pickups on the decided first-chapter route.
- **Skills:** `iron.vitality-1` and `iron.aegis-1` — both first-tier nodes (no prerequisite) of the one iron tree path.
- **Pilot:** `press`. **Seeds:** `FL-1`, `FL-2`, `FL-3`, exactly as the no-build table above. The survivor follow-up cells use the same seeds as the fixed method (6 each, except belfry and bell-spire at 24).

The build is applied through the game's real start path, not a copy of its stats: the tree goes into the same meta save the game loads, and the relics go through the same run save the game resumes from, so `computeBuildStats` in `src/game.ts` produces the knight's stats. No-build cells keep their old field layout and old numbers.

Reproduce (writes only `docs/pixel-knight/fight-length/results-build.jsonl`; it never rewrites `results.jsonl`):

```
npm run measure:fights -- --build r3-t1
```

<!-- build:start -->
| area | no-build mean s | band | build-on mean s | gap to band | changes band membership? |
|---|---|---|---|---|---|
| courtyard | 2.9 | standard | 2.9 | -9.1 | no |
| cloister | 5.8 | standard | 6 | -6 | no |
| forge | 11.4 | standard | 7.2 | -4.8 | no |
| crypt | 8.4 | standard | 7.1 | -4.9 | no |
| cinder-foundry | 14.1 | standard | 13.1 | 0 | no |
| cinder-cache | 7.9 | standard | 8.1 | -3.9 | no |
| sunken-undercroft | 10.1 | standard | 9.4 | -2.6 | no |
| sunken-cache | 7.2 | standard | 6.7 | -5.3 | no |
| bell-cache | 4.4 | standard | 4.4 | -7.6 | no |
| ossuary-garden | 11.1 | standard | 10.8 | -1.2 | no |
| ossuary-cache | 7.2 | standard | 6.6 | -5.4 | no |
| saltglass-cache | 11.1 | standard | 7.8 | -4.2 | no |
<!-- build:end -->

A row says `not measured` because `results-build.jsonl` has no cell for that room yet; the reproduce command above fills it. It is never a zero.

`cinder-foundry` is the standard room nearest the band floor at **14.1 s no-build** (band 12-25 s), so it had only 2.1 s of headroom. Measured with `r3-t1` it takes **13.1 s**: it stays inside the standard band, and **no room in the 12-room standard set changes band membership** with the build on. The build shortens the long rooms most (forge 11.4 -> 7.2 s, saltglass-cache 11.1 -> 7.8 s), so every under-band room sits further under the band for a player with gear. This build-on run is the #112 measurement #93's retune should be judged against.

## Rooms outside the band after card #87

No room was retuned here (card #87); these rows are what the regenerated tables flag. For arenas the press row is wave one only, so the follow-up table below is the real fight.

| area | band | mean s | gap s |
|---|---|---|---|
| courtyard | standard | 2.9 | -9.1 |
| cloister | standard | 5.8 | -6.2 |
| forge | standard | 11.4 | -0.6 |
| crypt | standard | 8.4 | -3.6 |
| belfry | arena | 12.8 | -47.2 |
| sanctum | boss | 6.4 | -53.6 |
| cinder-cache | standard | 7.9 | -4.1 |
| sunken-undercroft | standard | 10.1 | -1.9 |
| sunken-cache | standard | 7.2 | -4.8 |
| bell-spire | arena | 15.5 | -44.5 |
| bell-cache | standard | 4.4 | -7.6 |
| ossuary-garden | standard | 11.1 | -0.9 |
| ossuary-cache | standard | 7.2 | -4.8 |
| gale-aerie | elite | 11.3 | -13.7 |
| saltglass-cache | standard | 11.1 | -0.9 |

The follow-up table adds one row outside its band:

| area | band | mean s | gap s |
|---|---|---|---|
| belfry | arena | 59.7 | -0.3 |

**Sanctum (card #89).** The press-pilot sanctum row above (6.4 s) is the one-foe, pre-phase press number and is kept only as history; the survivor row in the follow-up table is the real number. That survivor row is 77.6 s over the 4 seeds that finish (FL-1 81.33, FL-3 74.07, FL-5 79.57, FL-6 75.4), inside the 60-90 s boss band. An earlier revision of this paragraph reported a post-phase mean of 9.2 s and a residual -50.8 s gap; a full re-measure on `main` at d0f19be (card #90, 2026-12-05) reproduces the 74.07-81.33 s cells and does not reproduce 9.2 s, so the paragraph was corrected. FL-2 and FL-4 still cap at 240 s with the boss idle and zero presses: a pilot/pathing condition, filed as #127 and untouched here.

## Follow-up: vault, gauntlet, rookery, belfry and bell-spire (cards #54, #56)

Method: the `survivor` pilot plays like `press`, but its health is refilled every frame and `revives` counts the shrine revives a real knight with no healing would have spent. It circles a Prism Sentinel until it is behind its frontal guard. In a set-piece room it walks to the room centre the way the area starts its arena, wakes sleeping arena foes, and the room is clear only when the arena is cleared (rookery: The Rooks' Last Vigil, gauntlet: The Third Bell Drill). Six seeds per area, except belfry and bell-spire, which have 24 (see the card #56 section below). Same fight-time definition (first exchange of damage to the clear); foes is the most foes seen in one run, arena waves included. Raw cells: [results.jsonl](fight-length/results.jsonl).

<!-- followup:start -->
| area | kind | band | foes | runs | cleared | mean s | spread s | min-max s | hits | revives | capped | outside |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| vault | puzzle | puzzle | 3 | 6 | 4 | 6.5 | 0.5 | 5.78-7.27 | 9.7 | 0 | 2 | 0 |
| gauntlet | elite | arena | 25 | 6 | 3 | 76.5 | 11 | 67.12-91.93 | 10.8 | 2.3 | 3 | 0 |
| rookery | elite | arena | 17 | 6 | 4 | 70.3 | 8.4 | 63.85-84.65 | 20.3 | 1.5 | 2 | 0 |
| belfry | elite | arena | 18 | 24 | 5 | 60.1 | 5 | 50.77-65.27 | 16.8 | 1 | 19 | 0 |
| bell-spire | elite | arena | 17 | 24 | 3 | 71.4 | 9.3 | 58.25-78.78 | 10.5 | 1.3 | 21 | 0 |
| gale-aerie | elite | elite | 18 | 6 | 6 | 30 | 2.8 | 27.62-36.02 | 6.7 | 0.8 | 0 | 0 |
| sanctum | boss | boss | 49 | 6 | 4 | 77.6 | 3 | 74.07-81.33 | 14.7 | 4.5 | 2 | 0 |
| saltglass-cache | crypt | standard | 9 | 6 | 6 | 13.4 | 1.3 | 12.02-15.43 | 3.7 | 0.8 | 0 | 0 |

Outside the band:
- none

Not measured:
- vault FL-1: capped at 150 s (left: sentinel:patrol:7/7@-8.2,-6.4)
- vault FL-3: capped at 150 s (left: sentinel:recover:7/7@-8.2,-6.4)
- gauntlet FL-4: capped at 150 s (left: sentinel:patrol:7/7@-12.1,9.7, bulwark:patrol:8/8@0.5,-5.8)
- gauntlet FL-5: capped at 150 s (left: sentinel:patrol:7/7@-12.1,9.7, bulwark:patrol:8/8@-11.8,-7.0)
- gauntlet FL-6: capped at 150 s (left: sentinel:patrol:7/7@-1.3,-9.7, sentinel:patrol:7/7@1.3,-9.7, bulwark:patrol:8/8@-0.1,-9.2)
- rookery FL-4: capped at 150 s (left: moth:patrol:2/3@-10.5,3.5, seneschal:patrol:18/18@-1.5,-8.7)
- rookery FL-6: capped at 150 s (left: moth:patrol:3/3@11.8,-0.6, moth:patrol:3/3@-3.2,8.3)
- belfry FL-2: capped at 150 s (left: chanter:patrol:5/5@-0.2,-8.9)
- belfry FL-3: capped at 150 s (left: wisp:patrol:3/3@12.4,8.6, wisp:patrol:3/3@2.2,5.0)
- belfry FL-5: capped at 150 s (left: hexer:patrol:5/5@5.7,1.0, beetle:patrol:6/6@10.3,-8.2)
- belfry FL-6: capped at 150 s (left: wisp:patrol:3/3@11.5,9.0, wisp:tele:3/3@3.3,2.1)
- belfry FL-7: capped at 150 s (left: chanter:patrol:5/5@0.6,-8.9, skeleton:patrol:3/3@9.4,-8.8)
- belfry FL-8: capped at 150 s (left: wisp:recover:3/3@-5.2,-3.3, wisp:patrol:3/3@-5.9,-11.1, wisp:patrol:3/3@-13.5,6.9, bulwark:patrol:8/8@-12.1,-9.7)
- belfry FL-9: capped at 150 s (left: skeleton:patrol:3/3@10.2,-9.3)
- belfry FL-10: capped at 150 s (left: chanter:tele:5/5@-0.9,-11.3)
- belfry FL-11: capped at 150 s (left: skeleton:slash:3/3@-1.1,-7.2)
- belfry FL-12: capped at 150 s (left: skeleton:patrol:3/3@10.2,-8.5)
- belfry FL-13: capped at 150 s (left: gargoyle:sleep:8/8@12.1,-9.7)
- belfry FL-14: capped at 150 s (left: wisp:recover:3/3@3.4,-7.2)
- belfry FL-15: capped at 150 s (left: skeleton:tele:3/3@5.5,-3.8)
- belfry FL-16: capped at 150 s (left: beetle:tele:6/6@-12.4,-8.2)
- belfry FL-17: capped at 150 s (left: skeleton:patrol:3/3@11.4,9.8, skeleton:patrol:3/3@-10.7,-8.4)
- belfry FL-19: capped at 150 s (left: wisp:recover:3/3@-0.3,-11.8, wisp:tele:3/3@4.4,-3.3, wisp:patrol:3/3@-4.2,-3.3)
- belfry FL-20: capped at 150 s (left: chanter:tele:5/5@-0.7,-11.3, gargoyle:sleep:8/8@9.6,-10.1, seneschal:tele:18/18@5.7,-6.7)
- belfry FL-21: capped at 150 s (left: gargoyle:sleep:8/8@12.1,-9.7)
- belfry FL-22: capped at 150 s (left: wisp:patrol:3/3@10.7,5.7, wisp:patrol:3/3@10.6,7.5)
- bell-spire FL-1: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3)
- bell-spire FL-2: capped at 150 s (left: moth:cast:2/3@0.6,-8.9)
- bell-spire FL-4: capped at 150 s (left: lancer:patrol:5/5@13.1,-9.0, sentinel:patrol:7/7@15.0,-12.3, sentinel:patrol:7/7@16.1,-12.3)
- bell-spire FL-5: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-7: capped at 150 s (left: lancer:patrol:5/5@5.5,1.3, sentinel:patrol:7/7@15.0,-12.3, sentinel:patrol:7/7@16.1,-12.3)
- bell-spire FL-8: capped at 150 s (left: gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-9: capped at 150 s (left: sentinel:patrol:7/7@15.0,-12.3, sentinel:patrol:7/7@16.1,-12.3)
- bell-spire FL-10: capped at 150 s (left: moth:patrol:3/3@14.2,13.4)
- bell-spire FL-11: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-12: capped at 150 s (left: moth:patrol:3/3@-15.8,4.6)
- bell-spire FL-13: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-14: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-15: capped at 150 s (left: lancer:tele:5/5@12.4,10.6, sentinel:patrol:7/7@15.0,-12.3, sentinel:patrol:7/7@16.1,-12.3)
- bell-spire FL-16: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-17: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-18: capped at 150 s (left: moth:patrol:3/3@-5.4,2.1, moth:patrol:3/3@-6.3,2.3)
- bell-spire FL-19: capped at 150 s (left: chanter:patrol:5/5@0.9,-11.3, sentinel:patrol:7/7@-16.5,13.0, sentinel:patrol:7/7@-15.7,12.4)
- bell-spire FL-20: capped at 150 s (left: moth:patrol:3/3@-10.2,8.3, shade:patrol:5/5@13.1,-8.9)
- bell-spire FL-21: capped at 150 s (left: shade:patrol:5/5@13.1,-10.8, shade:patrol:5/5@-9.8,-7.6)
- bell-spire FL-22: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- bell-spire FL-24: capped at 150 s (left: gargoyle:sleep:8/8@15.6,-12.3, gargoyle:sleep:8/8@-15.6,-12.3)
- sanctum FL-2: capped at 240 s (left: boss:idle:21/21@-0.3,-4.5)
- sanctum FL-4: capped at 240 s (left: boss:idle:21/21@-0.3,-3.9)
<!-- followup:end -->

## Re-measured: belfry and bell-spire (card #56)

The #47 rows for belfry and bell-spire (12.8 s and 15.5 s in the first table) were wave one only: the press pilot stopped when the first arena wave was down, so they count 1 foe each. Those means are a lower bound on the real fight, not the length of the room. Card #56 re-measures both rooms with the survivor pilot from #54, which keeps going through every arena wave (18 foes seen in belfry, 17 in bell-spire).

Seeds: these two rooms use 24 seeds each (`FL-1` to `FL-24`), not the 6 of the other follow-up rooms. The survivor pilot clears only about one belfry run in four and one bell-spire run in eight, and 6 seeds would leave fewer than the 3 cleared runs the measurement needs. The pilot, the weights and the other rows are unchanged, so the #47 press rows and the #54 survivor rows are byte-for-byte what they were; only the two new areas were added to `results.jsonl`.

Result: where the survivor pilot clears the room, belfry takes 59.7 s on average (6 of 24 runs, 51.07-65.35 s) and bell-spire 72.4 s (3 of 24 runs, 58.93-79.52 s). Against the wave-one rows that is about 4.7x as long in both rooms. Both sit in the elite band (60-120 s) or at its edge: belfry is 0.3 s under 60 s, bell-spire inside the band. This card only re-measures; it changes no room, foe or tuning.

Caveats. Most runs stall: 18 of 24 belfry runs and 21 of 24 bell-spire runs hit the 150 s cap, and the capped lists above show why. The pilot leaves a wisp or a patrolling skeleton, moth or sentinel it cannot reach, or never wakes the sleeping gargoyles. Those are pilot stalls, not proof that the rooms take longer than 150 s, and they are not counted in the means. The means are therefore survivorship-biased: they only describe the runs the pilot finished, which are probably the easier ones, so treat 60-72 s as an estimate for a competent player, not a measured average. Bell-spire has only 3 cleared runs, enough for the card's check but a thin sample. The pilot stall itself is a pilot limit and is not fixed here.

<!-- waveone:start -->
| area | band | #47 press foes | #47 press mean s | survivor foes seen | survivor cleared/runs | survivor mean s | survivor / press |
|---|---|---|---|---|---|---|---|
| belfry | arena | 1 | 12.8 | 18 | 5/24 | 60.1 | 4.7x |
| bell-spire | arena | 1 | 15.5 | 17 | 3/24 | 71.4 | 4.6x |
<!-- waveone:end -->

## Plate Vault: a puzzle room, not a combat room (card #55)

#54 measured the vault with the survivor pilot at 5.9 s over 4 cleared runs, against the standard 15-30 s band (-9.1 s). The owners chose to reclassify it rather than retune it (Kyle, 2026-12-02): the vault is a `puzzle` room, and its three foes are an incidental guard fight beside the plate puzzle, not the point of the room. A `puzzle` room that has foes is now banded 5-15 s, and the vault's 5.9 s sits inside it, so it no longer appears under "Outside the band".

Nothing about the room changed: no HP inflation and no retuning (no foe HP, count, poise or weight moved), and no other room's band moved (a `puzzle` room with no foes is still `none`). The 5-15 s band is a classification, not a target to tune toward; if the vault ever needs to feel like a fight, that is a separate design decision. The combat-engagement research behind this (what makes a fight long enough to be engaging, phases for elites and bosses, and whether the standard band should be about 12-25 s) is tracked as proposals on card #55, not changed here.

The tables above are regenerated by `npm run measure:fights`; with no change to the measured cells, the only differences are the vault's band and its "outside" figure.

## #124: Gale Aerie reachability

Under the survivor pilot with `DEFAULT_WEIGHT`, gale-aerie cleared only FL-2 and FL-3. FL-1, FL-4, FL-5 and FL-6 capped at 150 s with a caster and the second swooper at full 5/5 HP, never hit (the committed `results.jsonl` before this card).

Cause (geometry, not HP): the fourth `AREA_SQUADS['gale-aerie']` entry in `src/areadress.ts:87` takes the fourth spot in `src/rooms.ts:913`, and the large-room spawn scale in `src/rooms.ts:682` moves that swooper to (0.26,-8.74), behind the elite room's solid crystal at (0,-7.8) in `src/rooms.ts:826`. The survivor pilot walks straight at its target and stops on the crystal's north face at z=-6.78 (the 0.42 m player radius in `src/content/tune.ts:48`), which leaves it 1.96 m from the swooper. The harness only swings inside 1.75 m (`tests/harness/sweep-encounter.mjs:304`), so the pilot never attacks and never switches target; the caster keeps its 6.2 m stand-off and both stay at 5/5. FL-2 and FL-3 cleared because the earlier chase happened to approach the crystal from its open side.

Fix: gale-aerie's `size` is `normal` instead of `large` in `src/content/areas.ts:309`. That scales the fourth spawn back to (0.2,-6.8), in front of the crystal and inside the pilot's reach. No foe HP, weight, band or AI changed.

| seed | before (committed survivor) | after (this fix) |
|---|---|---|
| FL-1 | capped 150 s; caster:tele 5/5 @5.5,-4.7, swooper:patrol 5/5 @0.3,-8.7 | clears; no foe left |
| FL-2 | cleared 12.23 s | clears; no foe left |
| FL-3 | cleared 10.38 s | clears; no foe left |
| FL-4 | capped 150 s; caster:patrol 5/5 @5.5,-4.6, swooper:patrol 5/5 @0.3,-8.7 | clears; no foe left |
| FL-5 | capped 150 s; caster:tele 5/5 @5.5,-4.6, swooper:patrol 5/5 @0.3,-8.7 | clears; no foe left |
| FL-6 | capped 150 s; caster:patrol 5/5 @5.5,-9.2, swooper:patrol 5/5 @0.3,-8.7 | clears; no foe left |

The "clears; no foe left" column is the contract in `tests/pk-124-gale-aerie-reach.test.mjs`. The gale-aerie rows in the committed `results.jsonl` and in the tables above are the re-measure after the second wave below (all six survivor seeds clear).

**Second wave and band (Kyle, 2026-12-04).** After the reach fix the opening pack fell in about 8.5 s. Kyle chose to add a second swooper wave (`AREA_SECOND_WAVE['gale-aerie']` in `src/areadress.ts`, spawned by `nextRoomWave` in `src/core/roomwaves.ts`). A swooper-only wave plateaus near 20 s (4 to 8 elites measured 13 to 22 s), so at 11:16 ET he accepted about 20 s: the wave is 7 elite swoopers and gale-aerie has its own 15-25 s band (`AREA_BANDS` in `scripts/fight-length.mjs`) instead of the 25-45 s named-elite band. Survivor pilot, FL-1 to FL-6: 18.42, 17.77, 19.2, 17.55, 21.55, 16.75 s (mean 18.5 s), all in band; `tests/pk-124-gale-aerie-wave.test.mjs` pins every seed.

**Third wave and band (Kyle, 2026-12-04 19:36 ET).** "Add one swooper wave and move gale-aerie to the 25-45 s named-elite band" replaces the 11:16 ET 15-25 s override. `AREA_THIRD_WAVE['gale-aerie']` adds 7 more elite swoopers on the second wave's spots (which the knight already reaches, so the stall above cannot return); it spawns once the second wave is down, and `AREA_BANDS` is now empty. Survivor pilot, FL-1 to FL-6 (bee X124): 27.62, 29.97, 28.98, 28.97, 36.02, 28.42 s, all in 25-45 s; without the third wave the same seeds measure 16.75-21.55 s.

## Card #90: HP/poise pass after the phase cards (2026-12-05)

Gate, from the card: ELITE-A (#88) and BOSS-A (#89) are both Done. Method unchanged from #47: one full `npm run measure:fights` on `main` at d0f19be, 84 cells, 16m53s.

**Result: no HP or poise change was needed in any room the phase cards own, and none was made.** Every survivor-pilot row is inside its band, before and after this card:

| area | band | survivor mean s | cleared/runs | in band |
|---|---|---|---|---|
| gale-aerie | elite 25-45 | 30 | 6/6 | yes |
| belfry | arena 60-120 | 60.1 | 5/24 | yes |
| bell-spire | arena 60-120 | 71.4 | 3/24 | yes |
| gauntlet | arena 60-120 | 76.5 | 3/6 | yes |
| rookery | arena 60-120 | 70.3 | 4/6 | yes |
| sanctum | boss 60-90 | 77.6 | 4/6 | yes |
| saltglass-cache | standard 12-25 | 13.4 | 6/6 | yes |
| vault | puzzle 5-15 | 6.5 | 4/6 | yes |

The card allows a change "only where a phase card left a measured gap"; there is no such gap, so HP and poise are untouched and `tests/pk-bestiary.test.mjs`'s `OLD_HP` was not re-baselined. The capped runs in the follow-up table are pilot stalls with foes at full HP (wisps and sleepers the harness cannot reach, and the two idle-boss sanctum seeds filed as #127), not fight-length evidence, and an HP change would not move them.

**The standard rooms are short, and HP is the wrong lever.** Ten rooms measured with the press pilot (all cleared, no falls) sit below the 12 s floor: courtyard 2.9, bell-cache 4.4, cloister 5.8, sunken-cache 7.2, ossuary-cache 7.2, crypt 7.9, cinder-cache 7.9, sunken-undercroft 8.2, forge 9.1, ossuary-garden 11.1. Closing that with HP needs roughly 2x on the courtyard and 4x on the 3 s rooms, which is the sponge this card and Kyle's decision forbid; #90's exclusions route a gap that needs a mechanic to a new card. Filed as **#163 STANDARD-BAND** for the owners to choose between re-banding the opening rooms and adding content.

**One correction in this document.** The sanctum paragraph above (#89) reported a post-phase survivor mean of 9.2 s and a residual -50.8 s gap. This run reproduces 74.07-81.33 s on the four seeds that finish and does not reproduce 9.2 s, so that paragraph now carries the measured numbers.

The run wrote `FIGHT-LENGTH.md` and `results.jsonl`; both are byte-identical to the committed files apart from this section and the sanctum correction, so the committed tables were already current on `main` at d0f19be.
