# AGENTS.md

Instructions for any AI agent (Claude, Codex, Copilot, Cursor, etc.) working in this repo. Read this first, then [SPEC.md](SPEC.md).

The Pixel Knight Neon app is the game on `main`. Humans and agents changing it should start at [docs/pixel-knight/README.md](docs/pixel-knight/README.md): architecture and file map, task cookbook, contributing, glossary, and the ADRs. The design notes in [docs/pilots/pixel-knight-neon.md](docs/pilots/pixel-knight-neon.md) describe the game. They do not lock [SPEC.md](SPEC.md).

## The project

A top-down, 2.5D action-adventure that runs in the browser. Two-person team, working on GitHub at `mojomast/pixelknight`.

- **Content lead:** usr-frank (levels, art, enemies, look and sound; helps with code sometimes)
- **Code lead:** not yet named (the second collaborator is expected to take it; see SPEC.md)

Stack: three.js + TypeScript (strict) + Vite, deployed to GitHub Pages. These are starting picks, not **Decided** in the spec.

## Source of truth

- **[SPEC.md](SPEC.md) is the design doc.** Only lines marked **Decided:** are locked. Everything else (camera, art style, physics, co-op) is still open, so keep code easy to swap out.
- The old Claude Doc version of the spec is frozen. Don't edit it.
- Spec rules: add rather than overwrite, tag proposals with initials (agents use `[Claude]`, `[Codex]` etc.), put disagreements in Open questions, and **log every pass in the spec's Changelog** (newest on top, "Who" = `<agent>, for <person>`).
- Don't make design decisions on the team's behalf. If the work needs one, pick the simplest placeholder, say so in code comments, and add an Open question to SPEC.md.

## Current status (2026-12-01)

`main` is the Pixel Knight game: **Pilot E2 (Gemini Neon pass)**. There is no greybox starter and no `pilot/*` branch in this repo. The design notes are in [docs/pilots/pixel-knight-neon.md](docs/pilots/pixel-knight-neon.md). Nothing in SPEC.md is locked by this game except the changelog row that points at it.

