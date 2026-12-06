# Game Spec — Untitled Browser Game

Created 2026-11-29 · Moved into the repo from the shared Claude Doc on 2026-11-29. **This file is now the source of truth**; the old doc is frozen.

## How to use this doc

This is a living spec. Both of you (and your agents) edit it directly, pass it back and forth, and keep it short.

- **Edit it in the repo.** Commit spec changes on their own (e.g. `spec: decide camera angle`) so they're easy to find in history. Small edits can go straight to `main`; anything you want the other person to weigh in on goes in a pull request.
- **Fill blanks, don't pad.** A ___ or TBD is an invitation; replace it with one clear line.
- **Tag proposals with your initials,** e.g. [AB] proposal: dash on spacebar. Strip the tag once you both agree.
- **Agents add, they don't overwrite.** If an agent disagrees with something, it adds a counter-proposal under it or an item in Open questions.
- **Mark decisions.** Write **Decided:** in front of anything locked in so nobody re-litigates it.
- **Log every pass** in the Changelog at the bottom, one line per pass.
- **Big topics get their own file** in `docs/` (combat design, level list, art bible) once a section outgrows a screen. Link it from here.

## The pitch

**Decided:** a top-down, 2.5D **linear action-adventure hack-and-slash** that runs in the browser. **45–60 minutes** to first completion, **built for replay**. **Single-player** for v1; co-op is a post-v1 roadmap option, not a design constraint. Roguelite runs are **not** the target shape.

*Owners' decision, 2026-12-02 (SLOPTIMUS PRIME + frosty). The parts not listed here are still open.*

| Field | Answer |
|---|---|
| Working title | TBD |
| One-liner (one sentence, under 20 words) | ___ |
| Genre | Top-down action-adventure, 2.5D (3D world, angled overhead camera) |
| Player fantasy (what does it feel like to be you?) | ___ |
| Setting and tone | ___ |
| Art direction | ___ |
| Reference games (swap freely) | Tunic, Death's Door, Hades, Link's Awakening (2019) |
| Single-player or co-op? | ___ |
| Platform and input | Desktop browser, keyboard + mouse; gamepad? ___ |
| Target play length | ___ |

## Core loop and pillars

The draft loop is a starting point to argue with, not a decision.

**Draft core loop (rewrite freely):**

1. Explore an area
2. Fight what's in it
3. Find loot, keys or a new ability
4. Use it to open a path you couldn't before
5. Repeat, with a boss at the end of each region

**Design pillars:** three words or short phrases every feature gets checked against. If a feature doesn't serve a pillar, it goes to the parking lot.

1. ___
2. ___
3. ___

**Big shape questions** (answer these first, they drive everything else):

- **Progression:** **Decided:** hand-built linear world with ability gating. No seeded runs, no run resets as the core loop.
- **Combat feel:** **Decided:** melee-led hack-and-slash. **Decided:** weight and speed are settled by an **A/B prototype**, not by argument — two tuned variants of the same room against the same foe, played back to back, then the winning numbers are written down. Until that runs, every frame count is a placeholder. Mechanics pass (verbs, feel targets, damage model, encounters, loop, replay, progression): [docs/pixel-knight/MECHANICS.md](docs/pixel-knight/MECHANICS.md) (recommendations, owner decisions listed at its end).
- **What does the player do that isn't fighting** (puzzles, NPCs, crafting, secrets)? ___
- **Length:** **Decided:** 45–60 minutes to first completion, built for replay. **Decided:** replay is *build-driven* — a **gear-farming loop** plus a **large skill tree with respec**, so a second playthrough is a different character rather than a harder one. **Deferred:** NG+ and repeat cycles, until the core loop is settled.

## Roles and ownership

Proposal: split into a Code lead and a Content lead, so every area has one person who makes the final call. Swap, rename or rebalance before you start building.

- **Code lead** (name: ___): engine, camera, player feel, systems, tooling.
- **Content lead** (name: usr-frank, for now; can help with code when needed): what the player sees and plays through: levels, art, enemies, look and sound.

