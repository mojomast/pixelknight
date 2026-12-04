# Decomposing `src/game.ts` (card #70, step 1: design, no code)

Status: **proposal for review.** Nothing in `src/` has moved yet. Numbers below were measured on `main` at `da7f042` with a throwaway script (inventory of every two-space-indented declaration inside `createGame`, then a word search of each region for the mutable state declared elsewhere). They are regions by line range, not a parse tree, so treat the coupling counts as a guide.

## 1. What `game.ts` is

- 4,750 lines. Top level (lines 1-250) is imports, constants and types. `createGame` is **one closure from line 251 to the end**: 336 declarations, of which **109 are mutable `let` state**.
- 69 of those 109 `let`s sit in one block (the run state, lines 634-725). Almost every region reads or writes some of them. `run-lifecycle` (`beginRun`, `finishRun`, `snapshotRun`, `continueRun`) touches 67 variables declared elsewhere.
- The five state variables used by the most regions are `room` (18 regions), `save`, `started`, `extra` and `areaId` (14 each). A split has to give these a home first, or every module will import half of `game.ts`, which the card rules out ("a rename, not a split").

## 2. Regions and their coupling

| Region | Lines | Foreign state touched | Notes |
|---|---|---|---|
| setup-scene | 177 | 2 | renderer, scene, lights, backdrop |
| dialogue-fns | 36 | 3 | queue, drain, script playback (recounted in §4; the 95/10 in the first pass predates the parse) |
| hud-helpers | 162 | 33 | score, shards, combo, coach, shake |
| title-room | 51 | 14 | |
| map-travel | 275 | 24 | minimap, fog, markers, travel panel |
| quest-story | 213 | 20 | `tickQuest`, `addStoryToRoom` |
| gear-rewards | 106 | 9 | grants for verbs, gear, relics, side rewards |
| shop-fns | 106 | 21 | |
| lore-npc | 67 | 10 | |
| arena | 120 | 9 | sealed set-piece waves |
| enter-area | 152 | 30 | room transitions |
| modals | 184 | 18 | sanctuary, shrine, well |
| run-lifecycle | 339 | 67 | start, finish, snapshot, continue |
| blocks-collision | 103 | 6 | `activeSolids`, push blocks, plate |
| combat | 269 | 23 | `damageEnemy`, death, player hurt |
| sim | 591 | 35 | the fixed step |
| sync-render | 284 | 29 | `placeRig`, `sync` |
| frame-loop | 293 | 19 | |
| verbs-cast | 91 | 11 | grapple, riposte |
| api-setters | 163 | 12 | settings and menu setters |
| ending | 355 | 39 | |

## 3. The pattern: explicit deps, no state moves in step 1

Each system becomes `createX(deps: XDeps)` returning plain functions. `XDeps` is a small interface the module declares itself: **getters for state it reads, callbacks for effects it causes** (for example `getRoom()`, `onShake(n)`). `game.ts` builds each `deps` object from its own closure. The `let`s stay in `game.ts` for now.

Why not move the 69 run-state variables into one `RunState` object first: that rewrites every reference in the file in one commit, and the suite cannot show a rename like that is safe. Doing it per module keeps each commit small and `npm test` meaningful. A shared `RunState` is a good *second* phase once three or four modules exist and the real read/write sets are known.

## 4. Order (build stays green after every step)

**Correction after module 2 was attempted.** The "foreign state touched" column in section 2 counts only mutable `let` state. A region also needs the closure's objects and effect callbacks (`audio`, `hud`, `particles`, `floatAt`, `gainShards` and so on). Counting every closure declaration a region uses gives the real dependency count:

| Region | Lines | Foreign declarations used | of which `let` |
|---|---|---|---|
| dialogue-fns | 36 | 5 | 3 |
| menus | 21 | 16 | 7 |
| arena | 120 | 20 | 9 |
| gear-rewards | 106 | 22 | 9 |
| lore-npc | 67 | 22 | 10 |
| verbs-cast | 91 | 29 | 11 |
| api-setters | 156 | 29 | 12 |
| shop-fns | 92 | 33 | 19 |
| modals | 184 | 37 | 18 |
| map-travel | 275 | 37 | 24 |
| quest-story | 193 | 43 | 19 |
| hud-helpers | 140 | 46 | 29 |

A subagent asked to move gear-rewards stopped and reported about 28 deps entries (6 of them writes to reassigned state), and made no edit. That is the card's "if the doc is wrong, comment and stop" rule working. The finding stands: only the smallest regions are cheap before a shared `RunState` exists, and a region that needs 20+ deps entries is a sign the state, not the code, is what has to move first.

Revised order:

1. **blocks-collision** (done, `src/systems/blocks.ts`, 11 deps): `activeSolids`, `blockBoxes`, `plateDown`, `slideBlocks`, `tryPush`, `resolveBlocks`.
2. **dialogue-fns** (5 foreign declarations): `pumpDialogue`, `queueDialogue`, `queueScript`, `waitForDialogue`.
3. **arena** (20, allowed because the region is self-contained and the deps are mostly reads): `removeArenaTelegraph`, `resetArena`, `currentSetPiece`, `queueArenaWave`, `handleArenaEvents`, `updateArena`.
4. After a shared `RunState` object holds `save`, `extra`, `ownedRelics`, `gearMarkers`, `relicMarkers`, `sideHudDirty`, `meta` and `verbs`, eight modules follow. Seven of the eight have landed (card #110): `gear-rewards`, `lore-npc`, `verbs-cast`, `api-setters`, `shop-fns`, `modals`, `map-travel`. Remaining: `quest-story`.
5. After that: `run-lifecycle`, `combat`, `enter-area`, `sim`, `sync-render`, `frame-loop`, `ending`, `hud-helpers`.

Each module lands as one commit that moves code without editing it, and the card's test rule applies to every commit: `npm test`, `typecheck`, `build` and `check:boundaries` pass at that commit.

## 5. The shared RunState

Card #110. The state §4 step 4 names is eight declarations in the `createGame` closure; five of them are reassigned `let`s, which is why a module cannot simply receive them.

| Field | Closure declaration | Kind |
|---|---|---|
| `save` | `let save: CodexSave` | reassigned |
| `extra` | `let extra: ExtraSave` | reassigned |
| `ownedRelics` | `let ownedRelics: RelicId[]` | reassigned |
| `gearMarkers` | `let gearMarkers: GearMarker[]` | reassigned |
| `relicMarkers` | `let relicMarkers: {…}[]` | reassigned |
| `sideHudDirty` | `let sideHudDirty: boolean` | reassigned |
| `meta` | `const meta: MetaState` | mutated in place (`meta.gear = …`) |
| `verbs` | `const verbs: Set<Verb>` | mutated in place |

**Shape.** `RunState` (in `src/systems/runstate.ts`) is an interface with exactly those eight properties, nothing else. It is a view over the closure, not a second copy: `createGame` builds one `run` object whose `save`, `extra`, `ownedRelics`, `gearMarkers`, `relicMarkers` and `sideHudDirty` are accessor properties (`get`/`set`) that read and write the existing `let`s, and whose `meta` and `verbs` are the existing objects.

**What stays in the closure.** The `let`s themselves, and every other declaration (`player`, `room`, `areaId`, `arena`, `modalMode`, `buildStats`, the three.js objects, `audio`, `hud`, `particles`). The 210 existing `game.ts` references to these eight names are not rewritten, so game.ts code that has not moved is untouched and each move stays line-for-line except for the named `run.` prefix inside the moved code.

**How modules reach it.** Each `XDeps` takes one `run: RunState` entry, not eight getter/setter pairs: the pairs are what made gear-rewards cost about 28 entries, and one object makes the cost one entry however many fields a module uses. Effects and the non-RunState state a module needs (`player`, `room`, `syncBuild`, `hud`) stay as individual deps, the `ArenaDeps` way. Because the fields are accessors, a module must read `run.extra` at the point of use and never cache it in a local across a call that can reassign it.

**Open for the owners.** Turning the accessors into plain fields (and deleting the `let`s) is the real RunState and a 210-line rewrite; it is deliberately not part of this card.

## 6. Boundary rules (as code in `scripts/check-boundaries.mjs`)

- New folder src/systems (proposed, not created yet), new layer **`systems`**: may import `systems`, `mixed`, `render`, `platform`, `ui`, `ports`, `core`, `content`. **It may not import `app`**, so no system can import `game.ts`. `app` may import `systems`.
- A per-file ceiling table, the same ratchet idea as `DEBT`: `game.ts` has a maximum line count that only ever goes down, and each system file has its own cap, so none can quietly regrow.
- No `import type` from `game.ts` either. Shared types a system needs go in a types file inside that folder.

## 7. Line target (proposed, for the owners to confirm)

Honest numbers: blocks-collision took `game.ts` from 4,750 to 4,662 lines. Dialogue (36 lines) and arena (about 120) will take roughly another 100 to 130 out, so **this card ends near 4,500 lines with three modules**, not 3,700. I wrongly estimated 3,700 earlier by adding up regions that turned out to be too coupled to move yet.

**End target: at most 2,000 lines**, with the loop, `sim`, `sync` and `run-lifecycle` inside. Reaching it needs the shared `RunState` (step 4) and the later cards (step 5). The ceiling in `scripts/check-boundaries.mjs` only moves down, after each landed module.

## 8. What I have not decided

- Whether the layer is called `systems` (my pick) or `game`. Only the owners should rename it.
- Subagents: the owner approved them for the module moves in the dev channel. Each one gets exactly one module, may not commit or push, and I re-run all gates myself before committing.
- Behaviour proof is the existing suite (368 tests at the last run) plus the e2e hook. I have not run the browser e2e path.