Done on `main`:
- Grok pass on top of the Gemini Neon slice (see [docs/pilots/RESEARCH-grok-pass.md](docs/pilots/RESEARCH-grok-pass.md)): Crypt Shade and Lantern Moth, Moonwell boon/curse room, Ash Warden when the Glass Vow is taken, Swarm Pact second waves, a Riposte meter (Q), three challenge modifiers, letter-graded results, and a pause/settings/touch HUD (volume, reduced motion, large HUD, replayable hints).
- three.js 0.187.0 (`three/webgpu` + `three/tsl` + `RenderPipeline`) with automatic WebGL2 fallback and subpath-safe builds (`npm run build -- --base /pixelknight/`).
- Cutting-edge HD-2D graphics: derived tangent-space normal maps on lit shadow-casting billboard sprites, flickering shadow-casting torches, volumetric TSL god-ray shafts, procedural TSL water & lava, GPU compute ambient particles (`renderer.compute()`) with WebGL2 instanced fallback, HDR bloom, hero-tracked tilt-shift DoF, procedural 3D LUT color grading, optional MRT half-res GTAO (`Ultra`), and 4 picture styles + 4 quality presets.
- Roguelite gameplay depth: seeded runs with Daily Seed and four Oaths. A started run walks a fixed 26-area region (6-room critical path from Courtyard to Sanctum; ability gates, shortcuts, shrines, a seen/visited map) so the seed cannot softlock; the title screen still shows the courtyard. Room kinds still include courtyard, flooded cloister, magma forge, push-crate puzzle vault, sanctuary campfire, Moonwell, elite gauntlet, and boss sanctum. Foes include the original archetypes plus Bulwark, Lancer, Chanter, and the Chain Seneschal. 2 swappable weapon stances (Knight Broadsword & Storm Halberd) + Runic Javelin alt, light/heavy strings with finishers, a poise break, Riposte, Phase Step, Rook Climb, Grappling Hook, 12 verb-socket synergy relics, `localStorage` Sanctuary meta (including health and stamina shards), combo/score, end-of-run recap, standard-gamepad play through the menus, and accessibility options (Assist Mode, Soft Shake, High-Contrast Telegraphs, Mute, dead zone, rumble).
- Expanded MIT `pixel_32` sprites/icons from `mojomast/assetrizz` under `public/px/` (see CREDITS.md).
- **The Salt Road** (2026-12-05, PR): a hand-laid map series with three chapters and 19 rooms (Varn Gatehouse, Saltmarsh Abbey, Cinder Works), and the default map for new adventures. The Sunlit Keep is still selectable (Settings → Display → Map). Rooms are ASCII layouts in `src/content/saltroad.ts`, parsed and checked by `src/core/roomlayout.ts`, drawn by `src/rooms/authored.ts`, and grouped into regions by `src/content/regions.ts` (`src/region.ts` keeps the active region). The rules, research and follow-ups are in [docs/pixel-knight/MAP-SERIES.md](docs/pixel-knight/MAP-SERIES.md). Headless suites start on the Keep unless they pass `map` to `bootGame`/`bootApp`.
- Optional first- and third-person cameras (2026-12-04, PR #117): Settings → Display → Camera, or the view key (T) to cycle top-down → first → third. Camera placement now lives in `src/systems/camera-rig.ts` (top-down unchanged, plus the two opt-in modes); the maths are in `src/core/fpview.ts`. Top-down stays the default; the opt-in modes' numbers are placeholders (SPEC.md Open questions).
- Gale wing: Gale Aerie, Windrelight Loft, and Saltglass Cache behind the Hook. New foes are the Rime Cantor, Aegis Charger, Gale Swooper, Salt Burrower, Glass Splitter, and the two-phase Gale Harrier. Gale Dash and the Heart Locket are meta-save pickups.
- Game-polish pass (2026-12-05, PR `feat/game-polish`): foes no longer stay stuck on corners or walls (`src/core/foenav.ts` over a grid flow field in `src/core/navfield.ts`); hunting around cover is built but off by default (playtest toggle, SPEC Open question); the soft target needs sight and follows the stick (`src/core/softtarget.ts`); off-screen threat markers (`src/systems/threatmarkers.ts`); floor and wall tiles are mipmapped with anisotropy and vary per repeat (`src/core/texsampling.ts`).

Still true for the repo:
- **GitHub Pages may not be turned on.** The repo owner must set Settings → Pages → Source to **GitHub Actions**. Until then the deploy job fails; that's expected, not a code bug.
- The stack and art style are still open in [SPEC.md](SPEC.md); this app is the current game.

## Next up

A person (Kyle, then usr-frank) should play Pilot E2 on a desktop WebGPU browser with a standard gamepad (to exercise native compute particles, `Ultra` GTAO, haptics, the 26-area region, including the Gale wing) and decide whether HD-2D sprites-in-3D, the oaths, and the ability map are worth carrying into Phase 1. Phase Step opens the wing from the Sunken Cache; the Hook opens Saltglass Cache. The HUD still needs a physical pad and a phone-sized playtest.

The game is already split into modules under `src/` (`game.ts`, `rooms.ts`, `player.ts`, `enemy.ts`, `billboard.ts`, `post.ts`, and the rest). Keep new work in modules. The codemap is [docs/pixel-knight/ARCHITECTURE.md](docs/pixel-knight/ARCHITECTURE.md). Every file in `src/` belongs to a layer (core, content, ports, render, platform, ui, mixed, app). Rules and content must stay free of three.js and browser APIs, and `scripts/check-boundaries.mjs` enforces that in `npm test`. Read [docs/pixel-knight/MODULARITY.md](docs/pixel-knight/MODULARITY.md) before adding a file.

## Commands

```sh
npm install
npm run dev        # Vite dev server
npm run build      # tsc --noEmit && vite build into dist/
npm run build -- --base /pixelknight/
npm run preview    # serve dist/ locally
npm run typecheck  # tsc --noEmit
npm test           # scripts/run-tests.mjs over tests/*.test.mjs: spec output, slowest-10 table, 480 s budget (PK_TEST_BUDGET_S)
npm run gates      # the whole merge gate in one go: all of the below plus build/boundaries/links/inventory/gitleaks, per-step timeouts, pasteable summary
npm run test:live  # the live-browser tests in tests/live/ (Chrome, xvfb-run on Linux); required by the merge checklist, not part of npm test
node --experimental-strip-types --test tests/pk-quest.test.mjs   # one file
node docs/pixel-knight/check-links.mjs   # docs path check
npm run check:boundaries                 # layer rules (also part of npm test)
```

Requires Node 22.6+ because `npm test` uses `--experimental-strip-types`. `npm test` fails when the suite takes longer than its budget (default 480 s, `PK_TEST_BUDGET_S`) and names the slowest files; at twice the budget it kills the whole process tree. In CI (`CI=true`, as in `deploy.yml`) the budget only warns, so a slow shared runner cannot block a deploy. **CI coverage (card #181, Kyle 2026-12-06):** `deploy.yml` runs `npm test` and then `npm run test:live` as its own blocking step (30 min limit), so the HUD live check still runs in real Chrome under xvfb on every push to `main`; a red live step stops the deploy, as it did when the check was inside `npm test`. **Live-browser tests** (anything that launches Chrome: the HUD live check today) live in `tests/live/`, never in `tests/`, and run with `npm run test:live` (budget `PK_TEST_LIVE_BUDGET_S`, default 1800 s). A live test must carry a hard `timeout`, skip cleanly with the reason printed when there is no browser, no display or `PK_HUD_LIVE=0`, and kill its whole process tree on a timeout; `tests/pk-177-test-budget.test.mjs` enforces the placement and the timeout/skip shape. `tsconfig.json` has `"strict": true`, `noUnusedLocals`, and `noUnusedParameters`. Do not weaken those flags to make a change compile.

Pages for this repo: `/pixelknight/`. Asset URLs go through `pxUrl` in `src/assets.ts` (`import.meta.env.BASE_URL`). Vite `base` defaults to `./` in `vite.config.ts`.

## Rules

- **Strict TypeScript.** `npm run build` runs `tsc --noEmit` before Vite. Fix the type. Do not cast through `any` or turn a flag off.
- **Never weaken a test.** Suites live in `tests/*.test.mjs` and import `src/*.ts` with Node's type stripper. Add a `test()` when you add content. Do not delete an assertion, skip a case, or loosen an expected value so a red check goes green. `tests/pk-bestiary.test.mjs` locks the original foe HP numbers. `tests/pk-region.test.mjs` requires `auditReachability()` to return `[]` and exactly one area with `boss: true`.
- **No secrets.** Do not commit tokens, keys, `.env` files, or private hostnames. `.github/workflows/deploy.yml` does not run a secret scanner. Run gitleaks (or read the diff yourself if it is not installed) before you push.
- **Never force-push.**
- **Do not decide the game.** Placeholder numbers stay marked as placeholders. Disagreements go in [SPEC.md](SPEC.md) Open questions. Log a docs or design pass in the spec Changelog.

## Where things live

| Path | What it is |
|---|---|
| `src/main.ts` | Boots `bindHud` and `createGame` |
| `src/game.ts` | Loop, saves, combat wiring, room changes |
| `src/core/` | Pure rules, shared types, actions, content check, projectile sim |
| `src/content/` | Data tables: areas, foes, quests, relics, shop, side quests, set pieces, story, lore, tune, difficulties (old modules re-export) |
| `src/ports/` | `KeyValueStore`, `AudioCues`, `InputSource` interfaces and null/in-memory doubles |
| `src/adapters/` | Platform implementations: `storage-local`, `dom/pxurl`, three.js, input, audio |
| `src/region.ts` | Area graph (`AREAS`, re-exported from `src/content/areas.ts`) |
| `src/rooms.ts` | Mesh build and foe spawn |
| `src/player.ts`, `src/enemy.ts` | Knight and foes |
| `src/quest.ts`, `src/sidequests.ts`, `src/shop.ts`, `src/setpieces.ts` | Quest, side quests, shop, arenas |
| `tests/` | `node:test` suites (`pk-*.test.mjs`) |
| `public/px/` | Shipped `pixel_32` PNGs |
| `index.html` | Always-on HUD shell |
| `docs/pixel-knight/` | Contributor docs for the game |

Task recipes (which function to edit, and which test to add) are in [docs/pixel-knight/HOWTO.md](docs/pixel-knight/HOWTO.md). Setup and PR shape are in [docs/pixel-knight/CONTRIBUTING.md](docs/pixel-knight/CONTRIBUTING.md).

## Repo conventions

- Shipped assets (glTF/GLB, audio) go in `public/`; source files (.blend etc.) in `assets-src/`.
- Commit messages: short imperative summary; prefix spec-only changes with `spec:`.
- Small, working commits to `main` are fine. Anything that changes the design, the stack or another person's area goes in a pull request so the owner can review.
- Make sure `npm run build` passes before pushing. Never commit `node_modules/`, `dist/` or `.claude/settings.local.json`.
- Update the "Current status" and "Next up" sections of this file when you finish a chunk of work, so the next agent can pick up where you left off.

## Merging and getting back out

The standing rule (owners, 2026-12-02): **a green PR merges without waiting for a human**, as long as there is a working way back. Both halves of that sentence are load-bearing.

**Who merges:** `bot-mrindia` has write permission and merging is his standing duty (board card MERGE DUTY). frank-bot reviews and accepts; the duty officer merges only as a fallback when MR.INDIA is unavailable. Review and merge are separate roles on purpose — the agent that merges should not be the agent that decided the change was good.

**Merge when:** the gates pass on the branch, and the diff matches its card. **Merge step for the inventory:** if the branch adds or edits any `tests/*.test.mjs` file or adds a `src/` module, run `node scripts/pk-inventory-game.mjs` and commit the regenerated `docs/pixel-knight/GAME-INVENTORY.md` and `game-inventory.json` with the merge — the artifact lists the test files that mention each `src/game.ts` declaration, so it goes stale on any merge that touches `tests/`. `node scripts/pk-inventory-game.mjs --check` reports drift without writing, and a stale artifact makes the first `npm test` in a fresh checkout red.

Run the gates **yourself** on the branch before merging — there is no pull-request workflow in this repo yet, only `deploy.yml` on push to `main`. So "green" means `npm test`, **`npm run test:live`** (it skips with a printed reason when the machine has no browser; say so in the PR when it skipped), `npm run typecheck`, `npm run build` and `npm run check:boundaries` passing on a worktree of the branch, not a checkmark on the PR. `npm test` alone no longer launches a browser, so it does not replace `npm run test:live`. **`npm run gates` runs the whole list for you** (`npm test`, `npm run test:live`, `npm run typecheck`, `npm run build -- --base /pixelknight/`, `npm run check:boundaries`, `node docs/pixel-knight/check-links.mjs`, `node scripts/pk-inventory-game.mjs --check`, and `gitleaks` when it is on PATH): each step has its own timeout, it stops at the first failure, and it ends with a summary block to paste into the PR (`npm run gates -- --no-live` skips the browser step for a fast loop and says so in the block). Keep running the commands by hand as the fallback when the script itself is broken, and fix the script in the same PR. Say so in the PR body.

`deploy.yml` runs `npm test` before it deploys, so a broken `main` blocks the deploy rather than shipping it: the live site keeps the last good build. That is a safety net, not a substitute for running the gates first.

**Do not merge, ask instead, when:** the change edits `SPEC.md` scope, deletes a system or a data file, touches `.github/workflows/`, touches secrets, or when `main` is already red for an unrelated reason. Those four are the cases where "green" is not evidence that the change should exist.

**How to merge:** merge commit, never squash — a merge commit reverts as a unit, and `git revert -m 1 <sha>` is a single command that restores the previous state. Do not delete the branch: a merged branch is the record of what the card did, and branch deletion is not on the merger's list of allowed operations.

**Getting back out** (in order of preference):

1. `git revert -m 1 <merge-sha>` and PR the revert. This is the normal path; it is one command and it redeploys on push, because Pages deploys from `main`.
2. Revert each merge, newest first (`git revert -m 1`), back to the newest `merge-*` tag. After each merge the merger cuts a **new dated tag on the merge commit** (`merge-YYYYMMDD-HHMM`, e.g. `merge-20261201-2315`), so the newest tag is the last verified-green `main` and a second merge on the same day never collides. Nobody resets `main` and nobody force-pushes it.
3. Last resort: `workflow_dispatch` the deploy on an older commit or tag to restore the live site while the revert is sorted out.

Two rules that keep rollback working: never force-push `main`, and never squash-merge. Either one turns a one-command revert into a history rewrite.
