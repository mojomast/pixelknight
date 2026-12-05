# Traversal that changes the game (research and proposal, card #134)

Docs only. This page changes no code, no test, no gate data and nothing in [SPEC.md](../../SPEC.md). The mapping in section 5 is a recommendation for a follow-up card.

## For the owners: accept or reject in one line per verb

The complaint (2026-12-03): the three gate verbs "behave as keys". That is accurate. `phase`, `climb` and `grapple` are checked at a door and change nothing about how the knight moves.

| # | Verb | What it is | Re-reads | Cost | Your call |
|---|---|---|---|---|---|
| V1 | **Phase Step** (extend) | Dodge passes through thin "phase" walls anywhere in a room, not only at an exit pad | `courtyard`, `cloister`, `sanctuary` | S | **accepted** for v1 (owner, 2026-12-04) |
| V2 | **Gale Dash as movement** (change) | Gale Dash lengthens the dodge, so it becomes a gap-crosser as well as a damage rider | `forge`, `cinder-foundry`, `sanctum` | S | **rejected** for v1 |
| V3 | **Hook-zip** (extend) | Hook can pull the *knight* to a hook post or a guarded foe, over lava | `forge`, `cinder-foundry`, `gauntlet` | M | **rejected** for v1 |
| V4 | **Mantle** (replace `climb`) | Hop over low walls and crates. Replaces the `climb` fade-to-next-room | `vault`, `gauntlet`, `ossuary-garden` | M | **rejected** for v1 |

**The owners' pick is made (Kyle, 2026-12-04 19:38 ET): V1 only.** V2, V3 and V4 are rejected for v1; they stay in this page as the research record, with their costs, so nobody re-derives them. Building V1 is its own card — this page decides nothing further and touches no code. [MECHANICS.md](./MECHANICS.md) section 1's *Decision* now records both the reopen and the V1 pick.

Rejected (section 7): double jump and wall jump, a speed booster with a charge strip, Ori-style bash, swimming, a revealing lantern, and a glide.

**The verb-set decision this needed is made (owner, Kyle, 2026-12-04 19:18 ET).** [MECHANICS.md](./MECHANICS.md) section 1's *Decision* is now **reopened for changes to existing verbs only**: a candidate may change how one of the twelve already behaves, but there is no new button and no thirteenth verb, and none of V1–V4 is built until the owner picks one. Every proposal below changes or replaces an existing verb; none adds a thirteenth button. V1, V2 and V3 reuse the dodge and the Hook, and V4 replaces Climb. Note which of them touch a **gate** verb (Hook, Phase, Climb): V1 extends Phase's reach, V3 extends Hook's reach and V4 replaces Climb, so those three are gate-reach changes — the case where "change to an existing verb" is a scope change in disguise and needs the owners' word. V2 (dodge length) touches no gate verb.

**What this will not do:** it will not make the map feel fuller, add rooms, add rewards, or fix the placement of anything (section 8).

---

## 1. What "traversal that changes the game" looks like

The test used throughout: after the unlock, does a room the player has *already walked through* play differently, so they want to go back? A key only answers "can I go through". A traversal verb answers "what can I do here that I could not before". These are from memory of the games, cited by mechanic only, with no quotes or dates.

| Game | Unlock | What it opens | What it *re-reads* in the old map |
|---|---|---|---|
| Hollow Knight | Mothwing Cloak (dash) | Wide gaps | Every room with a gap you had walked up to and turned back from. It also changes fights, as an escape and a gap-closer. |
| Hollow Knight | Mantis Claw (cling and wall-jump) | Tall shafts | Vertical rooms you had only descended. They become two-way, so the world gets shorter. |
| Super Metroid | Wall jump, speed booster, shinespark | Shafts, and blocks across long runs | Rooms with a visible long straight run. The run is *there from the start* and reads as scenery until the unlock. |
| Ori | Bash, Launch | Using foes and projectiles as anchors | Combat rooms: enemies become part of the route. |
| Celeste | Dash in 8 directions | Everything, from the first screen | Not a gate. Direction is the skill, and the map is built around it. |
| Axiom Verge | Address Disruptor, Grapple | Glitch and grapple spots | Rooms whose "wrong-looking" tiles now do something. |
| Animal Well | Items with *several* uses (disc, yoyo, bubble wand) | Different paths per item | The same room has more than one answer, so the route is the player's, not the map's. |
| Tunic | Knowledge, plus a few items | Hidden paths | Rooms where the player *noticed* something; the unlock is learning. |

