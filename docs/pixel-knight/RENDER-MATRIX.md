# Render matrix (card #78 WEB-B)

The game can render through WebGPU (the default) or WebGL2 (`?gl=1`), at four quality tiers. This page records a pass/fail cell for each of those eight combinations: does the page boot, did the requested backend actually run, were there console errors, was the first frame fast enough, what did a fixed encounter cost per frame, and did the HD-2D grade actually change the frame? Pipeline structure is in [ARCHITECTURE.md](ARCHITECTURE.md); the cost of each post pass is in [POST-BUDGET.md](POST-BUDGET.md).

## How to run

The driver needs a Chrome binary and, on a machine without a display, `xvfb-run`. It has no npm dependency.

```sh
PK_CHROME=<chrome-binary> xvfb-run -a node scripts/render-matrix/run.mjs --write-doc
```

Options:

- `--out <dir>` writes the screenshots and `matrix.json` there. Default: the `render-matrix` folder next to this page.
- `--frames <n>` is how many requestAnimationFrame deltas are collected per cell. Default 120.
- `--port <n>` is the Vite dev server port. Default 5174.
- `--cdp-port <n>` is the base Chrome DevTools port; cell *i* uses base + *i*. Default 9300.
- `--write-doc` rewrites the table between the markers below.

Each cell gets a new Chrome on a fresh temporary profile. Before the page loads, the driver writes the quality tier and the `hd2d` grade into the stored options key, navigates to the game with `?e2e=1` (plus `&gl=1` for WebGL2), starts an adventure, skips the introduction, teleports to the fixed `forge` encounter, waits 30 frames, then samples `--frames` frame deltas. It screenshots the HD-2D frame, cycles the game's own grade key to `clean`, screenshots again, and saves `matrix.json` with the judged cells and the machine name.

## Columns and thresholds

| Column | Meaning | Threshold |
|---|---|---|
| boots | The page reached `window.__pk` and two animation frames within 60 s | must boot |
| backend used | `window.__pk.snap().backend` | must equal the requested backend; a WebGPU request that fell back to WebGL2 fails with `fell back to WebGL2` |
| console errors | Number of captured console errors and page exceptions | at most 0 |
| first frame ms | Time from just before navigation until the hook exists and two frames have run | under 3000 ms |
| frame ms median / p95 | Frame deltas in the fixed forge encounter | reported, not thresholded |
| HD-2D applied | Share of pixels whose RGB differs by more than 8 in any channel between the `hd2d` and `clean` screenshots | at least 2% |
| result | PASS when every check passes, otherwise FAIL with the failed reasons | all checks |

## Software-rasteriser caveat

The driver runs Chrome with SwiftShader when no GPU is available. Every frame time is a **ratio between cells on the same machine**, not a hardware prediction. A real GPU will rank the cells differently in absolute milliseconds. The pass/fail checks are about boot, errors, backend, first-frame latency and whether the grade applied; the frame columns are context only.

## Results

<!-- render-matrix:start -->
Not measured yet.
<!-- render-matrix:end -->

## Failures and cards

No run has been recorded yet. Add a row here for each failing cell, its reason from the table, and the card that will fix it. The driver only records; it does not change the game.