| Area | Covers | Owner |
|---|---|---|
| Engine and rendering | three.js scene, camera, lighting, performance | Code lead |
| Player controller and combat systems | Movement, attacks, hitboxes, damage, health | Code lead |
| Enemies and AI | Behaviours, spawning, tuning | Both |
| Levels and world | Layout, encounters, secrets, pacing | Content lead |
| Art and assets | Models, textures, animation, Blender to glTF pipeline | Content lead |
| UI and HUD | Menus, health bar, inventory, pause | TBD |
| Audio | Sound effects, music | TBD |
| Repo, build and deploy | Git workflow, builds, hosting | Code lead |
| Game design and playtesting | Pillars, balance, regular playtests | Both |

**Working agreements**

- The owner of an area has the final say in it; the other person proposes, comments or playtests.
- Anything that spans two areas goes to Open questions until you both agree.
- Hours each of you can put in per week: ___ / ___

## Tech stack

Starting picks: three.js + TypeScript + Vite. It's a light, well-documented stack that runs in any modern browser. Nothing below is locked in until it says **Decided**.

| Layer | Starting pick | Alternatives to consider |
|---|---|---|
| Rendering | three.js | Babylon.js (more built in), PlayCanvas |
| Language | TypeScript | Plain JavaScript |
| Dev server and build | Vite | Webpack, Parcel |
| Physics and collision | Simple custom collision to start | Rapier, cannon-es |
| 3D assets | Blender, exported as glTF / GLB | ___ |
| Input | Keyboard + mouse, browser Gamepad API | ___ |
| Audio | Web Audio API or Howler.js | ___ |
| Repo | GitHub | ___ |
| Hosting | GitHub Pages or itch.io | Netlify, Vercel |

**2.5D decisions to make early** (they shape the art and the code):

- **Camera:** fixed angle, or can the player rotate it? Perspective or orthographic? ___
- **Characters:** **Decided:** 2D sprites in a 3D world (billboards), on the `pixel_32` category from assetrizz as the base pack, with freedom to draw on other assetrizz categories where the look demands it. Missing assets are requested as **packets for image-generation agents** rather than drawn by hand.
- **World building:** hand-placed in Blender, tile or grid based, or a custom level editor? ___

## Scope and milestones

**First goal: a playable prototype.** One character moves around one greybox room under the 2.5D camera, attacks, fights one enemy type, can die, and restarts. Everything else waits until that feels good.

Phase contents and gate criteria are placeholders. Set dates together once you know your weekly hours.

| Phase | Contents | Gate to move on | Target date |
|---|---|---|---|
| 0. Prototype | One character, one greybox room, 2.5D camera, attack, one enemy type, death and restart | Moving and fighting feel good for 5 minutes; both leads agree | TBD |
| 1. Vertical slice | One region: a handful of rooms, 2–3 enemy types, one ability gate, one boss, final-quality art and sound for that region | Outside playtesters finish it and want more; art pipeline proven end to end | TBD |
| 2. Production (alpha) | All regions, enemies, abilities and bosses; full UI, save system | Game playable start to finish | TBD |
| 3. Polish and release | Balance, bug fixing, performance, audio and UI polish, store page | Shipped on itch.io / GitHub Pages | TBD |

**Out of scope for now** (add to it, it protects the prototype): co-op and online multiplayer (post-v1 roadmap only), any netcode, mobile touch controls, **NG+ and repeat cycles** (post-v1 roadmap only — deferred by the owners, 2026-12-02).

**The roguelite machinery** — seeds, oaths, 1-of-3 relic offers, the shard shop, shrine revives — has its own verdict table in [docs/pixel-knight/ROGUELITE-SURFACE.md](docs/pixel-knight/ROGUELITE-SURFACE.md): all seven systems **converted rather than removed**, with oaths and the shard shop merging into one build system. Decided 2026-12-02 by the owners.

## Open questions and parking lot

Tick a question once it's answered and the answer is written into its section.

**Open questions**

- [x] What does "built for replay" mean concretely? **Decided 2026-12-02:** gear farming plus a large respec-able skill tree — replay is a different *build*, not a harder run. NG+ and repeat cycles are deferred to post-v1, not out.
- [ ] The A/B combat-weight prototype: which two variants, what is held constant, and what measurement settles it (time-to-kill, survivability under the same encounter, or recorded feel verdicts)?
- [x] Playtest of the current build: **deferred** until the mechanics have something worth testing (owners, 2026-12-02).
- [ ] What is the moment-to-moment mechanics loop between fights — the hack-and-slash verb set beyond fight → loot → gate?
- [ ] Asset packets: which assetrizz categories, in what order, and what is the acceptance bar for a generated sprite (silhouette, frames, palette match)?