What they share, and what the proposal below takes from them:

1. **The obstacle is visible before the unlock.** A gap, a shaft, a long run. Nothing is "a door that wants an item".
2. **The verb is useful in the first minute after you get it.** Dash and claw are used in combat and in ordinary movement, not just at the one spot that justified them.
3. **The way back changes too.** The new verb shortens routes the player already uses.

By these tests the current gates fail all three, which is the structural reason for the owner's report. (Section 3 gives the graph evidence.)

## 2. The constraint: there is no height

The player is top-down on the XZ plane, with no jump, no gravity and no vertical velocity. `src/player.ts` has no Y movement. Characters are billboards at a fixed height. The camera does not pitch to show height. So "climb" today is a fade to the next room: no climbing motion exists, and the dust burst at `src/game.ts:3328` is the whole animation.

So every verb here is planar: a movement state with a timer, a stamina or focus cost, or a world anchor. For each I say how it **reads on a camera that cannot show height**. The rule I use: a verb may only change how far the knight goes, through what, and what it lands on. It may not rely on the player seeing "up".

Facts I rely on, all in the current code:
- The dodge is `state === 'dodge'`, `TUNE.dodgeTime` 0.28 s, `TUNE.dodgeSpeed` 13.4, cooldown `TUNE.dodgeCd` 0.42 s (`src/content/tune.ts`; the movement code is in `src/player.ts` around line 473). By my arithmetic from those constants, the dodge covers about 2.6 u (13.4 × 0.28 × the 0.69 average of the `0.38 + 0.62k` speed curve). **Verify this number in the build card before relying on it.**
- During a dodge the knight is not burned by lava (`src/game.ts:2801`, `player.state !== 'dodge'`).
- A phase door already is a solid the dodge can pass: `src/systems/blocks.ts:52` pushes `{ ...ex.solid, phase: true }`, and `src/player.ts:476` filters `phase` solids out of the dodge's collision list when `phaseDash` is true (passed from `verbs.has('phase')` at `src/game.ts:2764`). **So Phase is already the one real spatial verb. It is only used on an exit pad.** This is the key finding for V1.
- Lava channels are 3.6 u wide by 8.2 u deep in the forge, with a 3.3 u hazard box (0.15 u inset) (`src/rooms.ts` `addLavaChannel`, and the `forge` branch). They flank a central bridge, so they are scenery, not a gap, today.
- `Player` already has `hopT` and `landT` (`src/player.ts`). They are a hop animation, relevant to V4.

## 3. Why the current gates read as keys (graph evidence)

From `AREAS` in `src/content/areas.ts` (26 areas): 3 phase links, 2 climb, 5 grapple, 12 shortcut, the rest open.

