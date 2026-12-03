# Browser coupling inventory — every browser, Web Audio and three.js touch in `src/`

Card #96 (SUB-2). An **inventory, not a verdict**: nothing here is fixed and nothing is graded. It is the input for PORT (#73), which decides which of these touches are already behind a port and which are leaks. Each row is one matching line of `src/**/*.ts` with its `file:line`, the layer assigned by [`scripts/check-boundaries.mjs`](../../scripts/check-boundaries.mjs), and whether the touch sits inside a port implementation.

Taken on `claude/96-browser-coupling-inventory` at `origin/main` = `2c367d3`. `src/` holds **90** `.ts` files; the union below matches **401** lines.

## The headline

- **`core` and `content` are clean: 0 touches.** Every pure-layer file in the repo is already free of DOM, storage, clock, audio, three.js and GPU names. Nothing in the engine-neutral half of the codebase blocks a port.
- **375 of 401 rows are port-outside**, and **285 of those are in the `ui` layer** — the DOM overlays were never routed through a port, which is expected (they are HTML by definition) but is the bulk of the work.
- **`platform` is 100% port-inside** (25 rows, 0 outside): `audio.ts`, `input.ts`, `pad.ts` and `adapters/storage-local.ts` are the whole platform surface.
- **`ports/` has one hit and it is a comment** (`ports/input.ts:58`, "an `HTMLElement` satisfies it"). No port interface touches a browser API.

## How to reproduce this

Run from the repo root. **The first command is the reconciliation contract: the number of rows in this document equals its line count.**

```sh
RE='\bdocument\b|\bwindow\b|localStorage|sessionStorage|requestAnimationFrame|cancelAnimationFrame|performance\.now|AudioContext|HTMLElement|navigator|from .three|WebGL|WebGPU'
grep -rnE "$RE" src --include='*.ts' | wc -l   # = 401 rows in this doc
find src -name '*.ts' | wc -l                  # = 90 files
```

Rows are ordered by layer (`core`, `content`, `ports`, `platform`, `render`, `ui`, `mixed`, `systems`, `app`), then by file and line.

### Categories

A line can match several categories; it is still one row, and the `cat` cell lists all of them. Counts below are the number of **rows** carrying that category.

| `cat` | Pattern | Rows | Meaning |
|---|---|---|---|
| `DOM` | `\bdocument\b`, `HTMLElement` | 276 | element lookup, creation, attributes, events, document-level state |
| `WIN` | `\bwindow\b`, `navigator` | 71 | window events, viewport size, pixel ratio, gamepad, clipboard, UA |
| `STORAGE` | `localStorage`, `sessionStorage` | 6 | key-value persistence |
| `RAF` | `requestAnimationFrame`, `cancelAnimationFrame` | 4 | frame-loop scheduling |
| `PERF` | `performance\.now` | 3 | monotonic clock |
| `AUDIO` | `AudioContext` | 4 | Web Audio context and node graph |
| `THREE` | `from .three` | 25 | a `three`, `three/webgpu` or `three/tsl` import |
| `GL` | `WebGL`, `WebGPU` | 18 | GPU backend names, detection, fallback |

### The `where` column

| Value | Rule | Rows |
|---|---|---|
| `inside` | the file is on the platform side of a port — layer `platform`, plus `src/adapters/dom/pxurl.ts` | 25 |
| `iface` | the file is under `src/ports/` — an interface should carry no touch at all, so any row is flagged | 1 |
| `outside` | everything else, including `render` and `ui` files other than `adapters/dom/pxurl.ts` | 375 |

`outside` records **where the touch is**, not that it is wrong. Several are legitimately layer-local (a `render` file importing `three` is legal); #73 judges which are leaks.

### Precision

The regex is a grep, so it over-counts slightly. Every row is kept (reconciliation is the point) and marked: **7 rows are comment-only** (`pad.ts:2`, `particles.ts:52`, `:55`, `:69`, `:80`, `enemy.ts:1079`, `ports/input.ts:58` — the word appears in prose, not code), and **1 row is an English false positive** (`enemy.ts:1079`, "the punish *window* stays open"). That leaves **394 non-comment rows**. Three other `WIN` rows use the global without member access and are real (`audio.ts:81` `typeof window`, `game.ts:4366` and `:4424` dev/test hooks).

