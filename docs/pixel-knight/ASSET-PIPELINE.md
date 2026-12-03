# Asset packet pipeline

How new or replacement sprite art gets from a request into `public/px`, and what the pipeline can and cannot do in its first version.

## 1. Scope and what v1 can and cannot do

Art stays on the assetrizz pack `pixel_32` (decision D1, 2026-12-02). Missing art is requested as a packet that an image-generation agent or the assetrizz pack can fill.

There are two spec levels:

- **v1** is a packet that replaces a PNG at an existing slot path under `public/px`. The loader `src/assets.ts` (`loadBank`) loads fixed paths, so a new path needs a code change and is not a v1 packet.
- **v2** is "staged" art: slots named `foe/<kind>/<pose or state_n>` or `player/<facing>/<state_n>`. The loader cannot consume these yet. They are validated and stored under `assets-staged/<packet>/`, not shipped.

Be clear about the current render limit: the **22** foe kinds render from 4 sheets, and each sheet is a single still pose per direction. Walk and float frames are synthesised in code. Attack, hit and death frames and per-kind sheets cannot be seen in the game until a render card changes `src/assets.ts` and `src/rooms.ts`.

This card does not change the render pipeline, commission art, spend money or replace shipped assets.

## 2. Inventory: needs against pixel_32

File counts by class in `public/px` (from `packet.mjs inventory`):

| Class | Files |
| --- | --- |
| foe | 12 |
| player | 4 |
| prop | 15 |
| tile | 9 |
| vfx | 36 |
| icon | 15 |
| portrait | 7 |
| marker | 12 |
| ui | 16 |
| **Total** | **126** |

The game has **22** foe kinds and 4 sheets. 4 kinds have their own sheet; **18** kinds share another kind's sheet.

| Kind | Sheet | Own sheet? |
| --- | --- | --- |
| `beetle` | beetle | yes |
| `skeleton` | skeleton | yes |
| `wisp` | wisp | yes |
| `golem` | golem | yes |
| `boss` | golem (warden variant) / beetle otherwise | no |
| `shade` | skeleton | no |
| `lancer` | skeleton | no |
| `hexer` | skeleton | no |
| `bulwark` | beetle | no |
| `mite` | beetle | no |
| `charger` | beetle | no |
| `splitter` | beetle | no |
| `moth` | wisp | no |
| `chanter` | wisp | no |
| `sentinel` | wisp | no |
| `caster` | wisp | no |
| `swooper` | wisp | no |
| `harrier` | wisp | no |
| `burrower` | golem | no |
| `seneschal` | golem | no |
| `gargoyle` | golem | no |
| `ashbound` | beetle | no |

`boss` uses the golem sheet only for the warden variant and the beetle sheet otherwise (see `spawnFoe` in `src/rooms.ts`).

Gaps against that base:

| Gap | Count |
| --- | --- |
| Unique foe poses (front, side, alert) for the 18 sharing kinds | **54** PNGs |
| Foe state frames (attack 4, hit 2, death 4 = 10 per kind) for 22 kinds | **220** PNGs |
| Player state frames (attack 4, dodge 3, hit 2, death 4 = 13 per facing) for 4 facings | **52** PNGs |

All three gaps are v2 (staged), because the loader cannot consume them.

There are 0 dangling references: every `icons/`, `portraits/`, `markers/`, `props/`, `tiles/` and `ui/` path named in `src/` and `index.html` exists. The test `tests/pk-m2-packet.test.mjs` enforces it.

## 3. Packet format

A packet is a folder holding `packet.json` and the PNGs it lists.

Manifest fields:

- `spec`: the number `1`.
- `packet`: the packet name, also the folder name used under `assets-staged/`.
- `license`: `MIT` or `CC0-1.0`.
- `palette`: the string `pixel_32`.
- `source`: an object with `kind`:
  - `assetrizz`: needs `pack` and a non-empty `files` array of the paths used.
  - `generated`: needs `generator`, `request` and a human `reviewer`.
  - `derived`: needs a non-empty `derivedFrom` array of the original files.
- `slots`: a map from slot id to the file name in the packet.

A slot id is the path under `public/px` without `.png`, for example `skeleton_front` or `vfx/slash_1`. The size of a slot is the size of the file it replaces. The loader anchors sprites by the bottom edge, so the art's feet or base sit on the bottom of the canvas.

Groups must be complete. A packet that touches a group supplies all of it: `knight` is 4 files, each foe sheet is 3 files, each vfx family is 4 files.

Staged (v2) slot ids follow these names:

- `foe/<kind>/<pose>` for the front, side and alert poses.
- `foe/<kind>/<state_n>` with state attack (4 frames), hit (2) or death (4).
- `player/<facing>/<state_n>` with facing front, three_quarter, side or back, and state attack (4), dodge (3), hit (2) or death (4).

Current sizes by class:

- Tiles: 32x32.
- Player and the 2 tall props: 64x96.
- Everything else: 64x64.

## 4. Requests

There are two request templates.