- [ ] What's the working title?
- [x] Single-player only, or co-op (local or online)? **Decided:** single-player for v1; co-op is an optional post-v1 roadmap item — do not build for it, but do not hard-block it.
- [x] Art style: low-poly, voxel, toon-shaded, or sprites in 3D? **Decided:** sprites in 3D, `pixel_32` (assetrizz) as the base, other categories allowed where appropriate.
- [x] How long is a play session, and how long is the whole game? **Decided:** 45–60 minutes to first completion, built for replay.
- [ ] What's the target date for a playable prototype?
- [ ] [Grok] Pilot E2 only: are run Oaths (Glass / Swarm / Greed), the Riposte meter, the Moonwell pact, and the challenge modifiers worth keeping if the HD-2D roguelite is adopted? Placeholder tuning, not locked.
- [ ] [Grok] Pilot E2 only: is the shoulder layout the one to keep (RT light, RB heavy, LB dodge, LT riposte, face buttons for the rest)? It is a placeholder so lights and heavies are not on the same thumb. Rebinding still works.
- [ ] [Claude] The Salt Road ([docs/pixel-knight/MAP-SERIES.md](docs/pixel-knight/MAP-SERIES.md)): a hand-laid map series, three chapters and 19 rooms (Varn Gatehouse, Saltmarsh Abbey, Cinder Works), proposed as the **default map for new adventures**, with the Sunlit Keep still selectable in Settings → Display → Map. Keep it as the default, keep both, or retire the Keep? The structure is argued from research (one key per chapter, small rooms early, rest before the exam, a shortcut loop, foes kept off the doorways). Room names, sizes, foe picks, intensities and the quest text are placeholders. Fight lengths are not measured yet. LEVEL-PLAN's room mechanics are not placed in it.
- [ ] [Claude] Optional first-person camera (off by default; Settings → Display, or T): keep it as an option, cut it, or promote it? If kept, its numbers are placeholders — eye height 1.35, 62° field of view, a slight fixed look-down, turn keys U/O, turn speed, mouse sensitivity, and eye-level shake at 35% of the diorama shake. It does not touch the top-down default.
- [ ] [Claude] Optional third-person camera (behind the knight; Settings → Display → Camera, or T cycles top-down → first → third): keep, cut or promote? Shares first person's controls (view-relative movement, forward aim, mouse look, U/O and right-stick turning). Placeholders: boom 4.6 (shortened against room walls down to 0.4, rising 0.35 per unit shortened so it looks over the shoulder), camera height 2.7, look point 2.2 ahead at height 1.1, 55° field of view, shake at 60% of the diorama shake. It does not touch the top-down default.
- [ ] [Grok] Pilot E2 only: should a run be the fixed 11-room region (Phase Step, Rook Climb, Grappling Hook, seen/visited map, shrine revives, health and stamina shards)? The seed still only rolls foes, relics, and the Moonwell, so a random gate cannot softlock. Two starting revives and the ×0.9 revive score are placeholders. Drop the region if the linear five-room chain is the one to playtest.
- [ ] [Claude] Should melee foes hunt the knight around cover after they lose sight of him? It is built (`src/core/foenav.ts`, a grid flow field) but **off by default**, as the playtest toggle Settings → Display → "Foes chase around cover (playtest)". On: skeletons, golems, bulwarks, mites, shades, chargers, beetles, lancers and the Chain Seneschal follow the knight for 5 s (placeholder) after losing sight. Off: they wander, as before. Turning it on changes the scripted fight-length pilots, so the measured tables would need regenerating. The always-on parts (a snagged foe detours around a corner, a stuck wanderer picks a new goal) are fixes, not a design call.
- [ ] [Claude] Off-screen threat markers (red ▲ at the screen edge for awake foes out of frame, bright while one winds up or charges): keep, restyle, or put behind a setting? Range 22 m and the 44 px inset are placeholders.
- [ ] [Claude] Tile variation strength (`TILE_VARIATION` in `src/core/texsampling.ts`: ±7% per texture repeat, ±9% slow pattern): the content lead's call. Set both to 0 for the old flat look.

**Parking lot** (wild ideas, not committed; nothing gets deleted from here, only promoted)

- ___

## Changelog

