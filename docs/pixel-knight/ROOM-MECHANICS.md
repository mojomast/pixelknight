# Room mechanics menu (card #148, phase A)

Status: **research and proofs of concept for Kyle to pick from.** 12 of the 14 elements are built, each with a runnable proof of concept (a pure core under `src/core/mechanics/`, a gallery entry in `mechanics.html`, an autopilot and tests); 2 are still planned (`twin-lever-lift`, `cursed-chest-bargain`). 8 of the built elements have live adapters, and the approved level plan (card #151) places 4 of them (`spike-pit-lure`, `primed-egg-blast`, `crossbow-sentry-line`, `parry-volley-riposte`) as 9 placements in 8 real rooms (see [In the game](#in-the-game)); the other 4 (`bash-launch-off-projectile`, `riposte-deathblow-duel`, `grapple-pull-block-bridge`, `rubble-pillar-drop`) are gallery-only for now. No band target changed and `AREAS` is untouched. All work is on `claude/148-room-mechanics`.

Kyle's ask (Dec 4 2026, 12:55 PM ET): find more gameplay elements for rooms, "different stuff in different rooms the player has to engage with that makes advantage of the abilities unlocked for progression", researched widely, at least 12 examples, a proof of concept each so he can pick.

## Summary

PoC status: **built** means a pure core, a gallery view, an autopilot and a test exist. **planned** means documented here, not built yet.

| id | Name | Ability | Adds | Combat-compatible | PoC |
|---|---|---|---|---|---|
| `spike-gate-dash-window` | Spike Gate Dash Window | dash | ~5 s | yes | built |
| `saw-corridor-climb` | Saw Corridor Climb | climb | ~12 s | no | built |
| `grapple-ring-chain` | Grapple Ring Chain | grapple | ~6 s | yes | built |
| `bash-launch-off-projectile` | Launch Off Incoming Projectile | dodge-parry | ~4 s | yes | built |
| `parry-volley-riposte` | Parry Volley into Riposte | dodge-parry | ~6 s | yes | built |
| `riposte-deathblow-duel` | Riposte Window Duel | dodge-parry | ~8 s | yes | built |
| `grapple-pull-block-bridge` | Grapple-Pull Block Bridge | grapple | ~7 s | yes | built |
| `spike-pit-lure` | Spike Pit Lure | none (combat) | ~5 s | yes | built |
| `primed-egg-blast` | Primed Explosive Egg | projectile | ~5 s | yes | built |
| `rubble-pillar-drop` | Rubble Pillar Drop | projectile | ~4 s | yes | built |
| `crossbow-sentry-line` | Crossbow Sentry Line | none (combat) | ~5 s | yes | built |
| `barrel-on-plate` | Barrel on Pressure Plate | none | ~8 s | yes | built |
| `twin-lever-lift` | Twin Lever Lift | none | ~12 s | yes | planned |
| `cursed-chest-bargain` | Cursed Chest Bargain | none | ~5 s | yes | planned |

Ability labels are the card's. In this game they read as: `dash` is the dodge and Gale Dash, `climb` is Rook Climb, `grapple` is the Hook, `dodge-parry` is the dodge plus the Riposte meter (Q), `projectile` is the Runic Javelin, and `none` means the element works without any unlocked ability.

## Why this instead of more enemies

Card #93 (BAND-RETUNE) measured the short standard rooms against the 12-25 s band: courtyard about 5.6 s, bell-cache 7.9 s, crypt 8.4 s, cloister 8.5 s, and four more (sunken-undercroft, sunken-cache, ossuary-cache, cinder-cache) at about 9-11.6 s even with +9 fodder. Adding three tougher enemies reached about 10-13 s but inconsistently. Both levers fall short of 12-25 s because the room is small and the pilot kills what is in it quickly, so more bodies mean a little more of the same fight. An element changes what the player has to do, not how many foes they do it to, and each one below adds a fixed 4-12 s of reading and timing that does not shrink as the knight gets stronger. They also make the unlocked abilities (dash, climb, hook, riposte, javelin) matter inside rooms, not only at doors, which is what [TRAVERSAL-PROGRESSION.md](./TRAVERSAL-PROGRESSION.md) found missing.

**Open question for the owners (measurement).** `scripts/fight-length.mjs` states that fight time runs "from the first exchange of damage to the last foe down". Elements that spend their seconds before any damage or away from foes (`saw-corridor-climb`, `twin-lever-lift`, most of `barrel-on-plate`) would not lift that number unless the clock also covers them. Elements where foes are the mechanism (`spike-pit-lure`, `primed-egg-blast`, `parry-volley-riposte`, `riposte-deathblow-duel`, `crossbow-sentry-line`) land inside the fight window. I read this from the script header only and did not change it. Kyle picks which clock he wants before choosing between the two groups.

## How the scripted pilot clears each one

`fight-length.mjs --pilot press|survivor` drives rooms with a scripted pilot. Every element gives that pilot a deterministic path: a function of element state only (frame counter, plate or gate flags, foe positions), with no randomness and no aiming that depends on screen position. The built elements ship that path as `core.autopilot` in the pure core. The gallery runs it with `?auto=1` and `tests/pk-148-mechanics.test.mjs` drives the same function, so there is one implementation. Each element also states the shortest wrong action that must fail, and the test asserts that it does.

## The gallery and the element contract

- Open `mechanics.html?el=<id>` (add `&auto=1` for the autopilot). `npm run dev` serves it at `/mechanics.html`; `npm run build` emits `dist/mechanics.html` next to `index.html`. The default element is the first in the registry.
- Keys: WASD or arrows move, Space dash, J sword, K throw along facing, R reset, 1-3 switch element. The text panel uses the game's dark palette (`#121722`, `#f4e6c8`, accent `#7ce8ff`).
- `src/rooms/mechanics/types.ts` is the contract: a `MechDescriptor` (id, name, ability, secondsAdded, `build(ctx)`) whose `build` receives a `MechCtx` (a three.js group, `solids`, `hazards`) and returns a `MechInstance` with a per-frame `update(dt, actor)` hook. `src/rooms/mechanics/index.ts` is the registry.
- Each element is a view module `src/rooms/mechanics/<id>.ts` plus a **pure core** `src/core/mechanics/<id>.ts`: a state machine and geometry on a fixed 1/60 s frame, with no three.js, DOM, clock or `Math.random`. `src/core/mechanics/common.ts` holds the shared actor (walk, dash, attack), the run helper and the transcript checksum. The gallery is the renderer; the core is the rule.
- `src/rooms/` is classified `render` in `scripts/check-boundaries.mjs`. `src/game.ts` is not touched and imports nothing from the gallery.
- Gate for the whole set: `node --experimental-strip-types --no-warnings scripts/rooms-gallery-check.mjs` (autopilots clear and replay identically, this document lists all 14 ids and marks the built ones, the build wiring exists). Add `--shots <dir>` after `npm run build` to retake the screenshots.

### Built so far

| Element | Open it | Autopilot clears in |
|---|---|---|
| `spike-gate-dash-window` | `mechanics.html?el=spike-gate-dash-window` | 169 frames (2.8 s) |
| `spike-pit-lure` | `mechanics.html?el=spike-pit-lure` | 99 frames (1.6 s) |
| `primed-egg-blast` | `mechanics.html?el=primed-egg-blast` | 173 frames (2.9 s) |
| `saw-corridor-climb` | `mechanics.html?el=saw-corridor-climb` | 276 frames (4.6 s) |
| `grapple-ring-chain` | `mechanics.html?el=grapple-ring-chain` | 153 frames (2.5 s) |
| `parry-volley-riposte` | `mechanics.html?el=parry-volley-riposte` | 201 frames (3.4 s) |
| `barrel-on-plate` | `mechanics.html?el=barrel-on-plate` | 527 frames (8.8 s) |
| `crossbow-sentry-line` | `mechanics.html?el=crossbow-sentry-line` | 314 frames (5.2 s) |
| `bash-launch-off-projectile` | `mechanics.html?el=bash-launch-off-projectile&auto=1` | 82 frames (1.4 s) |
| `riposte-deathblow-duel` | `mechanics.html?el=riposte-deathblow-duel&auto=1` | 451 frames (7.5 s) |
| `grapple-pull-block-bridge` | `mechanics.html?el=grapple-pull-block-bridge&auto=1` | 237 frames (4.0 s) |
| `rubble-pillar-drop` | `mechanics.html?el=rubble-pillar-drop&auto=1` | 71 frames (1.2 s) |

The first eight rows are also reachable as `?el=<id>&auto=1`; all twelve are in the gallery list (keys 1-9 switch the first nine).

**Showcase.** `showcase.html?el=<id>` plays one element in a dressed room (walls, torches, caption card) and loops its autopilot; `showcase.html?level=demo` joins five elements into three adjacent rooms (gate; pit + egg; sentry + parry) in one scene, with `&auto=1` to run it unattended. Caption text and the level's room order are plain data in `src/core/mechanics/showcase-data.ts`; the view is `src/rooms/mechanics/showcase.ts`. Between elements the actor is carried to the next start point by a scripted walk, because each core owns its own actor and floor; a real level would need one shared actor and floor, which this does not claim.

Screenshots (headless Chrome, software GL, autopilot) are in [room-mechanics/](./room-mechanics/): `spike-gate-dash-window.png` (just after the dash), `spike-pit-lure.png`, `primed-egg-blast.png` (fuse nearly out, foes inside the ring). The five phase B elements (`saw-corridor-climb`, `grapple-ring-chain`, `parry-volley-riposte`, `barrel-on-plate`, `crossbow-sentry-line`) have no screenshots yet; this run could not take them. They are taken with `&ff=<seconds>`, which pre-plays that much autopilot at the fixed timestep before the first render; the scene is the real core state at that frame, not a mock-up. The autopilot is a bot that does it perfectly, so the times above are the floor. A human adds reading and positioning time; the "Adds" column is the estimate for a person.

## Elements

Rooms are named by their `AREAS` id and kind (`src/content/areas.ts`). "Fits" is a proposal; `AREAS` is unchanged. Sources are the ones the card named. This run did not re-fetch them, so treat the reference descriptions as the card's, not independently re-verified.

### spike-gate-dash-window — Spike Gate Dash Window

**Built.** `?el=spike-gate-dash-window`, core `src/core/mechanics/spike-gate-dash-window.ts`.

- **What the player does.** Two spiked shutters snap open and shut. The player stands at the marked edge, reads the rhythm and dashes through on the open frame. Walking is too slow and gets crushed back to the start; dashing early hits a solid shutter.
- **Ability.** dash.
- **Fits.** Corridors and thresholds in `crypt`-kind rooms (`crypt`, `sunken-undercroft`, `ossuary-cache`) and `forge`-kind rooms (`cinder-foundry`, `cinder-cache`); also guarding a cache entrance in `saltglass-cache`.
- **Adds.** About 5 s (up to one 3 s cycle of waiting plus the dash).
- **Pilot.** Walk to the edge, poll `gateOpen(frame)`, dash on the first open frame. No aiming. Clears in 169 frames.
- **In the PoC.** 3.0 s cycle, 0.4 s open (the card's generous window). The dash passes the spike damage but not the collider: a shut gate blocks it. A dash that starts inside the open window finishes safely even if the gate shuts mid-dash. The PoC has no foes; the combat claim (foes cannot enter the shutter tiles) is untested here.
- **Cost.** Low: one animated collider and a dash that ignores the damage layer.
- **Reference.** Celeste (2018), dash timing. Source: https://celeste.ink/wiki/Tech

### saw-corridor-climb — Saw Corridor Climb

**Built.** `?el=saw-corridor-climb`, core `src/core/mechanics/saw-corridor-climb.ts`.

- **What the player does.** A shaft of ledges is swept by two buzz-saws on offset cycles, with thorn strips on the walls. Climb a ledge, wait for the near saw to retreat, climb again, hop the thorn gap when the second saw clears. No combat, only sequencing.
- **Ability.** climb (Rook Climb).
- **Fits.** Tall rooms behind climb gates: `rookery` (elite, via `forge`), `cinder-foundry` and the approach to `rookery`; a `bell-spire` side shaft.
- **Adds.** About 12 s.
- **Pilot.** On a ledge, hop as soon as the guarding saw will stay quiet for the whole hop (`climbIsSafe`), in ledge order. Clears in 276 frames.
- **In the PoC.** Five ledges, four stretches, saws A and B alternating, each on a 2.0 s cycle that is dangerous for 1.1 s and quiet for 0.9 s (54 frames) against a 0.5 s (30 frame) hop; B runs half a cycle behind A. A hop is committed: if the stretch's saw is dangerous on any of its 30 frames the run fails. A held climb key fails at frame 0, and so does climbing on the last quiet frame of a window. The thorn strips are scenery only: no rule is attached to them, so the "hop the thorn gap" part of the idea is not tested. The climb is a 1D vertical shaft drawn top-down along z, not a real ledge-grab. It reads the new optional `climb` input bit; the three phase A cores do not read it (a test pins this).
- **Combat.** No: melee foes on narrow ledges shove the player into the saws. Ranged harassment from a balcony is the only safe addition.
- **Cost.** Medium: ledge-grab climbing and synchronised moving hazard volumes.
- **Reference.** Hollow Knight (2017), White Palace. Source: https://hollowknight.wiki/w/White_Palace

### grapple-ring-chain — Grapple Ring Chain

**Built.** `?el=grapple-ring-chain`, core `src/core/mechanics/grapple-ring-chain.ts`.

- **What the player does.** A pit or fire channel splits the room with three or four glowing anchor rings above it. Aim until a ring highlights green, grapple to it, re-aim at the next ring before the last de-activates. A wrong or late aim drops the player into the hazard.
- **Ability.** grapple (Hook).
- **Fits.** Rooms behind grapple gates: `sanctum` approach, `belfry`, `bell-spire`, `ossuary-garden`; lava in `forge` and `cinder-foundry`.
- **Adds.** About 6 s.
- **Pilot.** Aim at ring A (a fixed world coordinate), fire, wait for the arrival flag, aim at ring B, repeat in the authored A-B-C order. Clears in 153 frames.
- **In the PoC.** Three rings plus a permanent anchor on the far platform. Each ring is live for 1.7 s (100 frames) and the next goes live 60 frames after it, so the next ring is up 40 frames before the one you hang from dies. The grapple locks onto the live anchor best aligned with the aim (within about 23 degrees, range 7) and zips at 16 u/s. A ring that expires while hanging, or before a zip lands, drops the actor into the hazard band and fails the run. Hanging on the first ring and waiting fails; so does re-aiming after it dies. It uses the new optional `grapple` input bit with the `ax`/`az` aim. There are no foes and no i-frames in the PoC, so the combat claim below is untested here.
- **Combat.** Yes: ranged foes can still shoot mid-zip, but the zip grants brief i-frames and the ring route stays outside melee reach.
- **Cost.** Low: one aim-assist raycast, a tagged anchor list and a timed lerp with i-frames.
- **Reference.** Sekiro: Shadows Die Twice (2019); Metroid Dread (2021). Sources: https://sekiroshadowsdietwice.wiki.fextralife.com/Grappling_Hook, https://metroid.fandom.com/wiki/Grapple_Beam

### bash-launch-off-projectile — Launch Off Incoming Projectile

**Built (gallery only).** `?el=bash-launch-off-projectile`, core `src/core/mechanics/bash-launch-off-projectile.ts`. In the PoC a slow orb (6 u/s) comes down a fixed line at an actor standing before a pit; a parry inside the 12-frame window launches the actor 14 m along the aim held when parry was pressed. Landing on the far ledge clears it; aiming elsewhere (falls short), parrying 20 frames early, never parrying and walking into the pit all fail. Geometry only; launch distance and orb speed are placeholders.

- **What the player does.** A turret or foe fires a slow orb across a gap. The player lets it come close, parries it, time hiccups, the orb is redirected and the player is launched onto a ledge they could not reach.
- **Ability.** dodge-parry.
- **Fits.** Gaps in `elite` rooms with ranged foes: `gauntlet` (chanter squad), `bell-spire`; the ledge in `gale-aerie`.
- **Adds.** About 4 s.
- **Pilot.** Stand at the marked tile, wait until the projectile is inside the parry radius, parry, hold the launch direction, land on the ledge flag.
- **Combat.** Yes: foes are the fuel for a combat verb that doubles as traversal.
- **Cost.** Medium: parry must detect projectiles and convert the reflect into a directional impulse.
- **Reference.** Ori and the Blind Forest (2015), Bash. Source: https://oriandtheblindforest.fandom.com/wiki/Bash

### parry-volley-riposte — Parry Volley into Riposte

**Built.** `?el=parry-volley-riposte`, core `src/core/mechanics/parry-volley-riposte.ts`.

- **What the player does.** An archer or turret fires a readable volley. The player parries on the incoming frame, which negates damage and staggers the shooter, then closes and lands a riposte inside the counter window before the next volley.
- **Ability.** dodge-parry.
- **Fits.** Any standard room with a ranged squad: `bell-cache` (chanter), `ossuary-cache` (chanter), `courtyard`.
- **Adds.** About 6 s, inside the fight window.
- **Pilot.** Face the shooter, press parry on the projectile-spawn frame counter, walk forward, attack inside the stagger window. Clears in 201 frames.
- **In the PoC.** One turret on a fixed line, a 0.5 s charge tell, then a volley of three bolts 39 frames apart, each taking about 20 frames to arrive. The parry opens a 12-frame deflect span with a 30-frame cooldown; the autopilot presses it 6 frames before impact. A bolt that arrives outside the span ends the run. Deflecting the last bolt staggers the turret for 1.5 s and cancels the rest of that volley; a strike in reach during the stagger is the riposte and clears the room, a strike on an armed turret only clangs. Never parrying, parrying 20 frames early, and striking after the stagger ends all fail to clear. This is one scripted volley, not a squad; the stagger length and reach are placeholders. It uses the new optional `parry` input bit.
- **Combat.** Yes: it is the combat loop itself and the 12-frame deflect window is the fairness contract.
- **Cost.** Low: reuse the existing parry, add a stagger state and a riposte window on the shooter.
- **Reference.** Sekiro (2019), Deflection. Source: https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection

### riposte-deathblow-duel — Riposte Window Duel

**Built (gallery only).** `?el=riposte-deathblow-duel`, core `src/core/mechanics/riposte-deathblow-duel.ts`. In the PoC one elite swings every 3 s after a 0.5 s tell; a parry open on the swing frame staggers it for 1.2 s and a strike inside that is a riposte; three ripostes clear it. Never parrying, parrying 20 frames early, parrying without striking, striking after the stagger and striking an unstaggered elite (clang) do not clear it. Geometry only; timings are placeholders.

- **What the player does.** A shielded elite refuses damage until its guard breaks. Bait a heavy swing, parry it on the incoming frame to stagger it, land a riposte in the opening; two or three clean cycles end the duel.
- **Ability.** dodge-parry.
- **Fits.** Single-elite rooms: `rookery`, `belfry`, `gale-aerie`, `bell-spire`.
- **Adds.** About 8 s, inside the fight window.
- **Pilot.** Wait for the heavy-swing telegraph, parry at the authored frame, attack inside the riposte window, repeat three times.
- **Combat.** Yes: one elite, a fixed 12-frame parry window and a visible stagger, so it cannot gang up on the player.
- **Cost.** Low: one enemy state machine with a parry-gated vulnerability.
- **Reference.** Sekiro (2019), Deflection. Source: https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection

### grapple-pull-block-bridge — Grapple-Pull Block Bridge

**Built (gallery only).** `?el=grapple-pull-block-bridge`, core `src/core/mechanics/grapple-pull-block-bridge.ts`. In the PoC the hook (aim cone about 23 degrees, range 16) drags the block 5.5 m toward the actor over 20 frames; ending within 0.6 of the slot snaps it in as a 2 m wide bridge. Hooking from off the pit line drops the block in the pit and fails, aiming away does nothing, and walking the pit without a bridge or off its width falls. The block is not a collider and its physics is a straight slide; geometry only.

- **What the player does.** A metal block is wedged across a gap or a socket. Aim the grapple at it, pull it free and drag it into a slot to make a bridge or step, then cross. Pulling the wrong way drops it into the pit and forces a room reset.
- **Ability.** grapple.
- **Fits.** `puzzle`-kind rooms: `vault`, `cinder-cooling`, `sunken-mosaic`, `gale-loft`.
- **Adds.** About 7 s.
- **Pilot.** Aim the block, grapple-pull to the socket coordinate, release on snap, walk across.
- **Combat.** Yes: the pull is instant and the block is heavy, so it can also be dragged into a foe for a stagger.
- **Cost.** Medium: a constrained physics body plus socket snapping.
- **Reference.** The Legend of Zelda: Breath of the Wild (2017), Oman Au Shrine (Magnesis). Source: https://www.zeldadungeon.net/wiki/Oman_Au_Shrine

### spike-pit-lure — Spike Pit Lure

**Built.** `?el=spike-pit-lure`, core `src/core/mechanics/spike-pit-lure.ts`.

- **What the player does.** A floor plate arms when anything stands on it and fires after a fuse. The player stands on it so the pursuing foe walks onto it, then dashes clear just before it fires, leaving the foe impaled.
- **Ability.** None needed (dash makes the escape easy, not required in principle).
- **Fits.** Any combat room with open floor: `courtyard`, `cloister`, `crypt`, `cinder-cache`, `sunken-cache`.
- **Adds.** About 5 s, inside the fight window.
- **Pilot.** Walk to the plate centre, wait while it arms and the foe closes, dash off with 0.3 s of fuse left. Clears in 99 frames.
- **In the PoC.** Plate radius 1.2, fuse 1.2 s, spikes do 3 damage to a 3 HP foe and one hit to the player. Completion needs the foe killed by the spikes with the player unhurt; a sword kill, standing still, or dashing too late (3 frames of fuse) does not complete it. One foe, one plate; real rooms with packs, several plates and re-arming are not modelled. The foe is a plain chaser, not a real enemy.
- **Cost.** Low: proximity trigger, delay timer, damage volume.
- **Reference.** Hades (2020), Tartarus spike pits. Source: https://hades.fandom.com/wiki/Tartarus

### primed-egg-blast — Primed Explosive Egg

**Built.** `?el=primed-egg-blast`, core `src/core/mechanics/primed-egg-blast.ts`.

- **What the player does.** A glowing egg sits in the arena. A javelin hit primes it; after a short fuse it bursts for heavy damage in a radius and regrows later in the same place. The player throws so the burst catches a cluster of foes, from outside the ring.
- **Ability.** projectile (Runic Javelin).
- **Fits.** Rooms with packs: `ossuary-garden` (grand), `sunken-undercroft` (grand), `forge`, `cinder-foundry`; the second wave of `gale-aerie`.
- **Adds.** About 5 s, inside the fight window.
- **Pilot.** From the start tile, throw when every living foe will be inside the radius at the end of the fuse (the patrol is a pure function of the frame, so this is a prediction, not a guess). Clears in 173 frames.
- **In the PoC.** Fuse 1.5 s, radius 3, 6 damage to 4 HP foes, regrow 6 s, javelin 18 u/s. Three foes patrol a lane past the egg on a fixed ping-pong; they do not chase or attack, which is a stand-in for a real pack. The run is done at 2 or more blast kills with the player outside the radius; throwing at frame 0 catches too few, and priming it from inside the radius fails the run. The regrow timer is tested, but re-priming a second wave is not exercised by the autopilot.
- **Cost.** Low: a damageable prop with a fuse timer and respawn.
- **Reference.** Hades (2020), Elysium phoenix eggs. Source: https://hades.fandom.com/wiki/Elysium

### rubble-pillar-drop — Rubble Pillar Drop

**Built (gallery only).** `?el=rubble-pillar-drop`, core `src/core/mechanics/rubble-pillar-drop.ts`. In the PoC a javelin cracks a pillar, 0.75 s later rubble (radius 2.2) crushes foes and the actor under it; two foes patrol the lane on a pure ping-pong and both must be crushed with the actor clear. Dropping a pillar where the foes are not, or from under it, does not clear; a pillar falls once. Foes are a stand-in patrol, not real enemies; the javelin passes through them. Geometry only.

- **What the player does.** Four cracked pillars ring the arena. A javelin or heavy hit at a pillar's base shears it off and the falling rubble damages what is beneath. The player herds foes under one, then breaks it from a safe angle.
- **Ability.** projectile.
- **Fits.** `crypt`-kind and `elite` rooms with a large floor: `cloister`, `gauntlet`, `ossuary-garden`.
- **Adds.** About 4 s.
- **Pilot.** Position the foe under pillar 2, aim at its base, throw, step out of the shadow.
- **Combat.** Yes: rubble has a visible shadow tell and only harms what is under it.
- **Cost.** Low: a breakable prop plus telegraphed area damage.
- **Reference.** Hades (2020), Tartarus destructible pillar room. Source: https://hades.fandom.com/wiki/Tartarus

### crossbow-sentry-line — Crossbow Sentry Line

**Built.** `?el=crossbow-sentry-line`, core `src/core/mechanics/crossbow-sentry-line.ts`.

- **What the player does.** Wall-mounted crossbows fire along fixed lanes on a metronome. The player reads the lanes, steps into one so the bolt passes through a foe behind them, then crosses on the reload beat.
- **Ability.** None needed.
- **Fits.** Long thin rooms: `courtyard`, `bell-cache`, `crypt`, `sunken-cache`.
- **Adds.** About 5 s, inside the fight window.
- **Pilot.** Stand on the marked lane tile with a foe aligned, wait for the fire tick, step out, cross on the reload tick. Clears in 314 frames.
- **In the PoC.** Three hitscan lanes on a 2.0 s metronome (each lane fires every 120 frames; the top lane's first shot is frame 165, the middle lane's 205 and the bottom lane's 21; laser tell for the 0.4 s before each). A bolt hits the body nearest the wall. A chasing foe starts outside the lanes; the player stands in the top lane so the foe is between the wall and them, the foe soaks the bolt and dies, then the player crosses each lane right after it fires. The room clears only if the foe died to a bolt that was meant for the player (`soaked`) and the exit is reached unhit. Sprinting for the exit (the foe may still die to a stray bolt, but unsoaked), crossing straight after the kill, and a foe standing east of the player all fail. The foe is a plain chaser with no sword interaction. The fire frames are placeholders, not tuned.
- **Combat.** Yes: lanes are fixed and telegraphed, a positioning puzzle with enemies in it.
- **Cost.** Low: timed hitscan volumes with a visible laser tell.
- **Reference.** Hades (2020), Elysium automatic crossbow traps. Source: https://hades.fandom.com/wiki/Elysium

### barrel-on-plate — Barrel on Pressure Plate

**Built.** `?el=barrel-on-plate`, core `src/core/mechanics/barrel-on-plate.ts`.

- **What the player does.** A door is open only while a plate is weighted. The player picks up a barrel, carries it across low grates and moving platforms, drops it on the plate and walks through.
- **Ability.** None needed.
- **Fits.** `puzzle` rooms: `vault` (already has a plate), `cinder-cooling`, `sunken-mosaic`.
- **Adds.** About 8 s.
- **Pilot.** Interact to pick up, walk the authored path around grate volumes, stand on the plate, drop, walk through the door. Clears in 527 frames.
- **In the PoC.** An 8 by 6 field of hazard tiles with one 12-tile winding safe path. Carrying slows the walk to 60 percent and blocks the dash. Walking on a hazard tile fails the run; so does putting the barrel down on one (it is lost). The barrel goes down 0.9 in front of the actor and only a barrel on the plate (radius 0.8) holds the door open; standing on the plate yourself does nothing, and lifting the barrel shuts the door again. Walking straight at the plate, dropping early at the field edge, and walking the path without the barrel all fail to clear. The hazard is a tile floor, not grates or moving platforms, and tile checks use the actor's centre only. It uses the new optional `interact` input bit, edge-triggered in the core.
- **Combat.** Yes: the plate can be weighted before foes spawn, and carrying costs a hand, a fair trade-off.
- **Cost.** Low: carry state and a plate that counts weight.
- **Reference.** The Legend of Zelda: Breath of the Wild (2017), Kah Yah Shrine. Source: https://zeldacentral.com/games/breath-of-the-wild/shrines/kah-yah-shrine/

### twin-lever-lift — Twin Lever Lift

**Planned.**

- **What the player does.** Two levers sit at the ends of two corridors off a central atrium; the lift only moves once both are thrown. The player commits to one corridor, fights or platforms through it, throws the lever, crosses the atrium and does the second.
- **Ability.** None needed.
- **Fits.** Large rooms: `ossuary-garden`, `cinder-foundry`, `sunken-undercroft` (all grand), `forge`.
- **Adds.** About 12 s.
- **Pilot.** Walk corridor A, press lever A, walk back through the atrium, walk corridor B, press lever B, ride the lift.
- **Combat.** Yes: each corridor is a separate arena, so foes can guard the levers without making the atrium unreadable.
- **Cost.** Low: two switches gating one lift.
- **Reference.** Hollow Knight (2017), White Palace atrium. Source: https://hollowknight.wiki/w/White_Palace

### cursed-chest-bargain — Cursed Chest Bargain

**Planned.**

- **What the player does.** A visibly cursed chest grants a scroll or gear when opened, but any damage kills the player until a fixed quota of enemies is dead. The player chooses whether to open it before the wave, then plays the rest of the room cleanly.
- **Ability.** None needed.
- **Fits.** Any standard combat room; naturally pairs with `sanctuary`-adjacent rooms such as `courtyard` and `cloister`.
- **Adds.** About 5 s. A small HUD counter, dark palette.
- **Pilot.** Walk to the chest, interact, kill the authored quota of foes without taking a hit.
- **Combat.** Yes: a self-imposed modifier on the existing fight, so tension without new geometry.
- **Cost.** Low: a chest flag, a one-hit-down state and a kill counter.
- **Reference.** Dead Cells (2018), curse. Source: https://deadcells.wiki.gg/wiki/Curse

## In the game

Card #151 (PLAN-B) executed the approved level plan: **9 placements in 8 rooms**, replacing the 13 placeholder placements of #148 (courtyard, cloister, crypt, bell-cache and ossuary-memorial had them; `cloister` and `ossuary-memorial` now have none). No band target or `AREAS` entry changed. One planned placement is held back, see "Held back" below.

**Where they are.** One data file, [`src/content/roommechanics.ts`](../../src/content/roommechanics.ts), lists a `RoomPlan` per room: `{ area, placements: [{ element, x, z, rot? }] }`. Adding, moving or removing an element is a one-line data edit. `x`/`z` are room-local metres, `rot` is snapped to quarter turns. The same file holds each element's footprint (`placementReserve`, `placementCore`).

| Room | Elements (x, z) |
|---|---|
| `courtyard` | `spike-pit-lure` (0, 4.6): the teaching instance, on the spawn-to-centre line |
| `forge` | `primed-egg-blast` (0, -2.6): on the 8.8 m bridge between the lava trenches |
| `crypt` | `crossbow-sentry-line` (7.2, 1.4) rot pi: three lanes across the room's only traffic line |
| `cinder-foundry` | `primed-egg-blast` (4.2, -6.6): south bowl |
| `cinder-cache` | `parry-volley-riposte` (0, -3.0) rot 0 and `spike-pit-lure` (0, -5.6): the one combination room |
| `sunken-cache` | `spike-pit-lure` (0, 2.2): inside the new bulkhead throat |
| `ossuary-garden` | `crossbow-sentry-line` (6.0, -1.2) rot pi: lanes run west across the hall's column |
| `bell-cache` | `spike-pit-lure` (0, -3.2): inside the new spur throat |

**Rebuilt with the plan (card #151).**

- **Scatter fix.** `installRoomMechanics` ran after the seeded prop scatter, so a scattered solid could land on a placement. `buildRoom` now reserves every planned placement's footprint (plus 0.5 m, because a prop's solid is its circle's bounding square) before the scatter, with `?mech=0` too, so both modes scatter the same props. The shared RNG is not touched; rooms with no placement scatter exactly as before.
- **`sunken-cache` bulkhead.** Two 1.2 m spurs at z = 2.2 from x +-1.2 to the side walls (the pillar pair at +-5.4 are the anchors), one 2.4 m throat at x = 0 holding the pit plate. Keyed on `area.id`: the crypt branch builds six rooms.
- **`bell-cache` spurs.** Two 1.2 m spurs at z = -3.2 from x +-1.2 to the inner pool edge (x +-5.1), 2.4 m throat at x = 0 holding the pit plate. Keyed on `area.id`: the courtyard branch builds three rooms. The room's mite pack spawns on the plate, so the pit fires on entry; that is the pit doing what it does to foes, but it is a visible change for #93's numbers.
- **`ossuary-cache` squad nudge: written, measured, REVERTED.** The hexer and the chanter were moved off the x = 0 exit column, then the room was measured: on seed FL-2 it stopped clearing (fight 6.02 s -> no clear, three guards left alive at their spawn points), identically on repeat runs. So the nudge was removed in the same card and the room's cells are back to 6.98 / 6.02 / 8.53 s. No element goes in `ossuary-cache` until the squad is moved properly and re-measured; the prerequisite is item 4 of the rebuild list in `LEVEL-PLAN.md`.
- **Placement audit** (`tests/pk-148-room-mechanics.test.mjs`): every placement's core boxes clear the spawn point, every exit pad, `room.solids`, `room.lavaZones` and the centre, and no scattered prop solid sits on a footprint across ten seeds, with and without `?mech=0`.

**Dropped by owner decision (Kyle, 2026-12-06, Q3 c): `saltglass-cache` (`grapple-ring-chain` at (-1, -1) over a new lava band).** The room ships with no element. Do not re-add a band here: a band the player can walk around is decoration, and the plan's rule is that a room which cannot reach its band is named rather than padded. The reason it could not be built honestly: a static `addLavaChannel` band (about x -6..4, z -4..2) cannot coexist with the adapter: the game burns whoever stands in `room.lavaZones` (only a dodge is spared), so a static band burns the knight while he hangs on a ring, which the element is built to make safe; its two bank anchors (world x -4.9 and 2.9) would also sit in the lava; and the placement origin is inside the band, so it cannot pass the audit. Separately, the room is 19.6 m deep and the band only 6 m, so walking round it stays possible and the Hook would not be the only route. The adapter already owns a band (6 x 4.4 m around the origin) that is safe while hanging. Kyle chose to drop the placement rather than reshape the band, so the room ships plain and `ROOM_MECHANICS` has no row for it.

**All eight built elements are live in rooms.** The last five wait on the knight's verbs, which the room tick cannot read from a position, so `src/rooms/mechanics/verbs.ts` derives one `VerbFrame` per tick and nothing is duplicated: `dashing` from `Player.state === 'dodge'`, `attacking` from `state === 'attack'`, `throwing` from the javelin cue/cooldown, `hookCast` from the Hook key's press edge, `hooking` from `Player.hookT`, `parrying`/`riposting` from a swing facing the source or `Player.riposteT` (the one new `Player` field, set in `src/systems/verbs-cast.ts`), `interact`/`climbing` from the game's own confirm key, and `carrying` from the barrel's own latch. `game.ts` still holds one line for this: `updateRoomProps(room, elapsed, player, { projectiles, input, verbs })`, and the file is exactly 3621 lines.

- **Live now (all eight):** `spike-pit-lure`, `spike-gate-dash-window`, `crossbow-sentry-line` (position and time only); `primed-egg-blast` (a real javelin that reaches the egg primes it); `saw-corridor-climb` (Rook Climb over rubble cliffs, walk cannot cross them); `grapple-ring-chain` (the Hook zips to a timed anchor); `parry-volley-riposte` (swing or riposte deflects the volley, then a swing inside the stagger disarms the turret); `barrel-on-plate` (confirm lifts the barrel, hazard tiles burn it, the plate opens a door).
- **Sprites (assetrizz `pixel_32`, through the room's `Bank`):** lamppost for the sentry posts and the grapple anchors, crystal for the egg, rock for the climb cliffs, barrel for the carry prop, chest (closed/open) beside the vault. Floor traps, shutters, lanes and the plate stay geometry: no shipped sprite is a floor trap or a light bar.
- **Carry is a placeholder:** the knight is not slowed while carrying and his dash still crosses the hazard tiles, because the player step is the game's, not the room's.

**How it runs.** `buildRoom` calls `installRoomMechanics` ([`src/rooms/mechanics/install.ts`](../../src/rooms/mechanics/install.ts)); the existing `updateRoomProps(room, elapsed, player)` calls `updateRoomMechanics`, so the game loop gained nothing. Each element steps its pure core rule on the fixed 1/60 s frame. There is no second damage system: a dangerous element pushes its live hazard box into `room.lavaZones` for the frames it is dangerous, and `game.ts` already burns the knight and foes standing in those (the knight is spared while dodging, which is the gate's dash window). Boxes are taken out again at the start of the next tick.

- **Live adapters in rooms:** `spike-pit-lure` (the plate arms under the knight or any foe, fires after 1.2 s, spikes stay up 0.25 s, re-arms after 3 s), `spike-gate-dash-window` (spike bed live while shut, 2.6 s of every 3 s), `crossbow-sentry-line` (three lanes on the core's metronome; a bolt stops at the body nearest the wall). The other five live ones are listed above.
- **Gallery only (4):** `bash-launch-off-projectile`, `riposte-deathblow-duel`, `grapple-pull-block-bridge`, `rubble-pillar-drop`. Each has a pure core, a gallery view, an autopilot and tests, but no `install.ts` live adapter and no `roommechanics.ts` placement; they use geometry only, not sprites. `install.ts` throws on a plan id with no live adapter, and a test keeps the plan to live ids.
- **Sprites (assetrizz `pixel_32`, through the room's `Bank` and `createBillboard`):** lamppost for the sentry posts and the grapple anchors (added to `room.props` so the game's facing loop handles them), crystal for the egg, rock for the climb cliffs, barrel for the carry prop, chest (closed/open) beside the vault. The gate lamp was meant to be the `crystal` prop but stayed geometry: a crystal billboard in the courtyard (every run boots through it) shifted the pinned belfry cell in `tests/pk-p56-remeasure.test.mjs` from 50.77 s to 54.23 s and I did not find why. Floor traps, shutters, lanes and the plate stay geometry: no shipped sprite is a floor trap, a slab or a light bar.
- **Kill switch:** add `?mech=0` to the URL. `installRoomMechanics` reads it once per room build and builds nothing, so the old rooms run for #93's measurements and the e2e harness. Default is on. **Not byte-identical in two rooms:** the `sunken-cache` bulkhead and the `bell-cache` spurs are room geometry keyed on `area.id` in `src/rooms.ts`, built in both modes, so with `?mech=0` those two rooms still carry 2 extra wall solids each (the pit plate, the pit itself and every other element are absent). The other 24 rooms build exactly as before.
- **Never in an arena or boss room:** `buildRoom` skips `boss` rooms and a test checks every planned area is neither a boss room nor an arena.
- **Placeholders to flag:** positions are guesses that clear the spawn point and the exit corridors; the spawn-safe check is the test, not a human eye. The gate is a spike toll with two short wall stubs, not a corridor, so a knight can walk around it. The climb and the vault use solids, so their cliff and wall boxes also stop foes. The sentry uses the core's lane timing with a 7 m lane and a 0.4 s laser tell; foe damage is the game's own lava damage, not the core's `SPIKE_FOE_DAMAGE`.

**Measured (press pilot, 3 seeds FL-1..3, DEFAULT_WEIGHT, fight seconds; the same cell runner `npm run measure:fights` uses).** Before is the committed standard table; after is the same cells with the four plans on, taken after the random-stream isolation described in the code (an earlier pass without it moved the numbers). This table covers only the four rooms measured then (courtyard, cloister, crypt, bell-cache); `bell-cache` is in it, but the `ossuary-memorial` placement exists and is **not** in this table (the phase E note below mentions it), and the later placements were not re-measured here. No numbers are invented for them.

| Room | Band | Before mean (range) | After seeds FL-1 / FL-2 / FL-3 | After mean |
|---|---|---|---|---|
| courtyard | 12-25 | 2.9 (2.78-3.02) | 2.78 / 2.83 / 3.02 | 2.88 |
| cloister | 12-25 | 5.8 (5.17-6.77) | 6.77 / 5.17 / 5.37 | 5.77 |
| crypt | 12-25 | 8.4 (7.9-8.67) | 8.67 / 7.13 / 7.9 | 7.90 |
| bell-cache | 12-25 | 4.4 (4.23-4.68) | 4.23 / 4.4 / 4.68 | 4.44 |

All four rooms are still **too short** (none overshoots 25 s) and nothing was retuned. Courtyard, cloister and bell-cache reproduce the committed cells exactly: the press pilot fights where the foes are, the elements sit off to the side, and the fight clock starts at the first exchange of damage, so an element the knight never has to engage adds nothing. Crypt moved on one seed (7.13 s on FL-2; the sentry is the only live element that can reach the fight, cause not traced). This is the "which clock" open question above, now with data. `measure:fights` itself was started and stopped after its first phase because it rewrites the committed table and `results.jsonl` and its survivor phase runs for hours; those files are untouched.

**Re-measured after all eight elements went live (phase E).** courtyard 2.9 s, cloister 5.8 s, crypt 7.9 s (one seed 8.62 -> 7.13), bell-cache 4.4 s, ossuary-memorial unchanged (still no clear). Ten cells of the 156 moved; nine of them are in rooms with **no** placement (sanctum survivor 8.45 committed vs 81.33 measured, vault 5.55 -> 7.27), which reproduces identically on the pre-change tree (`git stash`, same cell, 81.33 both runs) — so the committed table is stale against main, not moved by this card. The regenerated table was reverted rather than committed here so this card does not re-baseline somebody else's numbers; #93/#89 own that.

## Not decided here

- Which elements ship and in which rooms. Kyle picks. The four rooms above are a first placement, not a decision.
- Whether the fight-length clock should count time outside the damage window (see the open question above).
- Reward and failure rules for the real game (what a crush, a spike hit or a failed climb costs a run). The PoCs treat a hit as a count, with a reset or a failed state, and every number is a placeholder.
- No band target, `AREAS` entry or `SPEC.md` line was changed.
