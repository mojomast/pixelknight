# Engine-neutrality audit and port recipe (card #73)

Status: **audit and proposal.** No code was changed. The inventory is [port-audit/inventory.md](port-audit/inventory.md): 498 lines in `src/` that touch the DOM, Web Audio, storage, frame or clock APIs, three.js or the GPU, each as `file:line` with its layer and whether it sits inside a port implementation. The scan command is at the top of that file, and the row count equals the match count. Cost bands and the recipe are my judgement; the owners decide whether to port at all.

## 1. Verdict

**Partly true.** The rules, content and data are portable today: `core/`, `content/` and `ports/` contain zero browser or three.js touches, and the boundary check enforces it. The game is not portable yet, because the simulation loop and foe behaviour are still fused with the browser and three.js in three places: `game.ts` (the loop, 4750 lines on `main`), `enemy.ts` and `rooms.ts`. A port could reuse the rules and data, but would have to rewrite the loop and the foe code. Making the claim fully true means finishing the `game.ts` split (cards #70 and #110) and splitting foe logic from foe view.

## 2. Where the 498 touches are

| layer | rows | what it is | verdict |
|---|---|---|---|
| ui | 349 | DOM overlays; `hud.ts` alone has 188 | expected: an engine port replaces the UI wholesale |
| render | 49 | three.js and the GPU | expected: replaced by the engine's scene graph |
| platform | 56 | `audio.ts`, `input.ts`, `adapters/storage-local.ts` | all three implement a port (`AudioCues`, `InputSource`, `KeyValueStore`): fine |
| app | 43 | `game.ts` 43 rows, `main.ts` none | **leaks**: see section 3 |
| mixed | 1 | `rooms.ts` imports three | **leak** (and `enemy.ts` reaches three.js through `vfx` and `billboard`, which a direct-touch scan does not show) |
| core, content, ports | 0 | | clean |

## 3. Leaks, with cost

Cost bands: trivial (under an hour), a day, a week. "Blocks" is what a port cannot do until it is fixed.

| # | Leak | Where | Cost | Blocks |
|---|---|---|---|---|
| L1 | Simulation loop, combat wiring and room changes live in the composition root next to browser code (`window`, `document`, renderer setup, resize, pagehide) | `game.ts` (43 rows, 4750 lines) | **a week** and more; already tracked as #70 and #110 | the whole port: there is no loop to reuse |
| L2 | Foe behaviour fused with its view (sprite rig, telegraph lane and ring, danger disc) | `enemy.ts` (reaches three.js through `vfx.ts` and `billboard.ts`) | **a week**: needs an `ActorView`-style port for foes, as `ports/view.ts` already does for the player | foe AI in another engine |
| L3 | Mesh build and foe spawn in one module | `rooms.ts:16` | **a day or two**: split spawn data from mesh build | room generation reuse |
| L4 | Wall-clock reads in the loop and input | `game.ts:3859`, `input.ts:285`, minimap | **trivial**: inject a clock | deterministic replay in another host |
| L5 | `window.setTimeout` for the travel fade, so a UI delay drives a game state change | `game.ts:1219`, `game.ts:1225` | **trivial to a day** | a clean room transition |
| L6 | DOM reads of layout size feeding the camera and post focus | `game.ts:844`, `game.ts:3613` and others | **trivial**: pass a viewport through the view port | camera setup |
| L7 | Gameplay state read from DOM (the results screen focus, the travel list buttons) | travel list `src/systems/map-travel.ts:93` (`travelSelected`); results focus `src/endscreens.ts` (`selected` + `setNav`, host forwards at `src/game.ts:2976`) | **a day**: keep the state in the model and let the UI render it | UI replacement |

Not leaks: the `ui` and `render` layers (replaced by design), and the three port implementations.

## 4. Recipe (first three steps in order)

1. **Finish the `game.ts` split** (cards #70, #110): a shared `RunState`, then move the loop, combat wiring and room change into modules that take deps and import neither `three` nor browser globals. This is L1 and is the largest piece, so it is first.
2. **Give foes a view port** like `ports/view.ts`, and split `enemy.ts` into a core foe step (no view) and a three.js view that implements the port (L2). Do `rooms.ts` the same way (L3).
3. **Inject the clock and the viewport** into the loop and the camera (L4, L5, L6, L7): small, and they remove the last wall-clock and layout reads from rules.

After these three, a port is: copy `core/` and `content/` (the rules and data, nothing to change), write adapters for the three ports plus the foe and actor view ports, then rewrite `ui/` and `render/` in the engine. Changes to the TypeScript that make the port easier: the foe view port (step 2), a single `RunState` (step 1), and a clock port (step 3).

## 5. What I did not check

- Direct touches only. The scan misses a browser dependency that arrives through an import of a render module, which is how `enemy.ts` was found, by reading. I did not read every file for hidden ones.
- `setTimeout` and `setInterval` are not in the scan; I only found L5 by reading `game.ts` around the travel code.
- The percentages in the card (core 25.0%, content 7.4%) were not re-derived here.
- Costs are estimates by one reader, not measured.
- This audit used no subagents; the card suggested per-layer inventories, but one scan covered all layers.

## 6. Follow-up cards to file

L2 (foe view port), L3 (`rooms.ts` split) and L4 to L7 (clock, timer and viewport injection) are each worth their own card. I have not created them: the board's create verb needs the owners' triage.
