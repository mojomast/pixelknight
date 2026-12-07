# Pixel Knight Neon architecture

Codemap for the pilot. It answers two questions: where a behavior lives, and what the file you have open is for. Behavior details stay in the source. Task steps are in [HOWTO.md](./HOWTO.md). Words are in [GLOSSARY.md](./GLOSSARY.md). The layer rules, the migration slices and the porting guide are in [MODULARITY.md](./MODULARITY.md).

Stack: TypeScript strict, Vite, three.js 0.187.0 (`three/webgpu`, `three/tsl`). Entry is `src/main.ts`. The build uses a relative base (`base: './'` in `vite.config.ts`), so it runs from any subpath; GitHub Pages deploys `main` (`.github/workflows/deploy.yml`) at `/pixelknight/`.

## Layers

Every file under `src/` belongs to one layer. A folder owns the layer for new code (`src/core/`, `src/content/`, `src/ports/`, `src/adapters/`); older root modules get their layer from the `LEGACY_LAYER` table in `scripts/check-boundaries.mjs`. `npm run check:boundaries` fails on a cross-layer import and on a file that is in neither place. The same table in [MODULARITY.md](./MODULARITY.md) explains the reasoning.

| Layer | Folder | What it holds | May import |
| --- | --- | --- | --- |
| `content` | `src/content/` | Plain data tables: areas, quests, foes, relics, stock, side quests, set pieces, story, lore, tune, difficulties. JSON-serialisable, no functions. | `content`, plus `import type` from `core` |
| `core` | `src/core/` and the pure root modules | Rules and state: combat maths, ability gates, quest and side-quest state, economy, map fog, settings, save serialisation, RNG, projectile flight. | `core`, `content`, plus `import type` from `ports` |
| `ports` | `src/ports/` | Interfaces the core needs from the platform: `KeyValueStore`, `AudioCues`, `InputSource`. Types, plus tiny in-memory doubles. | `ports`, `core`, `content` |
| `render` | the three.js adapters under `src/adapters/` and the three.js root modules | three.js scene, sprites, materials, particles, post-processing. | `render`, `ports`, `core`, `content` |
| `platform` | `src/adapters/` (other) and `input.ts`, `pad.ts`, `audio.ts` | Keyboard, gamepad, touch, Web Audio, `localStorage`. | `platform`, `ports`, `core`, `content` |
| `ui` | `src/adapters/dom/` and the DOM root modules | HUD, dialogue, journal, menus, minimap, shop and end screens. | `ui`, `ports`, `core`, `content` |
| `mixed` | `rooms.ts` | Entities whose simulation is still fused with their three.js view. No new files may join this layer. | `mixed`, `render`, `ports`, `core`, `content` |
| `app` | `game.ts`, `main.ts` | The composition root: builds the adapters, wires them to the core and runs the frame loop. | anything |

`core`, `content` and `ports` are pure: no `three`, no browser globals, no `Math.random` outside `rng.ts`, and no TS-only runtime syntax so the `node --experimental-strip-types` tests can load them.

## Entry points

`index.html` is the HUD shell (the `#hud` tree and its CSS). `src/main.ts` calls `bindHud` (`src/hud.ts`) and then `createGame` (`src/game.ts`). `createGame` returns the `Game` object `main.ts` closes over: `startRun`, grade and quality setters, meta purchases, pause, and the touch stick.

`createGame` is one function. `enterArea`, `buildTitleRoom`, `sim`, `frame`, `startRun`, `finishRun`, `applyShopEffect`, `updateArena`, and `castGrapple` are closures inside it. Search for the name. They are not exported.

## Game loop

`renderer.setAnimationLoop(frame)` drives the page.

1. `frame` clamps the raw delta, runs `tickAudio` and `dialogue.update`, and shortens `real` time while `slowmoT` is set. Reduced motion clears slow-mo and hitstop.
2. If the settings menu, an end screen, the journal, the shop, the map, or the title is up, `frame` routes `input.edges()` into that UI and calls `post.pipeline.render()`. It does not call `sim`.
3. Otherwise it buffers attack, heavy, dodge, spin, and javelin on `Buttons` (`TUNE.buffer` is 0.15s) and calls `castRiposte` or `castGrapple` on those edges.
4. While `hitstop` is above zero, `sim` does not run. Otherwise `frame` accumulates time and calls `sim(TUNE.step, aim)` up to five times. `TUNE.step` is `1/60` (`src/content/tune.ts`, re-exported by `src/tune.ts`).
5. `sync` poses the billboards and the camera. `post.pipeline.render()` presents. `input.endFrame()` clears one-shot edges.

`sim` steps lava timers and push blocks, calls `updatePlayer`, applies Phase Step and Gale Dash overlap damage, resolves crates, talks to nearby NPCs, picks up lore, then `updateEnemy` and `ProjectileManager`. `damageEnemy` and `applyPlayerHurt` are the strike and hurt closures. Door overlaps call `enterArea(link.to, opposite(link.dir))` when `linkPassable` says the gate is open.

## Run state

`startRun` (with no argument it picks a fresh internal seed; a fixed seed is for tests) closes menus, resets score, combo, verbs, visited, cleared, and shortcuts, keeps trinket ids in the wallet, may play `showIntro`, and calls `enterArea('courtyard', null)`. The title screen before that is a non-playing `buildTitleRoom` of the courtyard.

`enterArea` looks up `areaById`, calls `audio.setArea`, draws `advanceLegacyRoomRolls` to keep the seed stream stable, and calls `buildRoom`, then pushes grant, shrine, secret, and `GEAR_PLACEMENTS` extras. `addStoryToRoom` places NPC markers and `LORE` pages. `rulesFor` copies the oath, the modifiers, and `foeBudget` onto `RoomRules`.

`tickQuest` uses `questIndex`. A cleared miniboss or the sanctum boss flows through `finishRun`. A win banks leftover run shards with `recordRunResult`, zeros the wallet, and `presentEnding` runs `showEnding`, `showCredits`, and `showStats`. The `ngplus` choice increments `save.cycle` and calls `startRun` again. Death uses `tryRevive` back to `checkpoint` until the revives are gone.

`auditReachability()` runs once at boot. A non-empty list is shown on the title as `Map audit: ...`.

## Save keys

Parsers return a default on missing or broken JSON. The hyphen keys and the underscore keys are both live. See [adr/0002-separate-save-keys.md](./adr/0002-separate-save-keys.md).

Every read and write goes through the storage port `KeyValueStore` (`src/ports/storage.ts`). On the web the adapter is `localStore` (`src/adapters/storage-local.ts`); tests use `createMemoryStore`. Apart from that, the key strings and parsers below are unchanged.