1. **Every gate is one-way.** `courtyard→crypt` is `phase`; `crypt→courtyard` is `open`. Once through, the way back is always free, so nothing you learned changes any route you already used.
2. **The three verbs live at doors.** `openWalk` rejects phase, climb and grapple links, and the verb check is inside the single `for (const ex of room.exits)` loop at `src/game.ts:3296-3332` (climb branch `3326-3331`, dust burst `3328`). Phase additionally needs `player.state === 'dodge'` and a cleared room. Climb needs `verbs.has('climb')`, 16 stamina, and a cleared room or the entrance. Grapple is checked by `castGrapple` (`src/game.ts:3929`): it finds an exit with `gate === 'grapple'` within 1.8 u, then costs 22 stamina.
3. **Grant sites are the dead ends that precede the gates.** `cloister` grants `phase`, `crypt` grants `climb`, `rookery` grants `grapple`. This is the key-then-door pattern in its plainest form.
4. **Gale Dash is the closest thing to a traversal unlock in the build and it moves nobody.** `GearId 'dash-strike'` in `src/gear.ts`, placed in `gale-loft`, is turned into `dashStrike` by `computeBuildStats` and adds damage to a dodge that overlaps a foe ([GLOSSARY.md](./GLOSSARY.md), Phase and Gear entries). The dodge distance is unchanged. A "movement" unlock that is a damage number is a key by another name.

The intended first chapter ([FIRST-CHAPTER.md](./FIRST-CHAPTER.md), steps 1-6) walks `courtyard → cloister → back → sanctuary → back → crypt`, because the Crypt door is a phase gate and the Sanctuary stop (rest, shop) is required by the chapter plan though not enforced by the game. That is exactly the "go and get the key, then come back to the door" loop.

## 4. Candidate verbs

Each entry: what it does to movement, what it makes traversable, what it makes **skippable**, how it changes combat, and how it reads on a camera that cannot pitch. Re-read cases are named against real area ids in section 4.5.

### V1. Phase Step: dodge through thin walls (extend an existing verb)

- **Movement.** The dodge is unchanged. What changes is the world: some wall segments inside a room are marked `phase` and the dodge passes through them. The player should be able to *see* the wall is thin (a flickering or glassy panel, a sprite with an outline).
- **Makes traversable.** Short cuts through a room, to a nook or a cache the player could see through a grille and could not reach.
- **Makes skippable.** The long way round a room, and the fight that sits on the long way.
- **Combat.** Already has a rider: a dodge through a foe damages it once ([GLOSSARY.md](./GLOSSARY.md)). Add that the dodge also passes the guard of the Bulwark, Sentinel and Charger, landing in their flank. MECHANICS.md says guards break "from the flank, by a spin or by the hook", so Phase Step becomes a fourth, cheap answer. It is not a key, because it is used on every dodge.
- **Camera.** Reads cleanly. It is a thing going through a thing, on the plane.
- **Why first.** It already exists: `phase: true` on a solid and the `phaseDash` filter are in `src/systems/blocks.ts:52` and `src/player.ts:476`. The new work is content-side (`phase` solids in rooms) rather than a new state.

### V2. Gale Dash as movement (change an existing gear item)

- **Movement.** While Gale Dash is owned, the dodge goes further (a placeholder +40% distance, to be tuned) and the dash strike stays as it is.
- **Makes traversable.** Lava channels and any future gap wider than the base dodge's 2.6 u. The dodge is already burn-free (`src/game.ts:2801`), so lava is crossable *if the distance suffices*. The forge channel is 3.6 u wide with a 3.3 u hazard box (section 2), wider than the base dodge and narrower than a lengthened one. **This is a measurement, to be checked on the real room.**
- **Makes skippable.** The central bridge in `forge`, with whatever fights are on it.
- **Combat.** Best of the four. A longer dodge is a gap-closer and an escape on every encounter, and the dash strike rider is already there.
- **Camera.** Reads as a longer roll. Add a visible dash trail for distance, which is cheap.
- **Risk.** It makes the base dodge feel short once the player has seen the long one, and any test that locks dodge timing or distance (I have not checked) would need a deliberate update, never a loosened one.

### V3. Hook-zip: pull the knight, not only the foe (extend the Hook)