**(a) To assetrizz.** A plain request lists the slot ids, sizes and counts, and asks for `pixel_32` pack files by path under the MIT licence. For example: "Please supply `skeleton_front`, `skeleton_side` and `skeleton_alert`, each 64x64, from the assetrizz `pixel_32` pack. Deliver the files at the paths `public/px/skeleton_front.png`, `public/px/skeleton_side.png` and `public/px/skeleton_alert.png`. Licence: MIT."

**(b) To an image-generation agent.** Run the request command for the group and paste its output into the brief:

```sh
node --experimental-strip-types scripts/packet/packet.mjs request <group>
```

Examples of a group: `skeleton`, `knight`, `vfx/slash`, `foe/mite/attack`, `foe/mite/poses`.

Worked example, the real output for `skeleton`:

```text
# Art request: skeleton

Make pixel art in the style of the assetrizz `pixel_32` pack (hard pixel edges, no anti-aliasing, 3/4 top-down view, light from the upper left).

| slot id | size | lands as |
| --- | --- | --- |
| skeleton_front | 64x64 | replaces public/px/skeleton_front.png |
| skeleton_side | 64x64 | replaces public/px/skeleton_side.png |
| skeleton_alert | 64x64 | replaces public/px/skeleton_alert.png |

Rules (each is checked by `packet.mjs validate`, so a file that breaks one is rejected, not judged):
- PNG, 8-bit RGBA. Every pixel fully clear or fully opaque: no soft edges, no soft shadow.
- At most 24 distinct colours per file. Four corners fully clear.
- No drawn shadow, no ground patch, no text, no signature, no logo, nobody else's character.
- The feet (lowest opaque pixel) sit within 3 px of the bottom edge.
- Silhouette fills 35-75% of the canvas and at least 85% of its height.
- Frames of one sequence differ from each other by at least 10% of pixels; an alert pose differs from the front pose by at least 15%.

Deliver a folder with the PNGs and a packet.json (see docs/pixel-knight/ASSET-PIPELINE.md section 3). Set source.kind to "generated" and fill generator, request and reviewer.
```

Each request gets an id recorded in the manifest as `source.request`, and the prompt text is stored with the packet. No spending happens without owner approval.

## 5. Ingest

Validate and ingest from the repo root:

```sh
node --experimental-strip-types scripts/packet/packet.mjs validate <packetDir> [--against public/px]
node --experimental-strip-types scripts/packet/packet.mjs ingest <packetDir> [--to public/px] [--staged assets-staged]
```

Exit codes: 0 means ok, 1 means the packet failed the acceptance bar, 2 means bad usage.

Ingest validates first and writes nothing if any check fails. v1 slots land in place (default `public/px`); v2 slots land under `assets-staged/<packet>/`. The game then picks the file up with no code edit, because `loadBank` reads the same paths.

Replacing a shipped file happens only in a reviewed PR, one packet per PR.

## 6. Acceptance bar

The script answers the automatic questions; a reviewer answers the rest by looking. Thresholds are constants in `scripts/packet/check.mjs`.

| Id | Question | Answered by |
| --- | --- | --- |
| **M1** | Is `packet.json` valid JSON with `spec` = 1 and a packet name? | script |
| **M2** | Is the licence one of `MIT`, `CC0-1.0`? | script |
| **M3** | Is `source.kind` one of `assetrizz`, `generated`, `derived`? | script |
| **M4** | Does the source carry its required extra fields? `generated`: generator, request id and a human reviewer. `assetrizz`: pack and file paths. `derived`: original files. | script |
| **M5** | Is the palette field `pixel_32`? | script |
| **M6** | Does the manifest list at least one slot? | script |
| **M7** | Does the packet hold PNGs the manifest does not list? [must be No] | script |
| **M8** | Does the packet supply the whole group (knight 4 files, each foe sheet 3, each vfx family 4)? | script |
| **S1** | Does the slot replace an existing file (v1 cannot add paths), or is it a valid staged slot id (v2)? | script |
| **A1** | Is it an 8-bit PNG with an alpha channel? | script |
| **A2** | Is it exactly the target size? | script |
| **A3** | Is every pixel either fully clear or fully opaque (no soft edges, no soft shadow)? | script |
| **A4** | Tiles: at least 85% opaque. Other files: all four corners fully clear (ui, icon, portrait and marker are exempt from the corner rule). | script |
| **A5** | Does it use at most 24 distinct colours? | script |
| **A6** | Does the silhouette cover 35-75% of the canvas and at least 85% of its height? (foe and player only) | script |
| **A7** | Does the alert pose differ from the front pose in at least 15% of pixels? | script |
| **A8** | Does frame n+1 differ from frame n in at least 10% of pixels? (vfx families and staged attack, hit, death and dodge sequences) | script |
| **A9** | Does the lowest opaque pixel sit within 3 px of the bottom edge? (foe and player only) | script |
| **R1** | Is there a drawn shadow, ground patch or ellipse under the feet that is not part of the creature? [No] | reviewer |
| **R2** | Is any text, signature, watermark or logo visible? [No] | reviewer |
| **R3** | Does it show a recognisable character, logo or brand from someone else's work? [No] | reviewer |
| **R4** | Is the art a single creature or object per file, with nothing else (no second figure, no scenery, no UI) in frame? [Yes] | reviewer |
| **R5** | Is the source request id in the manifest present in the request log, with the prompt text stored? [Yes] | reviewer |

