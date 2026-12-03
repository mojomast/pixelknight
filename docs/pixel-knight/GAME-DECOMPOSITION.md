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
| dialogue-fns | 95 | 10 | queue, drain, script playback |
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

1. **blocks-collision** (6 foreign refs, read-only apart from `slideBlocks`): `activeSolids`, `blockBoxes`, `plateDown`, `slideBlocks`, `tryPush`, `resolveBlocks`. Needs getters for `room`, `roomCleared`, `roomRewardClaimed`, `areaId`, `entryDir`, `arena`.
2. **gear-rewards** (9): `grantVerb`, `grantWorldGear`, `placeRelicPickup`, `grantPlacedRelic`, `grantRewardItem`, `grantSideReward`, `advanceSide`.
3. **arena** (9): `removeArenaTelegraph`, `resetArena`, `currentSetPiece`, `queueArenaWave`, `handleArenaEvents`, `updateArena`.
4. Then, if the first three hold: `dialogue-fns`, `lore-npc`, `verbs-cast`, `api-setters`, `modals`, `shop-fns`, `map-travel`.
5. Left for follow-up cards, each needing the shared `RunState` first: `run-lifecycle`, `combat`, `enter-area`, `sim`, `sync-render`, `frame-loop`, `ending`.

Each module lands as one commit that moves code without editing it, and the card's test rule applies to every commit: `npm test`, `typecheck`, `build` and `check:boundaries` pass at that commit.

## 5. Boundary rules (as code in `scripts/check-boundaries.mjs`)

- New folder src/systems (proposed, not created yet), new layer **`systems`**: may import `systems`, `mixed`, `render`, `platform`, `ui`, `ports`, `core`, `content`. **It may not import `app`**, so no system can import `game.ts`. `app` may import `systems`.
- A per-file ceiling table, the same ratchet idea as `DEBT`: `game.ts` has a maximum line count that only ever goes down, and each system file has its own cap, so none can quietly regrow.
- No `import type` from `game.ts` either. Shared types a system needs go in a types file inside that folder.

## 6. Line target (proposed, for the owners to confirm)

`game.ts` goes from **4,750 to at most 2,000 lines** after the first four to seven modules, with the loop, `sim`, `sync` and `run-lifecycle` still inside. The regions in step 4 above add up to about 1,100 lines, which would put `game.ts` near 3,600; the further drop to 2,000 needs the follow-up cards in step 5 and the `RunState` extraction. I would state 2,000 as the end target and 3,700 as the target for this card.

## 7. What I have not decided

- Whether the layer is called `systems` (my pick) or `game`. Only the owners should rename it.
- Whether to spawn subagents for the module moves. The card suggests it. I am doing the work inline unless the owner says otherwise.
- Behaviour proof is the existing suite (291 tests at the last run) plus the e2e hook. I have not run the browser e2e path.