- **Movement.** Today the Hook has range 6.5 u in a forward cone and pulls a *foe* in for 1 damage and focus, or opens a grapple door at 22 stamina ([MECHANICS.md](./MECHANICS.md) section 1, `castGrapple` at `src/game.ts:3929`). V3 adds hook *posts* (a world anchor) and "heavy" foes that the knight is pulled toward. The knight travels the line as a short, committed planar dash.
- **Makes traversable.** Lava channels and any gap up to the hook range, at a post on the far side.
- **Makes skippable.** Bridges and the walk-around in the lava rooms; the approach to a guarded foe.
- **Combat.** Pull-to-foe lands the knight at a Bulwark's flank. Pull-to-post is an escape. Hook already gives focus (12 per hook), so it pays back.
- **Camera.** Reads: a line, a dash along it. A post is a pillar-like sprite. Height is not needed, because the hook is a horizontal line.
- **Cost.** More than V1 and V2: a new committed state, anchors as content, and a rule for the stamina cost (22 for doors today; reuse it).

### V4. Mantle: hop over low walls (replace `climb`)

- **Movement.** A short committed hop (using `hopT`/`landT`) over *low* solids: crates, low walls, rubble. Costs stamina like climb (16 today, a placeholder).
- **Makes traversable.** Low-wall shortcuts and the push-crate rooms from the other side.
- **Makes skippable.** Walk-arounds, and, in arenas, the foe's approach path. Foe pathing around low walls needs checking before any claim about "foes cannot follow".
- **Combat.** Vault cover to break line from ranged foes, and over the crates in arenas to flank. A hop with i-frames would make it a third dodge, which MECHANICS.md rejects; do not give it i-frames.
- **Camera.** The weakest of the four. It needs a low wall to look low on a camera that cannot show height: draw the wall short with a visible lip, and show a prompt. If playtests cannot read it, drop V4 (see the stop rule in section 6).
- **Why replace rather than extend.** Today's Climb has no motion and exists only as a stamina toll at 2 doors (`forge→rookery`, `forge→cinder-foundry`). A mantle can be a movement verb. A wall you "climb" cannot, on this camera.

### 4.5 Re-read table: three real areas per verb

Rooms are chosen from the real graph in `src/content/areas.ts`. The features I could verify are named as such. Where I describe a possible new feature (a phase panel, a hook post, a low wall), it is a content card for the follow-up, not something that exists.

| Verb | Area id | What the player already knows there | What changes |
|---|---|---|---|
| V1 Phase Step | `courtyard` | The hub. You pass through it at least three times on the first chapter, and the `crypt` door is on its west side. | Phase panels let you reach the crypt door and the `sanctuary` side without the full loop. The hub shortens. |
| V1 | `cloister` | The grant room, a dead end for the route. | A phase panel in the room, so the area you left becomes a route, not an exit. |
| V1 | `sanctuary` | The campfire room, with a `phase` link west to `vault`. | The vault door is one of three phase gates today; with panels, the room has a second phase use *inside* it. |
| V2 Gale Dash | `forge` | Two lava channels flanking a central bridge (`src/rooms.ts` forge branch). | The player can cut across the channels, and the room's fight geometry is open to them. |
| V2 | `cinder-foundry` | `kind: 'forge'`, so it uses the same room builder. Verify its lava layout. | Same, and it is where `forge`'s west door lands. |
| V2 | `sanctum` | Boss room with "lava corners" (`src/rooms.ts`, boss branch). | The corners stop being no-go; the boss fight gains a movement choice. |
| V3 Hook-zip | `forge` | The same channels. | Hook post across a channel: zip over, skip the bridge's fight. |
| V3 | `cinder-foundry` | A `grand` forge with `squad: 'lancer'`. | Lancers thrust in lanes; hook-to-foe puts you at the flank. |
| V3 | `gauntlet` | Elite room, `squad: 'chanter'`. The chanter's chant is interrupted by reaching it. | Hook-zip is the reach. It also gives the room a second solution. |
| V4 Mantle | `vault` | The push-crate puzzle room (the push-crate block in `src/rooms.ts`). | Hop low walls to approach the plate from either side; the puzzle gains a second solution. Care: it must not trivialise the puzzle. |
| V4 | `gauntlet` | Elite arena. | Low cover in an arena gives the player a vault that a foe path must go around. |
| V4 | `ossuary-garden` | `grand`, `squad: 'bulwark'`, reached by the `crypt` hook door. | Low walls and rubble in a garden are natural: a route through that skips the guard approach. |