## `core` — 0 touches

No file in this layer matches the union. Nothing to port.

## `content` — 0 touches

No file in this layer matches the union. Nothing to port.

## `ports` — 1 row (inside 0 · iface 1 · outside 0)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `ports/input.ts:58` (comment) | `HTMLElement` | DOM | iface | a document/element surface (lookup, create, attributes, events) |

## `platform` — 25 rows (inside 25 · iface 0 · outside 0)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `adapters/storage-local.ts:11` | `window + localStorage` | WIN STORAGE | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA); persist and read a key-value entry |
| `adapters/storage-local.ts:12` | `window + localStorage` | WIN STORAGE | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA); persist and read a key-value entry |
| `adapters/storage-local.ts:32` | `window + localStorage` | WIN STORAGE | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA); persist and read a key-value entry |
| `adapters/storage-local.ts:39` | `window + localStorage` | WIN STORAGE | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA); persist and read a key-value entry |
| `adapters/storage-local.ts:47` | `window + localStorage` | WIN STORAGE | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA); persist and read a key-value entry |
| `audio.ts:52` | `AudioContext` | AUDIO | inside | an audio backend with a node graph |
| `audio.ts:81` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `audio.ts:83` | `window + AudioContext` | WIN AUDIO | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA); an audio backend with a node graph |
| `audio.ts:85` | `AudioContext` | AUDIO | inside | an audio backend with a node graph |
| `audio.ts:194` | `AudioContext` | AUDIO | inside | an audio backend with a node graph |
| `audio.ts:543` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `audio.ts:641` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:59` | `HTMLElement` | DOM | inside | a document/element surface (lookup, create, attributes, events) |
| `input.ts:210` | `HTMLElement` | DOM | inside | a document/element surface (lookup, create, attributes, events) |
| `input.ts:212` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:229` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:230` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:234` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:253` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:257` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:260` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:266` | `navigator` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `input.ts:285` | `performance.now` | PERF | inside | a monotonic clock reading |
| `input.ts:482` | `window` | WIN | inside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `pad.ts:2` (comment) | `localStorage` | STORAGE | inside | persist and read a key-value entry |

## `render` — 40 rows (inside 0 · iface 0 · outside 40)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `assets.ts:9` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `assets.ts:37` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `assets.ts:50` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `assets.ts:61` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `assets.ts:85` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `assets.ts:102` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `assets.ts:113` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `assets.ts:177` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `billboard.ts:8` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `billboard.ts:26` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `foemodels.ts:14` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `materials.ts:10` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `materials.ts:29` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `particles.ts:12` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:13` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `particles.ts:30` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `particles.ts:52` (comment) | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:55` (comment) | `WebGL` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:64` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:69` (comment) | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:80` (comment) | `WebGPU + WebGL` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:89` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:91` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `particles.ts:108` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `post.ts:12` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `post.ts:13` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:30` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:31` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:32` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:33` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:34` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:35` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `post.ts:170` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `projectiles.ts:8` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `projectiles.ts:9` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `propkit.ts:19` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `propkit.ts:20` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `propkit.ts:21` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `vfx.ts:9` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `vfx.ts:26` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |

## `ui` — 285 rows (inside 0 · iface 0 · outside 285)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `dialogue.ts:25` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:28` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:29` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:36` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:38` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:146` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:231` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:375` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `dialogue.ts:400` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:401` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `dialogue.ts:408` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `dialogue.ts:434` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `dialogue.ts:435` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:190` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:194` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:195` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:209` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:210` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:213` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:221` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:232` | `document + HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:282` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:325` | `cancelAnimationFrame` | RAF | outside | schedule and cancel a frame callback |
| `endscreens.ts:362` | `requestAnimationFrame` | RAF | outside | schedule and cancel a frame callback |
| `endscreens.ts:369` | `requestAnimationFrame` | RAF | outside | schedule and cancel a frame callback |
| `endscreens.ts:376` | `cancelAnimationFrame` | RAF | outside | schedule and cancel a frame callback |
| `endscreens.ts:409` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:410` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:412` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:420` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:421` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:423` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:502` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:684` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `endscreens.ts:702` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `endscreens.ts:721` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:164` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:165` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:168` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:171` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:178` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:179` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:180` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:181` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:182` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:183` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:184` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:185` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:186` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:187` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:188` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:189` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:190` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:191` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:192` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:193` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:194` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:195` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:196` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:197` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:198` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:199` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:200` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:201` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:202` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:203` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:204` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:205` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:206` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:207` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:208` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:209` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:210` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:211` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:212` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:213` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:214` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:215` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:216` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:217` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:218` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:219` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:220` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:221` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:222` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:223` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:224` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:225` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:226` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:227` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:228` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:229` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:230` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:231` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:232` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:233` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:234` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:235` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:236` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:237` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:238` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:239` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:240` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:241` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:242` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:246` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:247` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:248` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:249` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:250` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:262` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:267` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:307` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:311` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:315` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:319` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:353` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:357` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:358` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:365` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:378` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:415` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:420` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:426` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:427` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:435` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:438` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:442` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:444` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:446` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:455` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:469` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:473` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:478` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:484` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:491` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:492` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:523` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:531` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:533` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:534` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:535` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:537` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:542` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:543` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:556` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:560` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:561` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:564` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:565` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:586` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:588` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:595` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:602` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:605` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:608` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:623` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:632` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:652` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:664` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:723` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:737` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:759` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:763` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:774` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:777` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:788` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:789` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:793` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:798` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:800` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:806` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:810` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:835` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:836` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:879` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:887` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:925` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:928` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1015` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1033` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1037` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1043` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:1053` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1058` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1062` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1064` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1102` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1103` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1104` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1105` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `hud.ts:1108` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:1109` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:1111` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:1143` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:1144` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `hud.ts:1146` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `journal.ts:53` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:54` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:57` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:63` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:66` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:70` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:71` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:106` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:162` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:182` | `document + HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:185` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:197` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:253` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `journal.ts:442` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:76` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:77` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:108` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:113` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:172` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `minimap.ts:173` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `minimap.ts:175` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:180` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:184` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `minimap.ts:279` | `performance.now` | PERF | outside | a monotonic clock reading |
| `minimap.ts:501` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `minimap.ts:515` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `qolui.ts:87` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:92` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:95` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:121` | `HTMLElement + document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:123` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:129` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:134` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:171` | `HTMLElement + document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:173` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:187` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:229` | `HTMLElement + document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:231` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:240` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `qolui.ts:244` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:77` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:81` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:82` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:94` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:95` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:256` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:261` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:272` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:278` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:291` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:415` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:424` | `document + HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:464` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:465` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:477` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:499` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:528` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:529` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:561` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:591` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:621` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:627` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:658` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:688` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:798` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:799` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:808` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `settingsui.ts:835` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:28` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:32` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:33` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:41` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:42` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:45` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:50` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:155` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:172` | `HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:237` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:245` | `document + HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:253` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:271` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:323` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:335` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `shopui.ts:336` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `shopui.ts:337` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `shopui.ts:383` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:396` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `shopui.ts:405` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |

## `mixed` — 2 rows (inside 0 · iface 0 · outside 2)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `enemy.ts:1079` (comment) | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `rooms.ts:16` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |

## `systems` — 1 row (inside 0 · iface 0 · outside 1)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `systems/arena.ts:13` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |

## `app` — 47 rows (inside 0 · iface 0 · outside 47)

| file:line | touch | cat | where | what an adapter must provide |
|---|---|---|---|---|
| `game.ts:22` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `game.ts:23` | `three (import)` | THREE | outside | a renderer/scene/geometry binding |
| `game.ts:252` | `WebGPU + WebGL` | GL | outside | a GPU device or context with backend detection |
| `game.ts:262` | `WebGPU + WebGL` | GL | outside | a GPU device or context with backend detection |
| `game.ts:263` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:264` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:269` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:272` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `game.ts:273` | `WebGPU + WebGL` | GL | outside | a GPU device or context with backend detection |
| `game.ts:274` | `WebGPU + WebGL` | GL | outside | a GPU device or context with backend detection |
| `game.ts:330` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:385` | `WebGPU` | GL | outside | a GPU device or context with backend detection |
| `game.ts:603` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:610` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:631` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:822` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:823` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:947` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:1030` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:1031` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:1032` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:1105` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:1151` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:1192` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:1197` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:1203` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:1243` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:1371` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:1372` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:1490` | `document + HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:2469` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:2470` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:2471` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:3420` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:3666` | `performance.now` | PERF | outside | a monotonic clock reading |
| `game.ts:3716` | `document + HTMLElement` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:3720` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:4366` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:4385` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:4390` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:4395` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:4403` | `document` | DOM | outside | a document/element surface (lookup, create, attributes, events) |
| `game.ts:4410` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:4411` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:4413` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:4415` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |
| `game.ts:4424` | `window` | WIN | outside | a window/viewport surface (size, pixel ratio, events, gamepad, UA) |

## Totals

| Layer | Rows | Inside | Iface | Outside |
|---|---|---|---|---|
| `core` | 0 | 0 | 0 | 0 |
| `content` | 0 | 0 | 0 | 0 |
| `ports` | 1 | 0 | 1 | 0 |
| `platform` | 25 | 25 | 0 | 0 |
| `render` | 40 | 0 | 0 | 40 |
| `ui` | 285 | 0 | 0 | 285 |
| `mixed` | 2 | 0 | 0 | 2 |
| `systems` | 1 | 0 | 0 | 1 |
| `app` | 47 | 0 | 0 | 47 |
| **total** | **401** | **25** | **1** | **375** |

## Files with the most touches

| File | Layer | Rows |
|---|---|---|
| `hud.ts` | `ui` | 161 |
| `game.ts` | `app` | 47 |
| `settingsui.ts` | `ui` | 28 |
| `endscreens.ts` | `ui` | 23 |
| `shopui.ts` | `ui` | 20 |
| `journal.ts` | `ui` | 14 |
| `qolui.ts` | `ui` | 14 |
| `dialogue.ts` | `ui` | 13 |
| `input.ts` | `platform` | 12 |
| `minimap.ts` | `ui` | 12 |
| `particles.ts` | `render` | 11 |
| `post.ts` | `render` | 9 |
| `assets.ts` | `render` | 8 |
| `audio.ts` | `platform` | 7 |
| `adapters/storage-local.ts` | `platform` | 5 |

`src/hud.ts` alone is 40.1% of every touch in the repo — it is a 161-row DOM file and the single largest porting item. `src/game.ts` (app, 47 rows) is next; both are named in [PORT-AUDIT.md](./PORT-AUDIT.md).

## Port-outside by layer

The rows that sit outside any port implementation, which is the set #73 has to triage.

| Layer | Outside rows | Note |
|---|---|---|
| `core` | 0 | pure layer — any row would be a defect |
| `content` | 0 | pure layer — any row would be a defect |
| `ports` | 0 | interfaces — should carry no touch |
| `platform` | 0 | all inside: this is the platform surface itself |
| `render` | 40 | three.js and GPU work; legal here, but a Godot/Unity port rewrites it |
| `ui` | 285 | DOM overlays; HTML by definition, so the port is a UI toolkit swap, not a shim |
| `mixed` | 2 | `enemy.ts`/`rooms.ts` still fuse model and view (#113 splits the foe half) |
| `systems` | 1 | one type-only `three` import in `systems/arena.ts:13` |
| `app` | 47 | `game.ts` is the composition root; its 47 rows are the wiring PORT wants to move behind ports |

## What this does not say

It does not rank the leaks, does not say which are worth fixing, and does not propose a port API. That is [#73 PORT-AUDIT.md](./PORT-AUDIT.md) and the PORT cards #114/#115. This document exists so those cards do not have to re-grep.

Card: #96 · feeds: #73 · layer rules: [MODULARITY.md](./MODULARITY.md)