The thresholds were calibrated on the 126 shipped PNGs, and the test proves all 126 pass. Shipped maxima: 24 colours, bottom gap 2 px, fill 40-71%, alert vs front difference at least 27%, vfx frame difference at least 21%.

### Checker: scripts/check-packet.mjs

`scripts/check-packet.mjs` answers the automatic questions for one packet and names the manifest or slot field behind every failure.

```sh
node scripts/check-packet.mjs <packet.json | packetDir> [--against <dir>]
```

Pass either `packet.json` (its folder is used) or the packet folder. `--against` defaults to `public/px` under the repo root. Add `--experimental-strip-types` when the runtime cannot import the TypeScript foe list.

Exit codes: 0 means the packet passes the bar, 1 means it fails, 2 means bad usage (no argument or a path that does not exist).

Each check prints on one line, with `field=` naming what broke and an optional `[slot]`:

```text
PASS <id> field=<field> [<slot>] <question>
FAIL <id> field=<field> [<slot>] <question> -> <detail>
```

Then it prints `<n>/<m> automatic checks pass` and the reviewer questions. `packet.mjs validate` uses the same line format.

| Id | `field` |
| --- | --- |
| **M1** | `spec`; `packet` when `spec` is 1 but the packet name is missing or empty; `packet.json` when the manifest is missing or not JSON |
| **M2** | `license` |
| **M3** | `source.kind` |
| **M4** | the first missing required source field: `source.generator`, `source.request` or `source.reviewer` (generated); `source.pack` or `source.files` (assetrizz); `source.derivedFrom` (derived); `source` when it passes |
| **M5** | `palette` |
| **M6** | `slots` |
| **M7** | `files` |
| **M8** | `slots` |
| **S1** | `slots.<id>` |
| **A1** | `slots.<id>.format`; `slots.<id>` when the file is missing |
| **A2** | `slots.<id>.dimensions` |
| **A3** | `slots.<id>.alpha` |
| **A4** | `slots.<id>.fill` for tiles, `slots.<id>.corners` otherwise |
| **A5** | `slots.<id>.colours` |
| **A6** | `slots.<id>.silhouette` |
| **A7** | `slots.<id>.pose` |
| **A8** | `slots.<id>.frames` |
| **A9** | `slots.<id>.anchor` |

**Ambiguous rules.** These card #80 rules are not defined precisely by the spec; the checker does not choose an answer for them:

- (a) Atlas layout: the spec has no atlas rules for v1. A packet is single images per slot; sheets are a v2 or render-card matter.
- (b) Palette: `palette: "pixel_32"` is a label and A5 caps colours at 24, but the spec does not define the `pixel_32` colour list, so membership in a palette is not checked (see decision 5).
- (c) Frame counts are enforced only through group completeness (M8) from `scripts/packet/slots.mjs`, pending decision 2.

## 7. Round trip

One packet, `demo-skeleton-ember`, went request, packet, ingest, game.

Be honest about the generation step: it is a deterministic ember tint of the three shipped skeleton poses made by `scripts/packet/make-demo.mjs` (`source.kind` is `derived`). This card forbids commissioning art or spending money. The round trip proves the pipe, not an image model.

Steps:

1. Build the game with `npm run build`.
2. Copy `dist/` to a scratch directory.
3. Run ingest with `--to` pointing at the copy's px folder. 3 files landed.
4. Serve both builds.
5. Load the cloister area headless and screenshot.

Result: the skeletons are ember-coloured with no code edit, and `public/px` is untouched.

![Before and after](./packets/roundtrip-compare.png)

In the file `roundtrip-compare.png`, the left side is the shipped bone skeleton and the right side is the packet.

Packet files under `docs/pixel-knight/packets/demo-skeleton-ember/`:

- `packet.json`
- `skeleton_front.png`
- `skeleton_side.png`
- `skeleton_alert.png`

## 8. Decisions for the owners

1. Open a render card so v2 art can be seen. Per-kind sheets and attack, hit and death frames need changes in `src/assets.ts` and `src/rooms.ts`; until then staged art is stored, not shown. Recommendation: open the render card.
2. Confirm the frame counts per state: foe attack 4, hit 2, death 4; player attack 4, dodge 3, hit 2, death 4. They live in `scripts/packet/slots.mjs`. Recommendation: confirm them as the starting numbers.
3. The generation step of the round trip was a stand-in. Either accept that, or authorise one real image-generation request. No spend has been made. Recommendation: accept the stand-in for v1 and authorise a real request only when there is a specific gap to fill.
4. Confirm that replacing a shipped, passable asset needs its own card and reviewer sign-off, with one packet per PR. Recommendation: confirm it.
5. The palette bar is "at most 24 colours per file", calibrated on the shipped art, not an exact shared palette. Recommendation: confirm it.