Honest limit: I have verified the lava channels and the push-crate room in the room builder, and the squads and sizes from `AREAS`. I have **not** audited each room's collision layout. The follow-up card must confirm each cell above against the real room before it places a panel, post or wall.

## 5. Mapping onto what exists

| Gate / verb today | Links (from `AREAS`) | Recommendation | Why |
|---|---|---|---|
| `phase` | `courtyard→crypt`, `cloister→sunken-undercroft`, `sanctuary→vault` | **Become a real traversal verb (V1).** Keep the three exit gates; they are the tutorial. Add phase panels *inside* rooms. | It already is spatial: the dodge passes a `phase` solid. It is the cheapest conversion. |
| `climb` | `forge→rookery`, `forge→cinder-foundry` | **Replace** with Mantle (V4), or **stay a permission** if V4 fails the camera test. Do not keep it as a fade-to-next-room *and* call it a verb. | There is no height to climb. It is the weakest on this camera. |
| `grapple` | `crypt→sanctum`, `crypt→ossuary-garden`, `rookery→belfry`, `belfry→bell-spire`, `gale-aerie→saltglass-cache` | **Become a real traversal verb (V3)**, with doors converted last. | Hook is already combat-useful (it pulls a foe), so it is the one gate verb that is not a pure key. It has the most gates (5), so converting it changes most of the map. |
| Gale Dash | `gale-loft` pickup | **Become a real traversal verb (V2).** | It is a movement unlock that moves nobody. |
| `shortcut` | 12 links | **Stay as permissions.** | They are one-way openers from the far side, not verbs. They are the part of the design that already works as a re-read. |

