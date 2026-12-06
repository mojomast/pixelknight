# Pixel Knight Neon docs

Contributor map for the Pixel Knight game on `main`. The game is a browser metroidvania on three.js r187 (`WebGPURenderer`, WebGL2 fallback), TypeScript strict, Vite, and `node:test`. GitHub Pages serves it at `/pixelknight/`.

Nothing here locks [SPEC.md](../../SPEC.md). The design notes are [docs/pilots/pixel-knight-neon.md](../pilots/pixel-knight-neon.md).

| You want to… | Read |
|---|---|
| Run, test, and open a PR | [CONTRIBUTING.md](./CONTRIBUTING.md) |
| Find the file and function for a task | [HOWTO.md](./HOWTO.md) |
| Verify area encounters (spawns, wake order, waves) | [ENCOUNTERS.md](./ENCOUNTERS.md) |
| See how modules connect, including the engine seams | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| Know how the saves are versioned, migrated and protected, and how to bump one | [SAVE-FORMAT.md](./SAVE-FORMAT.md) |
| See how `game.ts` is to be split into systems (proposal, card #70) | [GAME-DECOMPOSITION.md](./GAME-DECOMPOSITION.md) |
| See the measured fight length against the designed intensity, and the pacing curve | [PACE-CURVE.md](./PACE-CURVE.md) |
| See every area's measured fight length against its band, with deltas (card #98) | [FIGHT-LENGTH-TABLE.md](./FIGHT-LENGTH-TABLE.md) |
| Decide which traversal verbs should replace the key-style gates (proposal, card #134) | [TRAVERSAL-PROGRESSION.md](./TRAVERSAL-PROGRESSION.md) |
| Lay out a room or a map region by hand: the Salt Road, its layout format, the rules it is checked against, and the research behind them | [MAP-SERIES.md](./MAP-SERIES.md) |
| Know what still ties the game to the browser, and how to port it | [PORT-AUDIT.md](./PORT-AUDIT.md) |
| Know which layer a file belongs to, what it may import, and how a Godot or Unity port would go | [MODULARITY.md](./MODULARITY.md) |
| See what each post-processing pass costs and the budget a new effect must fit | [POST-BUDGET.md](./POST-BUDGET.md) |
| See the WebGPU/WebGL2 × quality pass/fail matrix and its thresholds | [RENDER-MATRIX.md](./RENDER-MATRIX.md) |
| Look up a word (shard, relic, phase, climb, grapple) | [GLOSSARY.md](./GLOSSARY.md) |
| Know how oaths and the shard shop become one build system | [BUILD-SYSTEM.md](./BUILD-SYSTEM.md) |
| Know what the first chapter is: route, required Sanctuary, length | [FIRST-CHAPTER.md](./FIRST-CHAPTER.md) |
| See every persisted save key, its shape, writers, readers and orphans | [SAVE-INVENTORY.md](./SAVE-INVENTORY.md) |
| Know the save-warning behaviour and how to check a save survives a browser restart | [SAVE-RESTART.md](./SAVE-RESTART.md) |
| See why a structural choice is already in the code | [WebGPU fallback](./adr/0001-webgpu-webgl2-fallback.md), [save keys](./adr/0002-separate-save-keys.md), [area graph](./adr/0003-data-driven-areas.md), [node:test](./adr/0004-node-test-pure-modules.md), [asset URLs](./adr/0005-subpath-safe-assets.md), [layered modules](./adr/0006-layered-modules.md) |
| See why the docs are split this way | [research-docs.md](./research-docs.md) |
| Agent commands and hard rules | [AGENTS.md](../../AGENTS.md) |
| Art license | [CREDITS.md](../../CREDITS.md) |
| Make or request sprite art | [ASSET-PIPELINE.md](./ASSET-PIPELINE.md) |
| Know the first chapter's foe family | [FOE-FAMILY.md](./FOE-FAMILY.md) |
| See every browser and three.js touch in `src/`, by layer, with the port-inside/port-outside split | [BROWSER-COUPLING.md](./BROWSER-COUPLING.md) |
| See what each model tier cost per run and how often its cards came back with a fix list (measurement, card #138) | [TIER-ECONOMICS.md](./TIER-ECONOMICS.md) |

Diátaxis, in this folder: contributing is the setup path, the how-to is for a task, the architecture and glossary are the reference, the ADRs explain decisions.

Check cited paths with:

```sh
node docs/pixel-knight/check-links.mjs
```
