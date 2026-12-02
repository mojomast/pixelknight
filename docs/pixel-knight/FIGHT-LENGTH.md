# Fight length per room (card #47)

Method: each area is teleported into on a fresh seeded run and played by the scripted `press` pilot from the M5 sweep harness, on the shipped `DEFAULT_WEIGHT` combat feel. Every area gets N seeds. Fight time is measured from the first exchange of damage (foe HP or knight HP drops) to the last foe down; a fall ends the run, so revives are not simulated. Sleeping gargoyles are not counted as live foes. Harness background: [LEVER-SWEEP.md](LEVER-SWEEP.md).

Bands (M1 proposal): standard 15-30 s, elite 60-120 s, boss 120-180 s.

Reproduce:

```
npm run measure:fights
```

<!-- table:start -->
| area | kind | band | foes | runs | mean s | spread s | min-max s | hits | falls | outside |
|---|---|---|---|---|---|---|---|---|---|---|
| courtyard | courtyard | standard | 6 | 3 | 2.9 | 0.1 | 2.78-3.02 | 0 | 0 | -12.1 |
| cloister | crypt | standard | 4 | 3 | 5.8 | 0.7 | 5.17-6.77 | 1 | 0 | -9.2 |
| well | well | none | 0 | 3 | - | - | - | 0 | 0 | - |
| forge | forge | standard | 8 | 3 | 11.4 | 4.4 | 7.82-17.57 | 2 | 0 | -3.6 |
| crypt | crypt | standard | 5 | 3 | 8.4 | 0.4 | 7.9-8.67 | 2.3 | 0 | -6.6 |
| rookery | elite | none | 0 | 3 | - | - | - | 0 | 0 | - |
| belfry | elite | elite | 1 | 3 | 12.8 | 2.1 | 10.62-14.88 | 2.3 | 0 | -47.2 |
| sanctum | boss | boss | 1 | 3 | 6.4 | 0 | 6.4-6.48 | 1.3 | 0 | -113.6 |
| sanctuary | sanctuary | none | 0 | 3 | - | - | - | 0 | 0 | - |
| vault | puzzle | standard | 3 | 3 | - | - | - | 2.3 | 1 | - |
| gauntlet | elite | elite | 6 | 3 | - | - | - | 2.3 | 3 | - |
| cinder-foundry | forge | standard | 13 | 3 | 14.1 | 1.8 | 11.87-16.32 | 3 | 0 | -0.9 |
| cinder-cooling | puzzle | none | 0 | 3 | - | - | - | 0 | 0 | - |
| cinder-cache | forge | standard | 9 | 3 | 7.9 | 0.6 | 7.15-8.5 | 1.7 | 0 | -7.1 |
| sunken-undercroft | crypt | standard | 5 | 3 | 10.1 | 1.1 | 8.92-11.58 | 1.7 | 0 | -4.9 |
| sunken-mosaic | puzzle | none | 0 | 3 | - | - | - | 0 | 0 | - |
| sunken-cache | crypt | standard | 5 | 3 | 7.2 | 1.2 | 5.58-8.45 | 0.3 | 0 | -7.8 |
| bell-spire | elite | elite | 1 | 3 | 15.5 | 2.2 | 13.3-17.75 | 4.7 | 1 | -44.5 |
| bell-chapel | sanctuary | none | 0 | 3 | - | - | - | 0 | 0 | - |
| bell-cache | courtyard | standard | 8 | 3 | 4.4 | 0.2 | 4.23-4.68 | 0.7 | 0 | -10.6 |
| ossuary-garden | courtyard | standard | 13 | 3 | 11.1 | 0.2 | 10.9-11.28 | 0.7 | 0 | -3.9 |
| ossuary-memorial | courtyard | none | 0 | 3 | - | - | - | 0 | 0 | - |
| ossuary-cache | crypt | standard | 5 | 3 | 7.2 | 1 | 6.02-8.53 | 1 | 0 | -7.8 |
| gale-aerie | elite | elite | 4 | 3 | 11.3 | 0.9 | 10.38-12.23 | 0.3 | 0 | -48.7 |
| gale-loft | puzzle | none | 0 | 3 | - | - | - | 0 | 0 | - |
| saltglass-cache | crypt | standard | 3 | 3 | 11.1 | 2.6 | 8.3-14.62 | 1.3 | 0 | -3.9 |

Outside the band:
- courtyard: -12.1 s
- cloister: -9.2 s
- forge: -3.6 s
- crypt: -6.6 s
- belfry: -47.2 s
- sanctum: -113.6 s
- cinder-foundry: -0.9 s
- cinder-cache: -7.1 s
- sunken-undercroft: -4.9 s
- sunken-cache: -7.8 s
- bell-spire: -44.5 s
- bell-cache: -10.6 s
- ossuary-garden: -3.9 s
- ossuary-cache: -7.8 s
- gale-aerie: -48.7 s
- saltglass-cache: -3.9 s
<!-- table:end -->

## Follow-up: vault, gauntlet, rookery, belfry and bell-spire (cards #54, #56)

Method: the `survivor` pilot plays like `press`, but its health is refilled every frame and `revives` counts the shrine revives a real knight with no healing would have spent. It circles a Prism Sentinel until it is behind its frontal guard. In a set-piece room it walks to the room centre the way the area starts its arena, wakes sleeping arena foes, and the room is clear only when the arena is cleared (rookery: The Rooks' Last Vigil, gauntlet: The Third Bell Drill). Six seeds per area, except belfry and bell-spire, which have 24 (see the card #56 section below). Same fight-time definition (first exchange of damage to the clear); foes is the most foes seen in one run, arena waves included. Raw cells: [results.jsonl](fight-length/results.jsonl).

<!-- followup:start -->
| area | kind | band | foes | runs | cleared | mean s | spread s | min-max s | hits | revives | capped | outside |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| vault | puzzle | standard | 3 | 6 | 4 | 5.9 | 0.5 | 5.43-6.53 | 9.7 | 0 | 2 | -9.1 |
| gauntlet | elite | elite | 25 | 6 | 3 | 76.9 | 11.3 | 67.12-92.73 | 11.2 | 2.3 | 3 | 0 |
| rookery | elite | elite | 17 | 6 | 4 | 70.8 | 9.3 | 63.85-86.85 | 20.5 | 1.5 | 2 | 0 |

Outside the band:
- vault: -9.1 s

Not measured:
- vault FL-1: capped at 150 s (left: sentinel:patrol:7/7@-8.2,-6.4)
- vault FL-3: capped at 150 s (left: sentinel:recover:7/7@-8.2,-6.4)
- gauntlet FL-4: capped at 150 s (left: sentinel:patrol:7/7@-12.1,9.7, bulwark:patrol:8/8@0.5,-5.8)
- gauntlet FL-5: capped at 150 s (left: sentinel:patrol:7/7@-12.1,9.7, bulwark:patrol:8/8@-11.8,-7.0)
- gauntlet FL-6: capped at 150 s (left: sentinel:patrol:7/7@-1.3,-9.7, sentinel:patrol:7/7@1.3,-9.7, bulwark:patrol:8/8@-0.1,-9.2)
- rookery FL-4: capped at 150 s (left: moth:patrol:2/3@-10.5,3.5, seneschal:patrol:18/18@-1.5,-8.7)
- rookery FL-6: capped at 150 s (left: moth:patrol:3/3@11.8,-0.6, moth:patrol:3/3@-3.2,8.3)
<!-- followup:end -->

## Re-measured: belfry and bell-spire (card #56)

TODO prose after the run.

<!-- waveone:start -->
<!-- waveone:end -->