A note on one-way gates. Conversion does not require two-way doors, but a verb that opens a space should also change the way back. When V1 and V3 land, make the first conversions two-way (for example, `courtyard→crypt` as a phase *panel* in the courtyard wall, so the crypt side's way back stays a normal door, and the shortcut stays open from both sides).

## 6. Cost and build order

Units: **S** is one card of about a day (a state flag or content, plus one test file), **M** is two to three cards, **L** is a card series. "Systems" are the ones from [ARCHITECTURE.md](./ARCHITECTURE.md).

| Verb | Size | Movement | Camera | Collision | Animation | Tests |
|---|---|---|---|---|---|---|
| V1 Phase Step | **S** for the first panels, then content | none (reuse `phaseDash`) | none | add `phase` solids per room, `src/systems/blocks.ts`, `src/rooms.ts` | glassy panel material | a reachability case: the panel room is crossable only while dodging with `phase`; `auditReachability()` stays `[]` |
| V2 Gale Dash | **S** | dodge distance multiplier in `computeBuildStats` and `src/player.ts` | none | none | dash trail | a distance case; dodge timing tests are *updated deliberately*, never loosened |
| V3 Hook-zip | **M** | a committed hook-pull state, `src/player.ts` | none | anchors as content; line-clear check | line and travel | an anchor reachability case; stamina cost case; no softlock on a cleared room |
| V4 Mantle | **M** | a hop over `low` solids, using `hopT`/`landT` | maybe a clearer low-wall look | a `low` solid class, foe pathing check | hop | a case per low solid; a foe-path case |

**Build order (largest re-read per unit of work first):**

1. **V1.** Cost S. Two of three gates already use it and the collision code exists. First deliverable: three panels in `courtyard`, `cloister` and `sanctuary`, plus a test.
2. **V2.** Cost S. One multiplier, and the lava rooms become a different place. Second deliverable: measure the forge channel against the longer dodge.
3. **V3.** Cost M. It converts five gates and the most map, but needs a new state.
4. **V4.** Cost M, and only if a playtest can read the hop on the fixed camera.

**Stop rule.** After V1 and V2, a person plays the first chapter. If the player does not choose to revisit a room *voluntarily*, stop and rework before spending on V3 and V4.

Acceptance of this page is also a gate on the next cards: no gate-data change should land until the owners take or reject each of V1 to V4. That includes world layout, which these verbs depend on.

## 7. What to keep out

**Rejected verbs**

| Verb | Why rejected |
|---|---|
| Double jump / wall jump | There is no vertical axis and the camera cannot show one. It would need a new simulation dimension, not a new verb. |
| Speed booster with a charge strip (Super Metroid) | Our map has no long straight runs, and rooms are small. Without shinespark-style re-reads it is a key for "cracked wall" doors. A sprint also trivialises kiting at 6.7 u/s. |
| Ori-style bash on projectiles | It needs a slowdown window, fast-moving anchors and a camera that can follow. The projectile sim is in `src/core/` and the foes' tells run from 0.35 s; a slow-mo bash adds a fourth defensive-ish verb, which MECHANICS.md rejects in spirit. |
| Swimming / wading | Only lava is a hazard (`lavaZones`). Water is scenery. A swim verb needs a new hazard system first. |
| Revealing lantern (Tunic-like) | It reveals, it does not move. It is a key to secrets. It could be a cheap *addition* later, but not as a traversal verb. |
| Glide (Gale theme) | Needs a height to glide from. It would be a longer dodge in disguise, which is V2. |

**Anti-patterns (none of V1 to V4 may become these)**

1. **Backtracking for its own sake.** A re-read must shorten or change a route, not lengthen it. If the new verb's only effect is to unlock a room 12 rooms away, it is a key.
2. **Gates that exist to justify a verb.** Do not add a lava channel or a low wall only so V2 or V4 has something to do. Place the verb first, then ask whether the room already wanted it.
3. **Verbs that make the player slower.** No stamina cost on the dodge (MECHANICS.md keeps combat stamina-free), no windup on V1 or V2, and no commit time longer than the hop on V4.
4. **A verb that is useless in a fight.** If a playtest shows a verb is never used outside its door, treat it as a key and fold it back.

## 8. What this does not do

- It does **not** fix the map feeling empty. It re-reads rooms; it adds no content to them. Fewer rooms or more rewards is a separate decision.
- It does **not** add areas, rewards, or change the 6-room critical path, the boss, or `auditReachability()`.
- It does **not** change the gate data. Phase, climb and grapple links stay as they are until a follow-up card.
- It does **not** decide whether v1's verb set may change. That is the first owner decision above.
- It does **not** check each room's collision layout. Section 4.5 flags every cell that needs it.
- It does **not** fix the Courtyard hub loop in [FIRST-CHAPTER.md](./FIRST-CHAPTER.md); V1 only gives it another way through.
- It does **not** cover touch or gamepad bindings. V1 and V2 add no button. V3 reuses the Hook button. V4 would need a binding decision.

## Open questions for the owners

1. ~~May the twelve-verb "closed" decision be amended to allow V1 to V4?~~ **Answered 2026-12-04 (Kyle, 19:18 ET): the set is reopened for changes to existing verbs only — twelve rows, no new button, no thirteenth verb. No candidate is built until the owner picks one; the three that change a gate verb's reach (V1, V3, V4) still need his word.**
2. V2: how much longer is the dodge? (Placeholder: +40%, to be set by the forge measurement.)
3. V4: is a hop with no i-frames acceptable, and what is its binding? (Placeholder: the dodge button, context-sensitive near a low wall.)
4. V1: should the courtyard→crypt gate become a panel, or stay a pad? (Placeholder: stay a pad until the panel test passes.)
