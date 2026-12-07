# Level plan: room mechanics as level design (card #150)

Status: **approved by Kyle 2026-12-04, 7:18 PM ET**, with one change: `forge`'s `primed-egg-blast` restored (section 1, row 3), chapter 1 accepted at 3 element rooms of 8. Awaiting frank-bot's acceptance: the arithmetic check on 5658cc8 passed, and the one false citation it found is corrected here — the `saltglass-cache` survivor row is #152's run, committed on `main` by PR #113 (`be580b1`). Implementation is #151. No code in this card. The plan describes the tree that
`claude/148-room-mechanics` (head `ea231b2`) merged into `main` as `b7afcfe` — 12 built elements,
8 with live room adapters. Measurements are against that tree unless a row says otherwise: the two
cells #93's band retune moved: the `forge` fight time is current at `main` `01ff86b` (the #93 merge);
the `saltglass-cache` survivor row is #152's `measure:fights` run, committed on `main` by PR #113
(merge `be580b1`, survivor table in `FIGHT-LENGTH.md`); `crypt` below is re-pointed to the committed press cell.

**Shipped (card #151, branch `claude/151-execute-plan`).** 9 placements in 8 rooms are in
`ROOM_MECHANICS` and live: `courtyard`, `forge`, `crypt`, `cinder-foundry`, `cinder-cache` (2),
`sunken-cache`, `ossuary-garden`, `bell-cache`. Three plan rows did not ship, and none of them is a code
gap:

- `saltglass-cache` — **dropped by owner decision (Kyle, 2026-12-06, Q3 c).** The room ships without an
  element. A band the player can walk around is decoration, and this plan's rule is that a room which
  cannot reach its band is named rather than padded. Do not re-add a decorative band here; the reason the
  band could not be honest is in ROOM-MECHANICS.md, "Dropped by owner decision".
- `ossuary-cache` — no element: the squad nudge that would move the hexer and chanter off the exit
  column was written, measured and reverted (seed FL-2 stopped clearing the room), so the room stays as
  it is until the squad is moved properly and re-measured.
- `ossuary-memorial` — the `saw-corridor-climb` removal is still open (#148 data, not this branch).

`?mech=0` builds no mechanics, but it is **not byte-identical** in `sunken-cache` and `bell-cache`: the
new throats there are room geometry keyed on the area id and add 2 wall solids each in both modes. The
other 24 rooms build exactly as before.

Why this card exists: the shipped `ROOM_MECHANICS` table is a placeholder — its own header says
*"Placements are PLACEHOLDERS for the owners to move."* Positions were chosen to clear the spawn point
and the exit, not because the room needs them, so several elements can be walked around. That is what
this plan replaces.

**Verified starting state** (not taken from the brief):

| Fact | Value |
|---|---|
| built elements (`MECHANICS`) | **12**; 2 more documented and planned (`twin-lever-lift`, `cursed-chest-bargain`) |
| elements with a live room adapter | **8** (the four newest PoCs are gallery-only until an adapter exists) |
| placements today | 5 rooms, 13 placements |
| rooms in the world | 26 (`AREAS`), reach order from `auditReachability` |
| `src/game.ts` | 3621 lines, cap 3621 — **zero headroom** |

Two corrections the brief carried and this plan does not: **12 built, not 14**, and **gale-aerie's band
is 15–25 s** (`FIGHT-LENGTH.md`, accepted by Kyle 2026-12-04, measured 18.5 s), not the 25–45 s named-elite
default.

---

## 1. Placement table, all 26 areas

Reach order is the game's own audit, converted to hops from the courtyard (section 2). "Element" means a
room-mechanic element; every other room keeps whatever it already is: a fight, a puzzle, a rest, an arena
or the boss.

### Chapter 1 — hops 0–2 (8 rooms, 3 element rooms)

| # | Area | Kind | Band | Element(s) | Position (room-local m) | Why this room wants it | Verb gate |
|---|---|---|---|---|---|---|---|
| 1 | `courtyard` | courtyard | standard | `spike-pit-lure` | (0, 4.6) | The hub's first pack walks the spawn-to-centre line; the plate sits on it, and the floor kills a 3 HP foe in one press where the sword needs two. This is the teaching instance: one rule, met on the way in, no new key. | none |
| 2 | `cloister` | crypt | standard | **none** | — | This is the room that *grants* Phase Step. The dash is the mechanic here and it teaches itself at the gate. A second element in the same room competes with the lesson. | — |
| 3 | `forge` | forge | standard | `primed-egg-blast` | (0, −2.6) | Ten foes funnelled onto one 8.8 m bridge between two lava trenches, and it is the cheapest seconds in the game after #93: the room measures **9.1 s over 10 foes** (7.42–10.68 s) against a 12 s floor, and the egg is estimated at ~5 s, which puts it at ~14 s, in band. **Restored by Kyle (2026-12-04, 7:18 PM ET), accepting chapter 1 at 3 element rooms of 8 rather than the one-in-three cap.** | none (javelin is a starting key) |
| 4 | `sanctuary` | sanctuary | none | **none** | — | Rest room, no fight. An element replaces the breather. | — |
| 5 | `well` | well | none | **none** | — | Rest room between the cloister and a 60–120 s arena; it is the pacing trough that makes both legible. | — |
| 6 | `crypt` | crypt | standard | `crossbow-sentry-line` | (7.2, 1.4), rot π | Entered through the phase gate, both of its other doors are grapple-gated, so it has exactly **one** traffic line. Three sentry lanes cross it: the room becomes read-the-metronome rather than walk-through. | none |
| 7 | `vault` | puzzle | puzzle | **none** | — | Already a puzzle (crate onto the rune plate); `barrel-on-plate` would duplicate the verb. Measured 5.9 s, inside its 5–15 s band. | — |
| 8 | `sunken-undercroft` | crypt | standard (grand) | **none** | — | A 37 × 30.4 m nave cannot be made unwalkable-around by a 2.4 m plate; the honest version needs a full-width chancel screen, which spends its seconds outside the fight clock. Left alone, and named here rather than padded. | — |

### Chapter 2 — hops 3–4 (10 rooms, 4 element rooms, 1 combination room)

| # | Area | Kind | Band | Element(s) | Position | Why this room | Verb gate |
|---|---|---|---|---|---|---|---|
| 9 | `rookery` | elite | arena | **none** | — | Wave arena (The Rooks' Last Vigil, 70.3 s survivor, in band). Arenas take nothing, and this room *grants* the Hook — its exit is the better teacher. | — |
| 10 | `gauntlet` | elite | arena | **none** | — | Wave arena, 76.5 s survivor, in band. | — |
| 11 | `cinder-foundry` | forge | standard (grand) | `primed-egg-blast` | (4.2, −6.6) | 13 foes across a bridge; an egg in the south bowl lets the lancer and the east wisp be baited into one blast while the lava keeps the fight there. | none |
| 12 | `sunken-mosaic` | puzzle | none | **none** | — | Already builds the crate/plate vault and is a rest room. | — |
| 13 | `belfry` | elite | arena | **none** | — | Arena (5/24 clears). Its measured defect is pilot reachability, not missing mechanics; a hazard would mask a pathing bug. | — |
| 14 | `sanctum` | boss | boss | **none** | — | Boss room: hard exclusion, enforced by `install.ts` and a test. | — |
| 15 | `cinder-cooling` | puzzle | none | **none** | — | Rest room and the wing's only breather after a 13-foe foundry. | — |
| 16 | **`cinder-cache`** | forge | standard | **`parry-volley-riposte` (0, −3.0) + `spike-pit-lure` (0, −5.6)** | — | **The one combination room.** The three-bolt turret fires a 7.4 m lane across the only bridge between the lava trenches, and the plate sits one lane-width south of it: the player must take the parry beat and the plate timing in the same crossing. Both effects are the room's own damage, no new system. | none |
| 17 | `sunken-cache` | crypt | standard | `spike-pit-lure` | (0, 2.2) | A 2.4 m throat in a new full-width bulkhead is the only way south into the pack, so the lure is the crossing decision rather than decoration. Needs the geometry in section 4. | none |
| 18 | `ossuary-garden` | courtyard | standard (grand) | `crossbow-sentry-line` | (6.0, −1.2), rot π | The hall's fight ends in its eastern third; three lanes running west across the north–south column put the metronome on the route the fight already uses. | none |

### Chapter 3 — hops 5–7 (8 rooms, 2 element rooms)

| # | Area | Kind | Band | Element(s) | Position | Why this room | Verb gate |
|---|---|---|---|---|---|---|---|
| 19 | `bell-spire` | elite | arena | **none** | — | Wave arena (71.4 s survivor, in band); its two lava channels plus four pillars leave less free floor than a sentry footprint or a blast ring needs. | — |
| 20 | `ossuary-memorial` | courtyard | none | **none** (remove the saw) | — | Rest room (`rest: true`, intensity 0.01, shrine). The current `saw-corridor-climb` here is a 12 s no-combat gauntlet standing in the one place the run stops taxing the player, and it gates nothing: the marrow cache is through the east door, not past the saw. | — |
| 21 | `ossuary-cache` | crypt | standard | **none — prerequisite fails** | — | Wisp, chanter and hexer all stand on the exit column, and the wisp is lava-immune, so any hazard element leaves a third of the stack untouched. Fix the squad placement first (section 4, item 4), then this room takes `spike-pit-lure` at (−4.2, −5.6). | — |
| 22 | `gale-aerie` | elite | elite 15–25 | **none** | — | Already in band at 18.5 s, and every damage element *subtracts* from a room that is short: one egg throw gutting the 7-swooper wave removes the seconds the wave exists to supply. Any new solid in x ±5, z −8..−1 risks the #124 150 s stall coming back. | — |
| 23 | `bell-chapel` | sanctuary | none | **none** | — | The only heal between the spire and the cache. | — |
| 24 | `gale-loft` | puzzle | none | **none** | — | Already has its own crate/plate puzzle and is the breath before the aerie. | — |
| 25 | `saltglass-cache` | crypt | standard | ~~`grapple-ring-chain`~~ **none — dropped** | — | **Dropped by owner decision (Kyle, 2026-12-06, Q3 c): the room ships without an element.** The original case was that the room is **grapple-gated** (`gale-aerie → saltglass-cache: grapple`), so a ring chain over a crossing nothing else can make would be the honest use; the band could not be built honestly (it burns the knight while he hangs), and a band he can walk around is decoration, so it was dropped rather than faked. | — |
| 26 | `bell-cache` | courtyard | standard | `spike-pit-lure` | (0, −3.2) | Between the pillar pair, a 2.4 m throat is the only way from the entry chamber to the west door, splitting the 8-foe pack so the lure fires mid-fight. Replaces all three current placeholders — the dash gate there is a free-standing shutter in open floor and the volley turret sits on the spawn pad firing down the spawn lane. | none |

**Summary: 9 of 26 rooms carry a mechanic (10 placements), 1 of them a combination room — 8 rooms and 9
placements once the `saltglass-cache` drop lands (Kyle, 2026-12-06).** The rest take none, and every one of
those "none" answers is a stated reason, not an omission.

---

## 2. Progression argument, and the hard rule

**Hard rule.** An element that needs a traversal verb may not appear in any room reachable **before** the
area that grants that verb. The check is not "I read the map": reach hops come from replicating
`auditReachability` (`src/region.ts`) over `AREAS`, collecting each grant the moment its area is reached.

| Verb | Granted in | Grant hop | Opens |
|---|---|---|---|
| `phase` | `cloister` | 1 | courtyard→crypt, cloister→sunken-undercroft |
| `climb` | `crypt` | 2 | forge→rookery, forge→cinder-foundry |
| `grapple` | `rookery` | 3 | crypt→sanctum, crypt→ossuary-garden, rookery→belfry, belfry→bell-spire, gale-aerie→saltglass-cache |

Reach hops (audit, breadth-major):

| Hop | Areas |
|---|---|
| 0 | courtyard |
| 1 | cloister, forge, sanctuary |
| 2 | well, crypt, vault, sunken-undercroft |
| 3 | rookery, gauntlet, cinder-foundry, sunken-mosaic |
| 4 | belfry, sanctum, cinder-cooling, cinder-cache, sunken-cache, ossuary-garden |
| 5 | bell-spire, ossuary-memorial, gale-aerie |
| 6 | bell-chapel, ossuary-cache, gale-loft, saltglass-cache |
| 7 | bell-cache |

**Placement vs grant, per element that has a gate:**

| Room | Hop | Element | Verb needed | Grant hop | Legal? |
|---|---|---|---|---|---|
| courtyard | 0 | spike-pit-lure | none | — | ✅ |
| crypt | 2 | crossbow-sentry-line | none | — | ✅ |
| cinder-foundry | 3 | primed-egg-blast | none | — | ✅ |
| cinder-cache | 4 | parry-volley-riposte + spike-pit-lure | none | — | ✅ |
| sunken-cache | 4 | spike-pit-lure | none | — | ✅ |
| ossuary-garden | 4 | crossbow-sentry-line | none | — | ✅ |
| saltglass-cache | 6 | ~~grapple-ring-chain~~ (dropped) | **grapple** | 3 | n/a — no placement ships (owner, 2026-12-06) |
| bell-cache | 7 | spike-pit-lure | none | — | ✅ |

Seven of the 12 built elements have no placement in this plan, and the grant rule explains most of them:
`saw-corridor-climb` (needs climb, and the only climb-adjacent rooms are arenas),
`barrel-on-plate` (no verb, but needs a vault-shaped room), `spike-gate-dash-window` (needs phase **and**
a throat), `bash-launch-off-projectile`/`grapple-pull-block-bridge`/`riposte-deathblow-duel`/
`rubble-pillar-drop` (no live room adapter yet — gallery PoCs).

**What the current table gets wrong, verified:**

- `cloister` carries `grapple-ring-chain` at (8, 8.5) — **illegal today**: the Hook is granted two rooms
  later in `rookery`, so the element cannot fire.
- `crypt` grants climb, so a climb element there would be unusable on first entry; its other two doors are
  grapple-gated, so it has exactly one traffic line — and all three of its current placements sit off it,
  which is why the room measured the same before and after they were installed.
- `bell-cache` carries `parry-volley-riposte` on the spawn pad, firing down the spawn lane.
- `ossuary-memorial`, a rest room, carries a 12 s combat-free climb gauntlet that gates nothing.

---

## 3. Density curve

| Chapter | Hops | Rooms | Element rooms | Placement | Combination rooms |
|---|---|---|---|---|---|
| 1 | 0–2 | 8 | 3 | courtyard, forge, crypt | none |
| 2 | 3–4 | 10 | 4 | cinder-foundry, cinder-cache, sunken-cache, ossuary-garden | **cinder-cache** (volley + pit) |
| 3 | 5–7 | 8 | 2 → **1 shipped** | ~~saltglass-cache~~ (**dropped by owner, 2026-12-06**), bell-cache | none |

Chapter 1 is 1 in 2.7 rooms, chapter 2 is 1 in 2.5, chapter 3 is 1 in 4. **Chapter 1 is over the one-in-three
cap and that is deliberate**: Kyle restored `forge`'s `primed-egg-blast` on 2026-12-04 (7:18 PM ET) because
the room measures 9.1 s against a 12 s floor and the egg is the only lever left after #93 added its fodder.
The density rises out of chapter 1 into chapter 2. Chapter 3 returns to the
chapter-1 rate instead of rising again, and that is the exclusion rule working rather than a miss: the
endgame's rooms are arenas (`bell-spire`, `gale-aerie`) and the boss (`sanctum`), which take no element, so
the eight chapter-3 rooms hold only two honest hosts — `saltglass-cache` (the one grapple-gated room) and
`bell-cache` (the throat). Raising chapter 3 means adding a side room for an element that has no host
(section 7), not downgrading an arena.

**Post-approval change (Kyle, 2026-12-06, Q3 c):** the `saltglass-cache` placement is **dropped**, so
chapter 3 ships **1 element room of 8** (`bell-cache`), not 2. The paragraph above records the approved
plan's arithmetic; the shipped count is the one in the status section at the top of this file.

The chapter-1 count is 3 of 8. It was cut to 2 to meet the cap, and Kyle restored it on the record: the
cost of holding the cap was a room stuck 2.9 s under its band, and the plan would rather be honest about
being over a density guideline than pretend the room is fine.

**Combination room, justified:** `cinder-cache`. It is a 7.9 s forge room that needs about +6 s, it has
the only bridge between two lava trenches, and both of its effects are the room's own damage. The parry
lane sits at z −3.8..−2.2 and the plate at (0, −5.6) with a 1.2 m radius, so the two do not overlap
(0.6 m gap) and the player has to take the parry beat *while* timing the plate. If the implementation
finds that unfair in measurement, the plate moves 1.5 m further south rather than the lane moving.

---

## 4. Rebuild list

`src/rooms.ts` and `src/roomplan.ts` are **uncapped**; `src/game.ts` is not touched at all.

| # | Room | What changes | File | Est. lines |
|---|---|---|---|---|
| 1 | `sunken-cache` | Pearl-airlock bulkhead: 1.2 m spurs at z = 2.2 from x ±1.2 out to the side walls, leaving one 2.4 m opening at x = 0 (the existing pillar pair at ±5.4, 2.2 are the anchors). Per-area block keyed on `area.id`. | `src/rooms.ts` (crypt branch) | ~15 |
| 2 | `bell-cache` | Two 1.2 m spurs at z = −3.2 from x ±1.2 to the inner pool edge, leaving a 2.4 m throat at x = 0. Per-area block keyed on `area.id` (the courtyard branch builds three areas). | `src/rooms.ts` (courtyard branch) | ~12 |
| 3 | `saltglass-cache` | ~~A lava band under the ring chain: one channel about x −6..4 at z −4..2, using the existing `addLavaChannel`, so walking cannot cross and the Hook is the only route.~~ **DROPPED by owner decision (Kyle, 2026-12-06, Q3 c). Build nothing here.** | — | 0 |
| 4 | `ossuary-cache` | **Prerequisite, no element yet:** move the chanter and hexer off the x = 0 exit column (they currently overlap the wisp at / near (0, −5.2)). One line at the squad override, or a `GRAND_SPAWN_NUDGE`-style entry. | `src/rooms.ts:896` or `src/roomplan.ts` | ~6 |
| 5 | all | **Bug the plan depends on:** `installRoomMechanics` runs at `rooms.ts:1021`, *after* the seeded prop scatter at `rooms.ts:972`, so a scattered solid can land on a placement. Reserve each placement footprint before the scatter. | `src/rooms.ts` | ~6 + test |
| 6 | `ossuary-memorial` | Remove the `saw-corridor-climb` placement (data) and the "eight elements in five rooms" line it contradicts. | the room plan file (`roommechanics.ts`, on the #148 branch), docs | 2 |

Total: about 39 lines of geometry in two uncapped files, plus test and doc edits. Nothing in a capped file.

---

## 5. Time cost per element, and what each room's band becomes

Design estimates are the `Adds` column of `ROOM-MECHANICS.md`. **They are estimates, not measurements**,
and the phase-D measurement showed why: under the scripted press pilot, elements that the pilot does not
herd added **0.0 s** (courtyard 2.9, cloister 5.8, bell-cache 4.4 before and after).

| Room | Band | Now (press) | Element adds (est.) | Expected after | Honest statement |
|---|---|---|---|---|---|
| courtyard | standard 12–25 | 2.9 | +5 | ~8 (if engaged) | **Miss, and it stays a miss.** The 9.1 s gap is a foe-count problem; one element cannot close it and three stacked elements already measured 2.9 s. |
| forge | standard | 9.1 (10 foes) | +5 | ~14 | In band once the egg is in: 9.1 s today (`main` `01ff86b`, 7.42–10.68 s) against a 12 s floor, +5 s estimated from the egg. This is the room the cap cut, and Kyle restored it (section 1, row 3). |
| crypt | standard | 7.9 | +5 | ~13 | In band, if the lanes are on the traffic line (that is the whole point of the move). |
| cinder-foundry | standard | 12.7 | +5 | ~18 | In band. |
| cinder-cache | standard | 7.9 | +6 +5 | ~19 | In band; the combination room. |
| sunken-cache | standard | 7.2 | +5 | ~12 | Just inside; needs the throat or the plate is decoration. |
| ossuary-garden | standard | 11.1 | +5 | ~16 | In band. |
| saltglass-cache | standard | 13.4 (survivor) | +6 | ~19 | In band before the element. The press pilot dies 3/3 here (press cell `-`); the survivor pilot clears 6/6 at 12.40/13.47/15.43/14.83/12.02/12.47 s, mean 13.4, inside 12–25 s (committed `FIGHT-LENGTH.md` survivor table, #152 / PR #113 `be580b1`). |
| bell-cache | standard | 4.4 | +5 | ~9 | **Miss.** Needs +1–2 fodder from #93 as well; two elements would crowd a 2.4 m throat. |

Basis: the `Now` column is the press pilot in `FIGHT-LENGTH.md`, except `saltglass-cache`, where the
press pilot dies in all three seeds and the row is the survivor mean (marked `survivor`).

So: 7 rooms reach their band by estimate, 2 do not and say so (`courtyard`, `bell-cache`). **No band target is changed by this plan.**

The measurement caveat, stated for the owner: if `measure:fights` still reads 0 s movement after these
placements, that is the pilot, not the room — it walks at the nearest foe and never herds. The plan's
acceptance is a *human* reading each room, not a scripted pilot clearing it.

---

## 6. What this plan does not do

- No element in an arena (`rookery`, `gauntlet`, `belfry`, `bell-spire`) or the boss room (`sanctum`).
- No element before the ability it needs is granted (section 2 proves it).
- No new damage or collision system: hazards reuse `room.lavaZones`, which the game already burns foes and
  the knight with.
- No band target change, no `AREAS` change, no `game.ts` line.
- No element in a rest room (`sanctuary`, `well`, `bell-chapel`, `cinder-cooling`, `sunken-mosaic`,
  `gale-loft`, `ossuary-memorial`) — and the one that is there now comes out.
- No claim that this fixes the fight-length numbers. It fixes *what is in the room*; #93 owns the numbers.

---

## 7. What I would build, if the owner wants the elements that have no home

Seven of the twelve have no honest placement in the 26 rooms as built. Rather than force them:

- `saw-corridor-climb` — wants a bespoke climb shaft (9.4 m, two ledges, two saws). The honest host is a
  new side room off `rookery` or `bell-spire`, not a rest room.
- `barrel-on-plate` — wants an 8.8 × 4.2 walled vault with a hazard floor; `vault` and `cinder-cooling`
  already have the crate puzzle, so this needs its own room too.
- `spike-gate-dash-window` — wants a real throat with the shutters *in* it. `sunken-cache`'s new bulkhead
  is the only throat this plan builds, and the pit takes it; the alternative is a second bulkhead there
  with shutters instead of spikes.
- `grapple-pull-block-bridge`, `bash-launch-off-projectile`, `riposte-deathblow-duel`,
  `rubble-pillar-drop` — no live room adapter yet. Each needs a small adapter in
  the install module (`install.ts`, on the #148 branch) before it can be placed at all; that is implementation work, not design.

If the answer is "build the rooms these need", that is a second card with its own approval, and this plan
names the rooms it would add.