One row per pass, newest on top.

| Date | Who | What changed |
|---|---|---|
| 2026-12-05 | Claude, for mojomast | **The Salt Road** (PR): the first hand-laid map series. 19 rooms in three chapters on a 1.4 m tile grid, with a layout format, a validator for the map rules and a foe-chase check ([MAP-SERIES.md](docs/pixel-knight/MAP-SERIES.md), with sources). It is the default map for new adventures, and the Sunlit Keep stays selectable and unchanged. Open question added: keep it as the default, and its placeholders. No decision locked. |
| 2026-12-05 | Claude, for mojomast | **Game-polish pass** (PR, `feat/game-polish`): stuck foes fixed (snagged melee foes detour around corners, stuck wanderers repick a reachable goal); foe hunting around cover built but off by default; the soft target now needs sight and prefers the stick direction; off-screen threat markers; mipmapped, anisotropic floor and wall tiles; per-repeat and slow tile variation. Open questions added for hunting, threat markers and tile variation. Fight-length tables regenerated where the fixes moved them (SANCTUM-LEN; belfry FL-1 50.77 → 50.48 s). No scope line edited. |
| 2026-12-04 | Claude, for mojomast | Optional **third-person camera** added to the same PR (#117): the camera follows on a boom behind the knight, shortened against room walls, with first person's controls. The Display toggle becomes a Camera select (Top-down / First person / Third person) and the view key (T) cycles all three. Old `firstPerson: true` settings load as First person. Open question added for its placeholder numbers. |
| 2026-12-04 | Claude, for mojomast | Optional **first-person camera** (PR, off by default): a Display toggle and a rebindable view key (T) put the camera at the knight's eyes with view-relative movement, forward aim, mouse look (pointer lock), turn keys (U/O) and right-stick turning. Top-down stays the default and is unchanged. Open question added for whether to keep it and for its placeholder numbers. |
| 2026-12-02 | frank-bot, for SLOPTIMUS PRIME and frosty | **M3 decided** (owners, in Discord): all seven roguelite systems converted rather than removed — seeds lose their player-facing surface but keep determinism for tests; oaths and the shard shop merge into one build system (archetypes + skill tree + respec + gear); relic offers become authored placements plus shops; shrines become checkpoints and the ×0.9 revive score goes; `ngPlus` stays dormant; daily/challenge runs park to post-v1. Record: [docs/pixel-knight/ROGUELITE-SURFACE.md](docs/pixel-knight/ROGUELITE-SURFACE.md). |
| 2026-12-02 | frank-bot, for SLOPTIMUS PRIME | **NG+ and repeat cycles deferred** (owner, in Discord: "lets defer ng+/repeat cycles"). Added to the out-of-scope list as post-v1 only; "built for replay" now excludes NG+/repeat cycles, so replay still has to be defined by something else (score attack, timer, difficulty, routes) — that stays open. |
| 2026-12-02 | frank-bot, for SLOPTIMUS PRIME and frosty | **D1 decided** (owners, in Discord): linear action-adventure hack-and-slash, not a roguelite; 45–60 min to first completion, built for replay; single-player for v1 with co-op as a post-v1 roadmap item; sprites-in-3D on `pixel_32` from assetrizz, other categories allowed, missing assets as packets for image-generation agents. Open questions added: what replay means, the between-fights mechanics loop, and the asset-packet acceptance bar. |
| 2026-12-01 | Grok, for Kyle | Pixel Knight Neon contributor docs under docs/pixel-knight/ (codemap, how-to, glossary, ADRs). Documentation only. No spec decisions locked. |
| 2026-12-01 | Grok, for Kyle | Pixel Knight Neon content pass: Gale Aerie, Windrelight Loft, and Saltglass Cache (Hook gate), six foes including the two-phase Gale Harrier, and Gale Dash plus Heart Locket in the meta save. Proposal only. No spec decisions locked. |
| 2026-12-01 | Grok, for Kyle | Pixel Knight Neon pilot: a six-step main quest (src/quest.ts) checked against the region gates, an on-screen tracker, a door waypoint and a quest room glow on the map. Furthest step is kept in the meta save. Proposal only. |
| 2026-12-01 | Kimi bees, for Kyle | Pixel Knight Neon pilot: 23-room region, four new foes, room sizes and a prop kit, synthesized adaptive music and layered effects. Proposal only; see docs/pilots/pixel-knight-neon.md. |
| 2026-12-01 | Grok, for Kyle | Pilot E2 combat pass on `pilot/pixel-knight-neon`: light and heavy (hold to charge), string finishers, a poise break, launches, and a shoulder-first gamepad layout. Research appended to docs/pilots/RESEARCH-grok-pass.md. No spec decisions locked. |
| 2026-12-01 | Grok, for Kyle | Pilot E2 region pass on `pilot/pixel-knight-neon`: fixed 11-room ability map, shrine checkpoints, shards, Bulwark / Lancer / Chanter / Chain Seneschal, standard-gamepad menus with rebinding, dead zone, and rumble. Research appended to docs/pilots/RESEARCH-grok-pass.md. No spec decisions locked. |
| 2026-12-01 | Grok, for Kyle | Pilot E2 follow-up on `pilot/pixel-knight-neon`: research note, Crypt Shade and Lantern Moth, Moonwell pact, Ash Warden for the Glass Vow, Swarm waves, Riposte meter, challenge modifiers, pause/settings/touch HUD. No spec decisions locked. |
| 2026-11-30 | Gemini Neon, for Kyle | Pilot E2 proposal: Pixel Knight HD-2D roguelite pass (docs/pilots/pixel-knight-neon.md) on branch `pilot/pixel-knight-neon` (normal-mapped lit billboards, TSL water/lava/god-rays, DoF/Bloom/3D LUT/GTAO, GPU compute particles w/ WebGL2 fallback, seeded 5-room runs, 12 synergy relics, 2 weapon stances, persistent meta-progression); no spec decisions locked. |
| 2026-11-30 | Cursor, for Kyle | Pilot E proposal: Pixel Knight 2.5D (docs/pilots/pixel-knight.md). Sprites-in-3D slice on branch `pilot/pixel-knight`; no spec decisions locked. |
| 2026-11-29 | Claude, for usr-frank | Added AGENTS.md (agent instructions, current status, next steps for the prototype); CLAUDE.md now imports it. No spec content changed |
| 2026-11-29 | Claude, for usr-frank | usr-frank takes Content lead for now and can help with code; Code lead still open |
| 2026-11-29 | Claude, for usr-frank | Moved the spec from the Claude Doc into the repo as SPEC.md, now the source of truth; "own tab" rule became "own file in docs/"; added an edit-in-the-repo rule |
| 2026-11-29 | Claude, for usr-frank | Added a draft phase table to Scope and milestones (Prototype, Vertical slice, Production, Polish and release); contents and gates are placeholders, dates TBD |
| 2026-11-29 | Claude, for usr-frank | Set up the GitHub repo (usr-frank/Untitled-Browser-Game): three.js + TypeScript + Vite starter with a greybox room, placeholder player and angled camera; GitHub Pages deploy workflow; README and CLAUDE.md pointing to this spec. Stack stays a starting pick, not Decided. |
| 2026-11-29 | Claude, for usr-frank | Created the skeleton: genre set to top-down 2.5D action-adventure, roles and stack proposed |
| 2026-12-01 | Kimi bees, for Kyle | Pixel Knight Neon wave 2: dialogue with portraits, area cards, barks, lore journal and bestiary, pacing curve, difficulty modes, ending, credits, results, achievements and NG+. Proposal only; see docs/pilots/pixel-knight-neon.md. |
| 2026-12-01 | Kimi bees, for Kyle | Pixel Knight Neon wave 3: a merchant shop, six side quests, sealed arena fights with relic rewards, and a separate extra save. Proposal only; see docs/pilots/pixel-knight-neon.md section 11. |
| 2026-12-01 | Kimi bees, for Kyle | Pixel Knight Neon wave 4: a pause menu and full settings (volumes, rebinding, colour-blind palettes, text size), a minimap with fog-of-war and markers, shrine fast travel, damage numbers, device glyphs, autosave, hold-to-skip, and a journal row fix. Proposal only; see docs/pilots/pixel-knight-neon.md section 12. |
| 2026-12-01 | Kimi bees, for Kyle | Pixel Knight Neon wave 5: a test-only `?e2e=1` hook and a headless playthrough script that drives the quest chain, the Gale wing, the ending, credits and results. Proposal only; see docs/pilots/pixel-knight-neon.md section 13. |