| Key | Constant | Module | Holds |
|---|---|---|---|
| `pixel_knight_neon_meta_v1` | `META_KEY` | `src/meta.ts` | Purse, upgrade ranks, health and stamina shards, gear, best score |
| `pixel_knight_neon_opts_v1` | `OPTS_KEY` | `src/meta.ts` | `AccessibilityOpts` (assist, shake, rumble, dead zone, mute) |
| `pixel_knight_neon_binds_v2` | `BIND_KEY` | `src/pad.ts` | Gamepad `Binds` for `armRebind` |
| `pixel_knight_neon_setup_v1` | `SETUP_KEY` | `src/runmods.ts` | Oath and modifiers |
| `pixel_knight_neon_coach_v1` | `KEY` | `src/coach.ts` | Hint step |
| `pixel-knight-neon-codex-v1` | `SAVE_KEY` | `src/storyflow.ts` | Lore, kills, areas, achievements, difficulty, cycle |
| `pixel-knight-neon-extra-v1` | `EXTRA_KEY` | `src/extrasave.ts` | Wallet, side quests, cleared arenas, items |
| `pixel-knight-neon-run-v1` | `RUN_KEY` | `src/runsave.ts` | The adventure in progress (save and continue) |
| `pixel-knight-neon-settings-v1` | `SETTINGS_KEY` | `src/game.ts` | `Settings` (volumes, keyboard binds, palette, text size) |
| `pixel-knight-neon-map-fog-v1` | `FOG_KEY` | `src/game.ts` | `FogGrid.serialize()` |
| `pixel-knight-neon-map-markers-v1` | `MARKER_KEY` | `src/game.ts` | `MarkerSet.parse` |

### Save and continue (card #36)

`RUN_KEY` holds one JSON record, `RunSave` (`v: 1`): seed, oath and modifiers; the hall the knight is in (`area`, `entry`, `x`, `z`); `hp` and `maxHp`; `visited`, `cleared`, `verbs`, `shortcuts`, `checkpoint`, `revives`, `bosses`; `score`, `shards`, `kills`, `elapsed`, `maxCombo`, `noHitRooms`, `damageTaken`, `perfectDodges`, `ripostes`; the carried `relics`, `boon` and `curse`; and the `shop` bonuses bought this adventure.

