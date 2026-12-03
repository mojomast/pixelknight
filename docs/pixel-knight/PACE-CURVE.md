# Pacing curve: measured against designed (card #71, proposal only)

Status: **proposal for the owners. No difficulty, foe or area data was changed.** The card asks for the curve to land as data, but a difficulty curve is a design choice (the card's acceptor is the owners, and AGENTS.md says not to decide the team's design). This page gives the measured picture, a concrete target per area to react to, and the places where scaling cannot work. If the owners accept or edit the targets, the data change is a separate, mechanical step.

## 1. Inputs

- **Designed intensity** (0 to 1 per area) is already in `src/content/areas.ts` and described in `src/pacing.ts`. It is the designer's curve: it rises along the critical path, forms a sawtooth with rests, and the boss room is exactly 1.
- **Measured fight length** is in [FIGHT-LENGTH.md](./FIGHT-LENGTH.md): the survivor pilot where it exists (vault, rookery, gauntlet, belfry, bell-spire), the press pilot elsewhere. Both pilots play a knight with **no build** (no relics, no skill tree), so a real player with a build will be faster.
- **Bands** are the M1 proposal in [MECHANICS.md](./MECHANICS.md): standard 15-30 s, elite 60-120 s, boss 120-180 s, plus card #55's puzzle band 5-15 s.

## 2. The curve: what the data says

Across the 12 standard rooms that have a measurement, the rank correlation between designed intensity and measured fight length is **0.21**: the fights are barely ordered by how hard the room is meant to be. Examples: `bell-cache` (intensity 0.48) is the second-shortest standard fight at 4.4 s, while `ossuary-garden` (0.40) takes 11.1 s; `gale-aerie`, a mini-boss hall at 0.68, takes 11.3 s, about the length of a forge.

## 3. Proposed targets (a starting point to disagree with)

How the targets were made, so you can reject them: inside each band, the lowest-intensity room gets the band minimum and the highest gets the band maximum, with the rest in between in proportion to intensity. This is arbitrary on purpose and only exists so there is a number to argue with. Gap = target minus measured.

Table:

| area | band | intensity | measured s | proposed target s | gap s |
|---|---|---|---|---|---|
| courtyard | standard | 0.15 | 2.9 | 15 | 12.1 |
| cloister | standard | 0.22 | 5.8 | 18 | 12.2 |
| forge | standard | 0.38 | 11.4 | 24 | 12.6 |
| crypt | standard | 0.35 | 8.4 | 23 | 14.6 |
| rookery | elite | 0.72 | 70.8 | 74 | 3.2 |
| belfry | elite | 0.75 | 59.7 | 85 | 25.3 |
| sanctum | boss | 1.00 | 6.4 | 150 | 143.6 |
| vault | puzzle | 0.18 | 5.9 | 10 | 4.1 |
| gauntlet | elite | 0.78 | 76.9 | 95 | 18.1 |
| cinder-foundry | standard | 0.55 | 14.1 | 30 | 15.9 |
| cinder-cache | standard | 0.50 | 7.9 | 28 | 20.1 |
| sunken-undercroft | standard | 0.38 | 10.1 | 24 | 13.9 |
| sunken-cache | standard | 0.45 | 7.2 | 26 | 18.8 |
| bell-spire | elite | 0.85 | 72.4 | 120 | 47.6 |
| bell-cache | standard | 0.48 | 4.4 | 27 | 22.6 |
| ossuary-garden | standard | 0.40 | 11.1 | 24 | 12.9 |
| ossuary-cache | standard | 0.52 | 7.2 | 29 | 21.8 |
| gale-aerie | elite | 0.68 | 11.3 | 60 | 48.7 |
| saltglass-cache | standard | 0.44 | 11.1 | 26 | 14.9 |

## 4. Where scaling cannot be the answer

The card says: do not raise HP globally to hit a target, and if a foe *type* has to change, say so. Ratio to reach each band minimum, from the measurements:

| Room | Needs | What that means |
|---|---|---|
| `sanctum` (boss) | 18.8x | A single boss at 6.4 s against 120-180 s. HP scaling alone would make a 19x sponge. It needs phases and add waves (card #89 BOSS-A). |
| `gale-aerie` (mini-boss) | 5.3x | One Gale Harrier plus three foes in 11 s against an elite band. It needs a phase template (card #88 ELITE-A), not more HP. |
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

## 7. Decisions for the owners

1. Keep the M1 bands, or change them (for example a lower band for the opening courtyard)?
2. Accept the interpolated targets in section 3, or give a different shape?
3. For the rooms in section 4, is the answer foe type, count or phases, and which cards own each?
