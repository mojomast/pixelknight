# Pacing curve: measured against designed (card #71, proposal only)

Status: **proposal for the owners. No difficulty, foe or area data was changed.** The card asks for the curve to land as data, but a difficulty curve is a design choice (the card's acceptor is the owners, and AGENTS.md says not to decide the team's design). This page gives the measured picture, a concrete target per area to react to, and the places where scaling cannot work. If the owners accept or edit the targets, the data change is a separate, mechanical step.

## 1. Inputs

- **Designed intensity** (0 to 1 per area) is already in `src/content/areas.ts` and described in `src/pacing.ts`. It is the designer's curve: it rises along the critical path, forms a sawtooth with rests, and the boss room is exactly 1.
- **Measured fight length** is in [FIGHT-LENGTH.md](./FIGHT-LENGTH.md): the survivor pilot where it exists (vault, rookery, gauntlet, belfry, bell-spire), the press pilot elsewhere. Both pilots play a knight with **no build** (no relics, no skill tree), so a real player with a build will be faster.
- **Bands** are the decided ones in section 3 (DECISION-PACK, Kyle 2026-12-02). The measurement tables in FIGHT-LENGTH.md still show the older M1 bands until card #87 lands.

## 2. The curve: what the data says

Across the 12 standard rooms that have a measurement, the rank correlation between designed intensity and measured fight length is **0.21**: the fights are barely ordered by how hard the room is meant to be. Examples: `bell-cache` (intensity 0.48) is the second-shortest standard fight at 4.4 s, while `ossuary-garden` (0.40) takes 11.1 s; `gale-aerie`, a mini-boss hall at 0.68, takes 11.3 s, about the length of a forge.

## 3. Targets for the standard rooms (what is still open)

**Update 2026-12-03:** the bands are decided. Kyle (card #74, 2026-12-02 18:42 ET, DECISION-PACK decisions 6 to 8) set: standard rooms 12-25 s, puzzle 5-15 s, wave arenas 60-120 s, single named elites 25-45 s with phases, boss 60-90 s with phases. Bands are targets, so a room outside its band is a defect (P1). The 120-180 s boss band and the 15-30 s standard band used in the first version of this page are superseded, and the elite, boss and arena work belongs to cards #87, #88, #89 and #93. The one thing this page can still add is the **shape inside the standard band**: the card says the curve should follow difficulty, but a flat 12-25 s says nothing about which room is longer.

Table: the lowest-intensity standard room gets 12 s, the highest 25 s, the rest in proportion to designed intensity. This is arbitrary on purpose; it exists so there is a number to argue with. The alternative is a flat 12 s floor for all (what #93 does today). Gap = target minus measured.

| area | intensity | measured s | intensity-shaped target s | gap s |
|---|---|---|---|---|
| courtyard | 0.15 | 2.9 | 12 | 9.1 |
| cloister | 0.22 | 5.8 | 14 | 8.2 |
| forge | 0.38 | 11.4 | 19 | 7.6 |
| crypt | 0.35 | 8.4 | 19 | 10.6 |
| cinder-foundry | 0.55 | 14.1 | 25 | 10.9 |
| cinder-cache | 0.50 | 7.9 | 23 | 15.1 |
| sunken-undercroft | 0.38 | 10.1 | 19 | 8.9 |
| sunken-cache | 0.45 | 7.2 | 22 | 14.8 |
| bell-cache | 0.48 | 4.4 | 23 | 18.6 |
| ossuary-garden | 0.40 | 11.1 | 20 | 8.9 |
| ossuary-cache | 0.52 | 7.2 | 24 | 16.8 |
| saltglass-cache | 0.44 | 11.1 | 21 | 9.9 |

The 12 s floor alone already puts 11 of 12 rooms under target (`cinder-foundry`, 14.1 s, is in band). The shaped targets add about 0 to 13 s on top of the floor.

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

## 7. Decisions for the owners

Questions 1 and 3 of the first version are answered by the decisions in section 3 and need nothing further. What is left:

1. **Shape inside 12-25 s:** a flat floor for every standard room (card #93 as written), or the intensity-shaped targets above, so the harder rooms are the longer ones?
2. **The opening courtyard (2.9 s):** P1 calls it a defect, but a 4x longer opener may not be wanted. Keep it in the 12-25 s band, or give it a stated exception?
3. **Build reconciliation (R3, R4):** the pilots play without a build, so the bands describe a knight with no relics or tree. Do you want a build-on measurement before #93 retunes anything?