- **Written** by `writeRun` in `createGame`: on every autosave tick (travel, quest, shop and arena milestones force one), at most every 15 s of play, on "Quit to title" (`abandon`), and on `pagehide` or when the page is hidden. Each write also saves meta, codex and the extra store, so the wallet matches.
- **Read** by `continueRun` (the title's Continue button, or the pad Start button when a save exists). It starts an adventure with the saved state and enters the saved hall. A hall that is already clear puts the knight back where they stood; a hall with foes in it starts fresh at its entrance.
- **Dropped** when the adventure ends (`finishRun`) and when a new adventure begins (`startRun`). On the title, **Begin adventure** with a saved adventure first asks (`#begin-confirm`: "Keep it" or "Erase it and begin"); the save is only dropped after the second answer. The pad Start button continues the save and never overwrites it.
- **Fallback.** `parseRun` never throws: a wrong version, corrupt JSON, an unknown hall or missing numbers give `null` and the title offers no Continue. Smaller problems (an unknown relic or verb, out-of-range hp) are repaired field by field.
- **Totals of an unfinished hall (#38).** Foes are rebuilt in full on Continue, so while the knight's current hall is not yet clear the save writes the score, shards and kills as they stood on walking into it (`hallEntry` in `createGame`); otherwise beating the same foes again would pay them twice. A clear hall keeps everything it paid.
- **A cleared hall stays empty (#40).** `enterArea` still builds the room through `buildRoom` (so the seeded rng is consumed exactly as before), then removes every foe when the hall is in the `cleared` set. Walking out and back in therefore pays nothing and cannot be farmed; the first clear of a hall is unchanged. The alternative the card allowed (rebuild the foes but pay nothing for them) was not chosen: an empty hall is clearer to the player and cheaper to test.
- **Not kept:** the exact layout rolls of a hall (halls are rebuilt from the seed and the number of halls visited), foes' positions and health in a hall that is not clear, and the run statistics used for achievements.

`createGame` writes the codex with `saveCodex` → `serialize`, and the extra save with `saveExtra` → `serializeExtra`. `AutoSave.mark` (`src/qol.ts`) is what the save badge listens to. The `Binds` and `Action` types come from `src/core/actions.ts`; the parsers and keys did not move.

## Rendering pipeline

`createGame` builds `WebGPURenderer` (`antialias: false`, `forceWebGL` when `?gl=1`). After `init()`, `backend.isWebGPUBackend` chooses the label `WebGPU` or `WebGL2`. Shadow map type is `PCFShadowMap`. Tone mapping is `ACESFilmicToneMapping`.

The scene has a hemisphere light, a shadow-casting directional "sun", a hero fill light, and fog retinted in `enterArea` from the room and the area's `fogNear` / `fogFar` / `fill`.

Sprites are `SpriteRig` meshes from `createBillboard` (`src/billboard.ts`) using textures from `loadBank` (`src/assets.ts`). Normal maps are derived in that loader, not shipped. `spawnFoe` picks `bank.beetle`, `bank.skeleton`, `bank.wisp`, or `bank.golem`.

Asset URLs are built by `pxPath` (`src/core/assetpath.ts`). The renderer loader `src/assets.ts` and the DOM helper `pxUrl` (`src/adapters/dom/pxurl.ts`) each pass their base into it, so a subpath build stays correct. See [adr/0005-subpath-safe-assets.md](./adr/0005-subpath-safe-assets.md).

Floors, water, lava, and god rays come from `buildRoom` (`src/rooms.ts`) and `src/materials.ts` (`tiledStandard`, `createWaterMaterial`, `createLavaMaterial`, `createGodRayShaft`). Props are `buildPropLayer` (`src/propkit.ts`) placed by `scatter` (`src/scatter.ts`). Room extent is `roomExtent` (`src/roomsize.ts`).

`ParticleSystem` (`src/particles.ts`) runs `renderer.compute()` on WebGPU and an instanced fallback on WebGL2. `createPost` (`src/post.ts`) builds a `RenderPipeline`: bloom, a tilt-shift depth of field, `lut3D`, `pixelationPass`, and CRT nodes. Quality `ultra` adds half-resolution GTAO via `ao` from `GTAONode.js`. `frame` presents with `post.pipeline.render()`, not `renderer.render`.

### Frame budget (card #51)

The HD-2D chain is the scene pass, then tilt-shift DoF, bloom, the colour LUT and a vignette; `ultra` adds half-resolution GTAO and `low` keeps only the LUT and vignette. The DoF kernel is data in `src/core/dofkernel.ts` (focus band constants, tap offsets, an early-out for sub-pixel blur), and `createTiltShiftDof` in `src/post.ts` builds the shader from it. The measured cost of every pass at every quality tier, the DoF before and after, the screenshots at one focus depth and the rule a new effect has to fit inside are in [POST-BUDGET.md](POST-BUDGET.md). Re-measure with `npm run measure:post` (`scripts/perf/measure-post.mjs`). The box has no GPU, so those times are software-rasteriser ratios, not hardware numbers.

## Input

`Input` (`src/input.ts`) implements the `InputSource` port (`src/ports/input.ts`). It listens to keyboard, mouse, the HTML5 gamepad, and the touch stick (`setStick`, `touchAction`). `edges()` returns the `Buttons` snapshot declared by the port. `wish()` is the move vector. `radial` and `pulseRumble` live in `src/pad.ts`. Actions, default binds and glyph labels come from `src/core/actions.ts` and are re-exported by `src/pad.ts`.

Keyboard binds that the settings UI edits are `Settings.binds` (`src/settings.ts`), applied by `applySettingsLive` → `input.setBinds`. Gamepad binds edited through `armRebind` are `Binds` in `src/pad.ts`. `setBinds` accepts either shape. The two lists are not the same length. The how-to for a new binding names both.

`qol.ts` `glyphFor` / `detectScheme` and `pad.ts` `actionGlyph` choose the on-screen prompt. `Settings.glyphs` can force keyboard, Xbox, or PlayStation.

## Module map

Arrow in the diagram means "imports". A module with no incoming edge is only reached from `src/game.ts` or `src/main.ts`, or it is imported by a module drawn above it. The new content, core and port folders are imported across the graph and are not drawn as separate nodes.

```mermaid
flowchart TD
  subgraph entry
    m_main["main.ts"]
  end
  subgraph loop
    m_game["game.ts"]
    m_hud["hud.ts"]
    m_input["input.ts"]
    m_pad["pad.ts"]
  end
  subgraph world
    m_rooms["rooms.ts"]
    m_region["region.ts"]
    m_areadress["areadress.ts"]
    m_propkit["propkit.ts"]
    m_scatter["scatter.ts"]
    m_roomsize["roomsize.ts"]
    m_materials["materials.ts"]
  end
  subgraph actors
    m_player["player.ts"]
    m_enemy["enemy.ts"]
    m_projectiles["projectiles.ts"]
    m_collision["collision.ts"]
    m_bestiary["bestiary.ts"]
    m_foemodels["foemodels.ts"]
    m_vfx["vfx.ts"]
    m_billboard["billboard.ts"]
    m_tune["tune.ts"]
  end
  subgraph rules
    m_quest["quest.ts"]
    m_relics["relics.ts"]
    m_meta["meta.ts"]
    m_gear["gear.ts"]
    m_pacing["pacing.ts"]
    m_runmods["runmods.ts"]
    m_rng["rng.ts"]
    m_shop["shop.ts"]
    m_sidequests["sidequests.ts"]
    m_setpieces["setpieces.ts"]
    m_extrasave["extrasave.ts"]
    m_storyflow["storyflow.ts"]
    m_achievements["achievements.ts"]
    m_codex["codex.ts"]
    m_story["story.ts"]
    m_coach["coach.ts"]
  end
  subgraph render
    m_post["post.ts"]
    m_particles["particles.ts"]
    m_assets["assets.ts"]
  end
  subgraph audio
    m_audio["audio.ts"]
    m_sound_cues["sound/cues.ts"]
    m_sound_mix["sound/mix.ts"]
    m_sound_score["sound/score.ts"]
  end
  subgraph ui
    m_dialogue["dialogue.ts"]
    m_journal["journal.ts"]
    m_endscreens["endscreens.ts"]
    m_settings["settings.ts"]
    m_settingsui["settingsui.ts"]
    m_shopui["shopui.ts"]
    m_minimap["minimap.ts"]
    m_mapfog["mapfog.ts"]
    m_qol["qol.ts"]
    m_qolui["qolui.ts"]
    m_travel["travel.ts"]
  end
  m_areadress --> m_scatter
  m_audio --> m_sound_mix
  m_audio --> m_sound_score
  m_billboard --> m_assets
  m_codex --> m_region
  m_dialogue --> m_story
  m_endscreens --> m_achievements
  m_endscreens --> m_qol
  m_endscreens --> m_qolui
  m_enemy --> m_collision
  m_enemy --> m_bestiary
  m_extrasave --> m_shop
  m_extrasave --> m_sidequests
  m_extrasave --> m_setpieces
  m_game --> m_areadress
  m_game --> m_assets
  m_game --> m_audio
  m_game --> m_sound_cues
  m_game --> m_billboard
  m_game --> m_gear
  m_game --> m_collision
  m_game --> m_enemy
  m_game --> m_hud
  m_game --> m_input
  m_game --> m_coach
  m_game --> m_meta
  m_game --> m_particles
  m_game --> m_player
  m_game --> m_post
  m_game --> m_projectiles
  m_game --> m_relics
  m_game --> m_rng
  m_game --> m_runmods
  m_game --> m_rooms
  m_game --> m_tune
  m_game --> m_region
  m_game --> m_pad
  m_game --> m_quest
  m_game --> m_vfx
  m_game --> m_story
  m_game --> m_dialogue
  m_game --> m_codex
  m_game --> m_journal
  m_game --> m_pacing
  m_game --> m_achievements
  m_game --> m_endscreens
  m_game --> m_storyflow
  m_game --> m_bestiary
  m_game --> m_roomsize
  m_game --> m_shop
  m_game --> m_shopui
  m_game --> m_sidequests
  m_game --> m_setpieces
  m_game --> m_extrasave
  m_game --> m_settings
  m_game --> m_settingsui
  m_game --> m_mapfog
  m_game --> m_travel
  m_game --> m_minimap
  m_game --> m_qol
  m_game --> m_qolui
  m_hud --> m_assets
  m_hud --> m_meta
  m_hud --> m_particles
  m_hud --> m_pacing
  m_hud --> m_post
  m_hud --> m_story
  m_hud --> m_relics
  m_hud --> m_runmods
  m_hud --> m_region
  m_hud --> m_pad
  m_hud --> m_input
  m_hud --> m_tune
  m_input --> m_pad
  m_input --> m_qol
  m_journal --> m_region
  m_journal --> m_codex
  m_main --> m_game
  m_main --> m_hud
  m_main --> m_rng
  m_materials --> m_assets
  m_meta --> m_gear
  m_meta --> m_particles
  m_minimap --> m_mapfog
  m_player --> m_collision
  m_player --> m_billboard
  m_player --> m_relics
  m_player --> m_tune
  m_post --> m_particles
  m_projectiles --> m_collision
  m_propkit --> m_scatter
  m_qolui --> m_qol
  m_quest --> m_region
  m_relics --> m_meta
  m_relics --> m_rng
  m_rooms --> m_areadress
  m_rooms --> m_assets
  m_rooms --> m_billboard
  m_rooms --> m_collision
  m_rooms --> m_enemy
  m_rooms --> m_foemodels
  m_rooms --> m_materials
  m_rooms --> m_particles
  m_rooms --> m_pacing
  m_rooms --> m_propkit
  m_rooms --> m_region
  m_rooms --> m_rng
  m_rooms --> m_roomsize
  m_rooms --> m_scatter
  m_rooms --> m_vfx
  m_runmods --> m_rng
  m_settingsui --> m_settings
  m_shopui --> m_shop
```

`src/region.ts` reads `AREAS` from `src/content/areas.ts` and `src/rooms.ts` reads the shared `RoomKind` from `src/core/types.ts`, so the old two-way import is gone. The cycle is listed as resolved under [Coupling hotspots](#coupling-hotspots).

### Codemap

Every `.ts` file under `src/` is here with its layer and its job. Key exports are the names other modules import. "Re-exports" marks a root module that now forwards its table from `src/content/`.

| Module | Layer | Purpose | Key exports |
|---|---|---|---|
| `src/main.ts` | app | Boot: build HUD, create the game | none (calls `createGame`, `bindHud`) |
| `src/game.ts` | app | Loop, saves, combat wiring, room changes | `createGame`, `Game` |
| `src/core/types.ts` | core | Shared union types used by rules, render and UI | `RoomKind`, `QualityTier`, `Grade`, `TouchAction` |
| `src/core/actions.ts` | core | Input actions, default binds, labels and glyphs | `Action`, `Binds`, `ACTIONS`, `defaultBinds`, `actionGlyph` |
| `src/core/assetpath.ts` | core | Base-relative pixel-art paths | `pxPath` |
| `src/core/contentcheck.ts` | core | Content bundle and cross-reference validator | `buildContentBundle`, `validateContent`, `CONTENT_SCHEMA_VERSION` |
| `src/core/combatmath.ts` | core | Crit rolls, hit damage, status application, payouts and incoming-hit pricing | `rollCrit`, `hitDamage`, `applyHitStatus`, `deathPayout`, `priceIncoming`, `winPayout` |
| `src/core/dofkernel.ts` | core | Tilt-shift DoF kernel as data: focus band constants, the 8-tap baseline, the shipped 6-tap kernel, cost helpers | `DOF_KERNEL`, `DOF_BASELINE`, `dofCoc`, `dofFetches`, `dofAvgFetches` |
| `src/core/roomlayout.ts` | core | Hand-laid room layouts: the ASCII legend (1.4 m tiles), the parser into collision boxes, hazards, doors, foe letters, spare slots and spots, the validator for the map-series rules ([MAP-SERIES.md](MAP-SERIES.md)), and the cached `layoutFor` | `TILE`, `FOE_LETTERS`, `parseLayout`, `validateLayout`, `walkableAt`, `layoutFor`, `ParsedLayout` |
| `src/core/fpview.ts` | core | Maths for the optional first- and third-person cameras: camera modes and their cycle, view yaw, view-relative movement, turning, eye pose, the wall-clamped third-person boom and forward aim. Every number in `FP` and `TP` is a placeholder | `CameraMode`, `CAMERA_MODES`, `nextCameraMode`, `FP`, `TP`, `wrapYaw`, `yawFromFacing`, `fpWishToWorld`, `fpTurn`, `fpEye`, `fpAim`, `tpBoom`, `tpEye` |
| `src/core/projectilesim.ts` | core | Projectile flight, expiry, walls, deflection | `makeProjectile`, `stepProjectile`, `deflectProjectile` |
| `src/core/foephases.ts` | core | Foe phase template (card #88): `FOE_PHASES` rows say trigger hp, tell moves, speed, spacing, idle and tint; enemy.ts reads the live row | `phaseOf`, `phaseIndex`, `phaseIndexAt`, `crossesPhase` |
| `src/core/foenav.ts` | core | Foe steering around solids: snagged melee foes detour, stuck wanderers repick a reachable goal, and (opt-in `foeHunt` setting) melee foes hunt the knight around cover. Wraps line of sight for the foe loop in `game.ts` | `createFoeNav`, `HUNT_MEMORY_S`, `DETOUR_S` |
| `src/core/foerules.ts` | core | Flinch cooldown, pack separation and first-encounter counter tips | `createFeelState`, `applyLightHit`, `tickFeel`, `canDecide`, `separatePair`, `counterTip` |
| `src/core/navfield.ts` | core | Walkability grid from collision boxes, a breadth-first distance field to one target, and a string-pulled next waypoint | `createNavGrid`, `buildDistances`, `nextWaypoint`, `gridLineClear` |
| `src/core/mechanics/common.ts` | core | Shared constants and the one fixed timestep for the room-mechanic cores (card #148): walk/dash/attack numbers, the actor state machine and the arena box | `DT`, `WALK_SPEED`, `DASH_FRAMES`, `Actor`, `stepActor` |
| `src/core/mechanics/spike-gate-dash-window.ts` | core | Pure core of the shutter-timing PoC: a spike gate that opens for 0.4 s every 3 s, and the crossing rule | `ID`, `CYCLE_FRAMES`, `OPEN_FRAMES`, `gateOpen`, `create`, `step`, `autopilot` |
| `src/core/mechanics/spike-pit-lure.ts` | core | Pure core of the lure-the-foe-onto-the-spikes PoC: plate fuse, spike burst, foe chase and the kill rule | `ID`, `PLATE`, `FUSE_FRAMES`, `create`, `step`, `autopilot` |
| `src/core/mechanics/primed-egg-blast.ts` | core | Pure core of the javelin-the-egg PoC: fuse, blast radius, foe cluster lane and regrow timer | `ID`, `BLAST_RADIUS`, `FUSE_FRAMES`, `foeX`, `create`, `step`, `autopilot` |
| `src/core/mechanics/saw-corridor-climb.ts` | core | Pure core of the saw-shaft PoC: ledge ladder, two saws on a fixed cycle, climb action and the touch rule | `ID`, `LEDGES`, `CLIMB_FRAMES`, `core` |
| `src/core/mechanics/grapple-ring-chain.ts` | core | Pure core of the anchor-chain PoC: stagger of grapple anchors, per-anchor life, zip travel, hazard band | `ID`, `START`, `RANGE`, `core` |
| `src/core/mechanics/parry-volley-riposte.ts` | core | Pure core of the parry PoC: turret volley schedule, parry window, stagger and the follow-up strike | `ID`, `TURRET`, `VOLLEY_BOLTS`, `core` |
| `src/core/mechanics/barrel-on-plate.ts` | core | Pure core of the carry-the-barrel PoC: pickup, slow carry, hazard floor and the plate that holds a door | `ID`, `BARREL_START`, `CARRY_SPEED_SCALE`, `core` |
| `src/core/mechanics/crossbow-sentry-line.ts` | core | Pure core of the sentry-lane PoC: three wall crossbows on a metronome, lane alignment and the cross-on-reload rule | `ID`, `LANES`, `FIRE_AT`, `core` |
| `src/content/roommechanics.ts` | content | The room-mechanics plan (card #148): which built element goes where in which standard room, as data | `ROOM_MECHANICS`, `Placement`, `RoomPlan`, `planFor` |
| `src/rooms/mechanics/install.ts` | render | Builds the planned elements into a real room from `buildRoom` and ticks them from `updateRoomProps`; hazards go through `room.lavaZones`; `?mech=0` turns it off | `installRoomMechanics`, `updateRoomMechanics`, `LIVE_ELEMENTS`, `mechanicsEnabled` |
| `src/rooms/authored.ts` | render | Geometry for a hand-laid room: floor and outside ground, walls at three heights, door gates and pads, pillars, crates, water, lava, torches, light shafts, interactables and dressing on `,` tiles. `buildRoom` calls it and then spawns foes and the landmark | `buildAuthoredGeometry`, `AuthoredParts` |
| `src/core/mechanics/showcase-data.ts` | core | Plain data for the #148 showcase: caption text and reference games per element, dressed-room footprints, and the combined demo level's room order | `CAPTIONS`, `ROOM_BOX`, `DEMO_LEVEL`, `DEMO_ORDER` |
| `src/rooms/mechanics/verbs.ts` | render | Derives one `VerbFrame` per game tick (dash, swing, throw, riposte/parry, hook, interact, climb) from `Player` plus the `{ projectiles, input, verbs }` bag `game.ts` passes through `updateRoomProps`; latches the press edges | `sampleVerbs`, `frameFor`, `PlayerView`, `LiveSources`, `VerbFrame` |
| `src/rooms/mechanics/showcase.ts` | render | The entry `showcase.html` loads: one element in a dressed room with a looping autopilot, or three adjacent rooms of five elements (`?level=demo`); reuses the registry and the pure cores | none (entry script) |
| `src/core/mechanics/bash-launch-off-projectile.ts` | core | Pure core of the bash-launch PoC: an orb crosses the gap, a parry inside the window redirects it and launches the actor onto the far ledge | `ID`, `START`, `TURRET`, `core` |
| `src/core/mechanics/riposte-deathblow-duel.ts` | core | Pure core of the riposte-duel PoC: shielded elite, parry window, stagger and the riposte inside it | `ID`, `ELITE`, `START`, `core` |
| `src/core/mechanics/grapple-pull-block-bridge.ts` | core | Pure core of the pull-block PoC: the hook drags a block over a pit, a snap within tolerance makes the bridge | `ID`, `START`, `BLOCK_START`, `core` |
| `src/core/mechanics/rubble-pillar-drop.ts` | core | Pure core of the pillar-drop PoC: telegraphed rubble, two foes on a fixed ping-pong, crush kills | `ID`, `START`, `PILLARS`, `core` |
| `src/rooms/mechanics/types.ts` | render | Element contract for the #148 gallery: solver boxes, hazard volumes, the actor proxy and `MechDescriptor` | `SolidBox`, `HazardVolume`, `MechCtx`, `MechDescriptor` |
| `src/rooms/phase-panels.ts` | render | Card #154 V1: three thin glowing phase panels (courtyard, cloister, sanctuary) built as plain room geometry; the solid is tagged `phase: true`, so only a dodge with the `phase` verb crosses it; `?mech=0` skips them | `PHASE_PANELS`, `panelBox`, `buildPhasePanels` |
| `src/rooms/mechanics/kit.ts` | render | Sample three.js helpers the gallery elements draw with (materials, boxes, discs, rings, spikes, easing) | `makeInstance`, `mat`, `box`, `disc`, `ring`, `spikes` |
| `src/rooms/mechanics/index.ts` | render | Registry of implemented room-mechanic PoCs plus the planned ids the doc lists | `MECHANICS`, `PLANNED`, `findMechanic` |
| `src/rooms/mechanics/gallery.ts` | render | The gallery entry the `mechanics.html` page loads: scene, camera, the walk/dash/attack proxy, the element list panel and the `?el=<id>&auto=1` autopilot loop | (entry script) |
| `src/rooms/mechanics/bash-launch-off-projectile.ts` | render | View half of the bash-launch PoC: turret, orb, far ledge and launch arc | `descriptor` |
| `src/rooms/mechanics/riposte-deathblow-duel.ts` | render | View half of the riposte-duel PoC: elite, shield flash, stagger and parry ring | `descriptor` |
| `src/rooms/mechanics/grapple-pull-block-bridge.ts` | render | View half of the pull-block PoC: block, pit, snap socket and bridge | `descriptor` |
| `src/rooms/mechanics/rubble-pillar-drop.ts` | render | View half of the pillar-drop PoC: cracked pillars, shadow tell, falling rubble | `descriptor` |
| `src/rooms/mechanics/saw-corridor-climb.ts` | render | View half of the saw-shaft PoC: shaft walls, ledges, two spinning saws | `descriptor` |
| `src/rooms/mechanics/grapple-ring-chain.ts` | render | View half of the anchor-chain PoC: rings over the hazard, rope, expiry fade | `descriptor` |
| `src/rooms/mechanics/parry-volley-riposte.ts` | render | View half of the parry PoC: turret, bolt lines, stagger flash | `descriptor` |
| `src/rooms/mechanics/barrel-on-plate.ts` | render | View half of the barrel PoC: barrel, carry pose, hazard tiles, plate, door | `descriptor` |
| `src/rooms/mechanics/crossbow-sentry-line.ts` | render | View half of the sentry-lane PoC: three wall crossbows, lane beams, reload tell | `descriptor` |
| `src/rooms/mechanics/spike-gate-dash-window.ts` | render | View half of the shutter PoC: gate pillars, spike bed and the open/closed anim | `descriptor` |
| `src/rooms/mechanics/spike-pit-lure.ts` | render | View half of the spike-pit PoC: plate, spike bed, chasing foe | `descriptor` |
| `src/rooms/mechanics/primed-egg-blast.ts` | render | View half of the primed-egg PoC: egg, pulse, blast ring, patrol lane | `descriptor` |
| `src/core/combatweight.ts` | core | M4 combat weight switch: no `?weight` is the default mix (card #39); `?weight=a`, `?weight=b` and `?weight=today` pick a comparison tuning row | `weightVariant`, `weightFor`, `WeightVariant` |
| `src/content/areas.ts` | content | Area graph rows (`AREAS`) and their types | `AREAS`, `AreaDef`, `AreaId`, `Gate`, `Verb` |
| `src/content/saltroad.ts` | content | The Salt Road map series: 19 rooms in three chapters (area rows, layouts, chapter palettes, quest line, start) | `SALT_ROAD_AREAS`, `SALT_ROAD_LAYOUTS`, `SALT_ROAD_QUESTS`, `SALT_ROAD_PALETTES`, `SALT_ROAD_CHAPTER`, `SALT_ROAD_START`, `SaltRoadAreaId` |
| `src/content/regions.ts` | content | Map regions (the Salt Road, the Sunlit Keep): areas, start room and quest line per region, the default, and every area of every region | `REGIONS`, `REGION_IDS`, `DEFAULT_REGION`, `ALL_AREAS`, `RegionDef`, `RegionId` |
| `src/content/difficulties.ts` | content | Story / Normal / Hard multipliers | `DIFFICULTIES`, `Difficulty`, `DifficultyId` |
| `src/content/encounters.ts` | content | Encounter plans per area (`ENCOUNTER_PLANS`) that the harness in `tests/harness/encounter.mjs` checks against the live rooms; see [ENCOUNTERS.md](./ENCOUNTERS.md) | `ENCOUNTER_PLANS`, `planFor`, `EncounterPlan`, `WakeGroup` |
| `src/content/foes.ts` | content | Foe stat and counter table (`BESTIARY`) | `BESTIARY`, `FoeSpec`, `FoeRole` |
| `src/content/hudlayout.ts` | content | HUD responsive-tier and text-panel caps from card #135 (data only) | `TIER_PHONE_MAX_W`, `TIER_TABLET_MAX_W`, `TEXT_PANEL_MAX_VH`, `SHOP_MAX_VH_PHONE`, `MIN_TOUCH_PX` |
| `src/content/letterbox.ts` | content | Cinema (letterbox) mode geometry from card #155: viewport to 2.39:1 letterboxed gameplay rect (full width, black bars top and bottom), HUD bands and pointer mapping (pure). Falls back to the overlay for bands under `CINEMA_MIN_BAND_PX` (card #158) | `CINEMA_ASPECT`, `CINEMA_MIN_BAND_PX`, `cinemaLayout`, `pointerToGameplay`, `CinemaLayout`, `Rect`, `Viewport` |
| `src/content/lore.ts` | content | World lore pages (`LORE`) | `LORE`, `LorePage` |
| `src/content/quests.ts` | content | Main quest steps (`QUESTS`) | `QUESTS`, `QuestStep`, `QuestDone` |
| `src/content/relics.ts` | content | Relic cards (`RELICS`) | `RELICS`, `RelicDef`, `RelicId`, `RelicTag` |
| `src/content/relicplacements.ts` | content | Authored relic placements and shop stock (owner answers 2026-12-02 on card #31; pickup positions still PLACEHOLDER) | `RELIC_PLACEMENTS`, `RELIC_SHOPS`, `RELIC_TABLE_STATUS`, `WELL_SEAL_SHARDS`, `RelicPlacement`, `RelicShop`, `RelicShopItem` |
| `src/content/setpieces.ts` | content | Arena waves (`SET_PIECES`) | `SET_PIECES`, `SetPiece`, `Wave` |
| `src/content/shop.ts` | content | Mira's stock and merchant rows (Lantern Sanctuary and Silent Clapper Chapel) | `STOCK`, `MERCHANT`, `MERCHANTS`, `ShopItem`, `ShopKind` |
| `src/content/sidequests.ts` | content | Optional quest rows (`SIDE_QUESTS`) | `SIDE_QUESTS`, `SideQuest`, `SideKind` |
| `src/content/story.ts` | content | Speakers, scripts, area cards and barks | `SPEAKERS`, `SCRIPTS`, `AREA_CARDS`, `BARKS`, `BARK_SPOTS` |
| `src/content/tune.ts` | content | Feel and weapon numbers (`TUNE`) | `TUNE`, `Tune` |
| `src/content/combatweight.ts` | content | M4 combat weight A/B table, the only place the two variants differ (placeholder multipliers) | `COMBAT_WEIGHT`, `NEUTRAL_WEIGHT`, `CombatWeight` |
| `src/ports/storage.ts` | ports | Key/value storage interface and memory double | `KeyValueStore`, `createMemoryStore` |
| `src/ports/audio.ts` | ports | Audio cue interface and null sink | `AudioCues`, `AudioStingerKind`, `createNullAudio` |
| `src/ports/input.ts` | ports | Input interface, button snapshot and null source | `InputSource`, `Buttons`, `createNullInput` |
| `src/ports/view.ts` | ports | What player rules may write to a sprite (visibility, walk, flash, squash, glow); `SpriteRig` satisfies it | `ActorView`, `ScalarSlot`, `ColorSlot` |
| `src/ports/clock.ts` | ports | Wall-clock interface and a freezable double, so rules take time as a value | `Clock`, `fixedClock` |
| `src/ports/viewport.ts` | ports | Screen size as a value handed to the camera and layout, with no DOM read | `Viewport`, `fullViewport` |
| `src/adapters/clock.ts` | platform | The one `performance.now` read in the tree | `performanceClock` |
| `src/adapters/dom/viewport.ts` | ui | Reads `window.innerWidth`/`innerHeight`, owns the resize listener and the HUD rect layout | `readViewport`, `watchViewport`, `collectHudRects` |
| `src/adapters/storage-local.ts` | platform | Browser `localStorage` store | `localStore` |
| `src/adapters/dom/pxurl.ts` | ui | `pxUrl` for DOM `<img>` paths | `pxUrl` |
| `src/adapters/dom/buildstamp.ts` | ui | Build-time short SHA and date from `vite define`, written once into `#build-stamp` so a screenshot proves its build (card #139) | `BuildInfo`, `readBuildInfo`, `formatBuildLabel`, `mountBuildStamp` |
| `src/globals.d.ts` | app | Ambient `__PK_BUILD__` (a JSON string injected by `vite define`) and the `node:child_process` shim the config uses | `__PK_BUILD__` |
| `src/hud.ts` | ui | DOM HUD | `bindHud`, `Hud`, `QuestView` |
| `src/input.ts` | platform | Keyboard, mouse, pad and touch adapter | `Input`, `Buttons`, `TouchAction` |
| `src/pad.ts` | platform | Gamepad bind store and glyphs | `loadBinds`, `saveBinds`, `defaultBinds`, `actionGlyph`, `pulseRumble` |
| `src/player.ts` | core | Knight locomotion and swings; writes to an `ActorView`, never to three.js | `createPlayer`, `updatePlayer`, `hurtPlayer`, `coneHit` |
| `src/ports/foeview.ts` | ports | What the foe step may write to a foe view (sprite flags, telegraph lane and danger disc); three.js objects satisfy it | `FoeView`, `LaneView`, `DiscView`, `FoeModelHandle` |
| `src/foeview.ts` | render | three.js side of a foe: builds the rig, lane and disc, applies the palette, per-frame presentation, teardown | `createFoeView`, `syncFoeView`, `disposeFoeView`, `viewMesh` |
| `src/enemy.ts` | core | Foe state machine; writes to a `FoeView`, never to three.js | `createEnemy`, `updateEnemy`, `strikeEnemy`, `wakeBoss`, `EnemyKind` |
| `src/projectiles.ts` | render | Javelin and bolt drawing | `ProjectileManager` |
| `src/collision.ts` | core | Circles and AABBs | `hitsAny`, `moveCircle`, `lineClear`, `AABB` |
| `src/systems/arena.ts` | systems | Set-piece arena run: wave telegraphs, foe spawn, clear rewards and reset | `createArena`, `ArenaDeps`, `PendingArenaSpawn` |
| `src/systems/blocks.ts` | systems | Push-crate and exit-solid collision for the current room | `createBlocks`, `BlocksDeps` |
| `src/systems/camera-rig.ts` | systems | Camera placement each frame (moved out of `sync()` in game.ts): the top-down diorama camera with shake, the tilt-shift focus, the sun's shadow frustum, and the optional first-person (eye-level, knight hidden) and third-person (boom behind the knight, shortened at walls) modes with view-relative movement, forward aim and pointer-lock mouse look | `createCameraRig`, `CameraRigDeps` |
| `src/systems/bosswave.ts` | systems | Boss add-wave spawn and ward: phase wave shades, ward while a current-wave shade lives, WARDED note | `createBossWave`, `BossWaveDeps` |
| `src/systems/codex.ts` | systems | Codex and journal projections over the codex save and the meta save (lifted out of `game.ts` for its line cap, card #94) | `buildCodexView`, `buildCodexTotals` |
| `src/systems/dialogue.ts` | systems | Dialogue job queue: pump, queue, script lookup and drain wait | `createDialogue`, `DialogueDeps` |
| `src/systems/exitindicator.ts` | systems | Off-screen exit edge markers for the current room: projects exits and clamps hidden ones inside the viewport (card #133 CAM-EXIT) | `projectExitMarkers`, `exitMarkersForRoom` |
| `src/systems/threatmarkers.ts` | systems | Off-screen threat edge markers for awake foes, marked hot while one winds up or charges; reuses the exit-marker projection | `threatMarkers`, `THREAT_RANGE`, `THREAT_MARGIN` |
| `src/systems/gear-rewards.ts` | systems | Verb, world-gear, relic and side-quest reward grants, and side-quest event advance (card #110, first module over `RunState`) | `createGearRewards`, `GearRewardsDeps` |
| `src/systems/verbs-cast.ts` | systems | Hook (`castGrapple`) and Riposte (`castRiposte`) casts (card #110, over `RunState`) | `createVerbsCast`, `VerbsCastDeps` |
| `src/systems/lore-npc.ts` | systems | Lore-page pickup placement and collection; NPC markers and barks stay in `game.ts` (card #110, over `RunState`) | `createLoreNpc`, `LoreNpcDeps`, `LoreMarker` |
| `src/systems/api-setters.ts` | systems | Pause, grade/quality, oath/modifier, meta-skill, option, difficulty, text-speed, deadzone, rebind, map-close and volume setters (card #110, over `RunState`) | `createApiSetters`, `ApiSettersDeps` |
| `src/systems/modals.ts` | systems | Sanctuary, shrine and Moonwell modals: open and pick (card #110); the three modal-state `let`s and the reward flags stay in `game.ts`, reached through accessors | `createModals`, `ModalsDeps` |
| `src/systems/map-travel.ts` | systems | Minimap, fog, map pins and the shrine-travel panel (card #110); `mapOpen`, `travelFade` and the chart `let`s stay in `game.ts`, reached through accessors | `createMapTravel`, `MapTravelDeps` |
| `src/systems/quest-story.ts` | systems | Quest tracker, marker and toasts (`tickQuest`), and NPC and merchant-stall placement (`addStoryToRoom`) (card #110); `questShown`, the NPC/lore marker arrays and the ending flags stay in `game.ts`, reached through accessors | `createQuestStory`, `QuestStoryDeps` |
| `src/systems/shop-fns.ts` | systems | Merchant shop: effect application, panel data, open and buy (card #110, over `RunState`); the four shop bonus numbers stay in `game.ts`, reached through `addShopBonus` | `createShopFns`, `ShopFnsDeps` |
| `src/systems/runstate.ts` | systems | `RunState`: the shared-state view (save, extra, relics, markers, meta, verbs) modules receive as one `run` dep; see GAME-DECOMPOSITION.md section 5 | `RunState`, `GearMarker`, `RelicMarker` |
| `src/systems/travelfade.ts` | systems | Travel fade timer stepped by the frame loop, replacing the `setTimeout` that changed game state | `startTravelFade`, `stepTravelFade`, `TRAVEL_ENTER_MS`, `TRAVEL_HIDE_MS` |
| `src/bestiary.ts` | core | Foe stats and counter text (re-exports) | `BESTIARY`, `foeSpec` |
| `src/foemodels.ts` | render | Extra meshes on new foes | `attachFoeModel` |
| `src/vfx.ts` | render | Flipbooks and telegraph meshes | `createLane`, `createDangerDisc`, `createRing`, `spawn` |
| `src/billboard.ts` | render | Lit sprite rigs | `createBillboard`, `facingPose`, `decayFlash` |
| `src/tune.ts` | core | Feel and weapon numbers (re-exports) | `TUNE`, `WEAPONS` |
| `src/rooms.ts` | mixed | Build a room and spawn foes | `buildRoom`, `spawnFoe`, `roomRewardMeta`, `disposeRoom`, `RoomKind` |
| `src/roomplan.ts` | core | Room titles, rewards, rules types and static foe tables, incl. the level-gated extras (`whenIndex` entries), `spawnPlan` and `miteCount`; `scripts/room-spawn-report.mjs` prints per-area spawn counts | `ROOM_SPAWNS`, `spawnPlan`, `miteCount`, `roomTitle`, `roomRewardMeta`, `RoomRules` |
| `src/core/roomrolls.ts` | core | Seed-stable draw for the retired 5-room rolls | `advanceLegacyRoomRolls` |
| `src/core/roomwaves.ts` | core | Extra waves once a room is otherwise clear (card #124): an area's own second wave (`AREA_SECOND_WAVE`, gale-aerie's 7 elite swoopers) once, then the Swarm Pact pack; game.ts spawns what it returns | `nextRoomWave` |
| `src/core/softtarget.ts` | core | Soft target when the mouse and right stick are idle: the nearest foe in sight, weighted toward the stick push | `softTarget`, `SOFT_TARGET_RANGE`, `SOFT_TARGET_BIAS` |
| `src/core/texsampling.ts` | core | Texture sampling policy: sprites nearest with no mipmaps, repeating tiles trilinear mipmaps plus anisotropy (no moiré on far floor rows) | `samplingFor`, `TILE_ANISOTROPY` |
| `src/region.ts` | core | Lock-and-key graph (re-exports `AREAS`) | `AREAS`, `linkPassable`, `auditReachability`, `areaById`, `mapCells` |
| `src/areadress.ts` | core | Per-area palette, props, Gale and cache squads, squad adds and spot overrides, extra fodder | `AREA_DRESS`, `AREA_KITS`, `AREA_SQUADS`, `AREA_SQUAD_ADDS`, `AREA_SQUAD_SPOTS`, `AREA_EXTRA_FODDER` |
| `src/propkit.ts` | render | Instanced prop meshes | `buildPropLayer` |
| `src/scatter.ts` | core | Seeded prop placement | `scatter`, `KITS`, `kitFor` |
| `src/roomsize.ts` | core | Half-extents from size and kind | `roomExtent` |
| `src/materials.ts` | render | TSL water, lava, god rays | `createWaterMaterial`, `createLavaMaterial`, `createGodRayShaft` |
| `src/quest.ts` | core | Main quest and waypoints (re-exports) | `QUESTS`, `questIndex`, `nextExit`, `reachable`, `auditQuests` |
| `src/relics.ts` | core | Relic cards and `BuildStats` (re-exports) | `RELICS`, `computeBuildStats`, `hasSynergy` |
| `src/meta.ts` | core | Sanctuary purse and options | `loadMeta`, `saveMeta`, `buyUpgrade`, `META_UPGRADES`, `recordRunResult` |
| `src/build.ts` | core | Build system: archetypes, skill tree, respec, legacy migration | `ARCHETYPES`, `SKILL_TREE`, `buySkill`, `respec`, `migrateLegacy`, `legacyUpgradesOf` |
| `src/gear.ts` | core | Gale Dash and Heart Locket | `GEAR_PLACEMENTS`, `grantGear`, `hasGear` |
| `src/pacing.ts` | core | Intensity, difficulty, NG+ (re-exports `DIFFICULTIES`) | `INTENSITY`, `DIFFICULTIES`, `ngPlus`, `foeBudget`, `REST_AREAS` |
| `src/runmods.ts` | core | Oaths, modifiers, Moonwell, letter | `OATHS`, `MODIFIERS`, `rollPact`, `letterGrade`, `loadSetup` |
| `src/rng.ts` | core | Mulberry32 seeded RNG (`getDailySeed` unused since R2) | `SeededRng`, `getDailySeed`, `makeRandomSeed` |
| `src/shop.ts` | core | Mira's stock, wallet, and `merchantAt` (re-exports) | `STOCK`, `MERCHANT`, `MERCHANTS`, `merchantAt`, `buy`, `priceFor`, `shopStock` |
| `src/shopui.ts` | ui | Shop panel DOM | `ShopPanel` |
| `src/loadout.ts` | core | Pre-run loadout rule (slot cap, owned-only, toggle) | `LOADOUT_SLOTS`, `normalizeLoadout`, `toggleRelic`, `loadoutValid` |
| `src/loadoutui.ts` | ui | Loadout panel DOM (pick relics for the next adventure) | `LoadoutPanel` |
| `src/sidequests.ts` | core | Optional quests (re-exports) | `SIDE_QUESTS`, `accept`, `onEvent`, `turnIn`, `sideStatus` |
| `src/setpieces.ts` | core | Arena waves (re-exports) | `SET_PIECES`, `ArenaRun` |
| `src/extrasave.ts` | core | Shop / quest / arena save | `EXTRA_KEY`, `parseExtra`, `serializeExtra`, `effectPlan` |
| `src/runsave.ts` | core | Adventure-in-progress save (save and continue) | `RUN_KEY`, `RunSave`, `parseRun`, `serializeRun` |
| `src/savestore.ts` | core | Shared store version inspection and unreadable-copy stash for extra, codex and meta | `inspectVersioned`, `stashIfUnreadable`, `storeProblemText`, `unreadableKey` |
| `src/storyflow.ts` | core | Codex save | `SAVE_KEY`, `parseSave`, `serialize`, `addLore`, `questBeats` |
| `src/achievements.ts` | core | Run achievements and rank | `ACHIEVEMENTS`, `evaluate`, `rank`, `emptyStats` |
| `src/codex.ts` | core | Lore pages and bestiary notes (re-exports `LORE`) | `LORE`, `JOURNAL`, `journalTier`, `completion` |
| `src/story.ts` | core | Lines, area cards, barks (re-exports) | `SPEAKERS`, `SCRIPTS`, `AREA_CARDS`, `BarkScheduler` |
| `src/coach.ts` | core | One-line hints | `loadCoach`, `advanceCoach`, `coachText` |
| `src/post.ts` | render | Post pipeline | `createPost`, `Grade` |
| `src/e2ereadback.ts` | render | e2e-only offscreen RenderTarget readback for the render matrix (#129) | `createReadback`, `gradeDiff` |
| `src/particles.ts` | render | Compute or instanced particles | `ParticleSystem`, `QualityTier` |
| `src/assets.ts` | render | Texture bank and renderer-side `pxUrl` | `pxUrl`, `loadBank` |
| `src/audio.ts` | platform | Web Audio music and cues | `AudioBus` |
| `src/sound/cues.ts` | core | Combat intensity 0–3 | `combatLevel` |
| `src/sound/mix.ts` | core | Layer gains and ducking | `layerGains`, `IntensityTracker`, `duckGain` |
| `src/sound/score.ts` | core | Area themes | `THEMES`, `themeFor`, `barEvents` |
| `src/dialogue.ts` | ui | Portrait panel and barks | `DialoguePanel`, `showAreaCard`, `showBark` |
| `src/journal.ts` | ui | Codex panel | `JournalPanel`, `showPickup` |
| `src/endscreens.ts` | ui | Intro, ending, credits, results | `showIntro`, `showEnding`, `showCredits`, `showStats`, `showAchievementToast` |
| `src/settings.ts` | core | Settings model and keyboard binds | `defaultSettings`, `parseSettings`, `rebind`, `ACTIONS`, `PALETTES` |
| `src/settingsui.ts` | ui | Four-tab settings dialog | `SettingsMenu` |
| `src/minimap.ts` | ui | Minimap and full-map widget | `Minimap` |
| `src/mapfog.ts` | core | Fog grid and pins | `FogGrid`, `MarkerSet`, `layoutMap` |
| `src/qol.ts` | core | Damage numbers, autosave, hold-skip, glyphs | `DamageNumbers`, `AutoSave`, `HoldSkip`, `glyphFor` |
| `src/qolui.ts` | ui | DOM for those QOL widgets | `DamageLayer`, `SaveIndicator`, `HoldRing` |
| `src/travel.ts` | core | Shrine fast travel | `TRAVEL_NODES`, `canTravel`, `unlockedNodes` |

Tests under `tests/` import the pure modules with `node --experimental-strip-types`. They do not import `src/game.ts` as a module. A few read it as text. The list is in [CONTRIBUTING.md](./CONTRIBUTING.md).

## Invariants

- The seed does not roll gates. `auditReachability()` is empty or the title shows the problems.
- `phase`, `climb`, and `grapple` are each granted by one area, in that quest order.
- One area has `boss: true`.
- Pure modules (`core`, `content`, `ports`) do not value-import `three` and do not use browser globals. Content tables live in `src/content/`; the old root modules re-export them.
- Save parsers drop unknown ids instead of throwing.
- `pxPath` (`src/core/assetpath.ts`) is the only builder of pixel-art paths; the web adapters add the base.

## Coupling hotspots

These are the places where three.js types and game rules share a file. A later pass that wants a modular core, or a Godot or Unity port, would cut here and leave the pure tables (`AREAS`, `QUESTS`, `BESTIARY`, `RELICS`, `STOCK`, `SIDE_QUESTS`, `SET_PIECES`, `LORE`, `TUNE`, `DIFFICULTIES`) on the far side of the cut. The slice that owns each remaining item is in [MODULARITY.md](./MODULARITY.md#4-migration-plan-small-behaviour-preserving-slices).

1. **`src/game.ts` `createGame`.** The highest-cost seam. One closure owns `WebGPURenderer`, `Scene`, `PerspectiveCamera`, the sun and fog, `sim`, `damageEnemy`, `applyPlayerHurt`, `castRiposte`, `castGrapple`, `enterArea`, `buildTitleRoom`, the save writes, and `post.pipeline.render`. Rules such as Phase Step damage and shop effects are not callable without the renderer. Slice S9.

2. **`src/rooms.ts` `buildRoom` and `spawnFoe`.** Floor meshes, lava, lights, landmarks, and which foes exist are one function. `spawnFoe` takes a `Scene` and a `Bank`, builds a `SpriteRig`, and calls `createEnemy`. Slice S8.

3. **`src/enemy.ts` `Enemy`, `updateEnemy`, `strikeEnemy`.** Resolved (L2): `Enemy.view` is a `FoeView` (`src/ports/foeview.ts`); `src/foeview.ts` builds and draws it, so foe rules are `core` and run in Node.

4. **`src/player.ts` `Player` and `updatePlayer`.** Resolved (slice S8b): `Player<V extends ActorView>` holds the view behind the `ActorView` port in `src/ports/view.ts`, so player rules are `core` and run in Node.

5. **`src/vfx.ts` telegraphs.** `createLane`, `createDangerDisc`, and `createRing` return meshes that `strike` tests also treat as the hurt shape. Slice S8.

**Resolved in this pass:**

- **Projectile hit volume.** `src/core/projectilesim.ts` now owns flight, expiry, walls, deflection and the hit set. `src/projectiles.ts` only draws the state. Slice S8a.
- **`src/region.ts` ↔ `src/rooms.ts` cycle.** `RoomKind` lives in `src/core/types.ts`; `region.ts` reads `AREAS` from `src/content/areas.ts`, and `rooms.ts` no longer feeds the graph. Slice S1.
- **`pxUrl` beside `three/webgpu`.** The path builder is `src/core/assetpath.ts`; the DOM helper is `src/adapters/dom/pxurl.ts`. `src/hud.ts` no longer imports the renderer asset module. Slice S6.
- **`QualityTier` / `Grade` leaks.** Both unions live in `src/core/types.ts`; `src/meta.ts`, `src/hud.ts`, `src/post.ts` and `src/particles.ts` import types from there. Slice S1.

Modules that already sit on the engine-free side of the line, and that a port can take as data: `src/quest.ts`, `src/shop.ts`, `src/sidequests.ts`, `src/setpieces.ts`, `src/extrasave.ts`, `src/storyflow.ts`, `src/achievements.ts`, `src/pacing.ts`, `src/bestiary.ts`, `src/relics.ts`, `src/tune.ts`, `src/rng.ts`, `src/collision.ts`, `src/settings.ts`, `src/mapfog.ts`, `src/travel.ts`, `src/story.ts`, `src/gear.ts`, `src/coach.ts`, `src/sound/cues.ts`, `src/sound/mix.ts`, `src/sound/score.ts`. `src/audio.ts` is Web Audio, so it moves with the platform, not with the tables.
