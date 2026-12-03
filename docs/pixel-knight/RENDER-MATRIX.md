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
Measured on: Chrome/158.0.8127.107 · ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)

| backend | tier | boots | backend used | console errors | first frame ms | frame ms median / p95 | HD-2D applied | result |
|---|---|---|---|---:|---:|---|---|---|
| webgpu | low | yes | WebGPU | 0 | 2613 | 600.05 / 716.6 | yes (4.7%) | PASS |
| webgpu | medium | yes | WebGPU | 0 | 5277 | 800 / 916.6 | no (1.3%) | FAIL: first frame 5277 ms, max 3000 ms; HD-2D diff 0.012667926112510495, min 0.02 |
| webgpu | high | yes | WebGPU | 0 | 5917 | 883.3 / 1000 | no (1.2%) | FAIL: first frame 5917 ms, max 3000 ms; HD-2D diff 0.012347816960537364, min 0.02 |
| webgpu | ultra | yes | WebGPU | 0 | 6115 | 899.9 / 1083.2 | no (0.1%) | FAIL: first frame 6115 ms, max 3000 ms; HD-2D diff 0.0011702350965575147, min 0.02 |
| webgl2 | low | yes | WebGL2 | 0 | 3598 | 400 / 500.1 | yes (70.8%) | FAIL: first frame 3598 ms, max 3000 ms |
| webgl2 | medium | yes | WebGL2 | 0 | 4474 | 583.3 / 699.9 | yes (57.2%) | FAIL: first frame 4474 ms, max 3000 ms |
| webgl2 | high | yes | WebGL2 | 0 | 3893 | 583.2 / 600.1 | yes (70.2%) | FAIL: first frame 3893 ms, max 3000 ms |
| webgl2 | ultra | yes | WebGL2 | 0 | 3694 | 600 / 683.4 | yes (58.1%) | FAIL: first frame 3694 ms, max 3000 ms |

### Facts and predictions

- Measured: every number in the table above, on the machine named on the first line.
- Not measured (predictions only): performance on real GPUs. Software-rasteriser frame times are ratios between cells, not hardware predictions.
<!-- render-matrix:end -->

## Failures and cards

First run: Chrome 158 on SwiftShader (no GPU), 120 frames per cell, head 40b50ef. Seven cells fail. Read the reasons before blaming the game:

| Cells | Reason | What it means | Proposed card |
|---|---|---|---|
| webgl2 low/medium/high/ultra, webgpu medium/high/ultra | first frame 3.6-6.1 s, limit 3 s | On a software rasteriser every first frame is slow (shader compile plus CPU rendering). **Inconclusive for real hardware**: re-run on a GPU before treating it as a defect, or set the limit per machine class. | Re-run the driver on Kyle's GPU machines (human step), then decide the limit. |
| webgpu medium/high/ultra | HD-2D changes only 1.3%, 1.2% and 0.1% of pixels against the clean grade (webgpu low: 4.7%; every webgl2 tier: 57-71%) | Either the WebGPU path applies far less of the HD-2D grade than WebGL2 at the higher tiers, or the screenshot is read before the WebGPU grade pass lands. **Real or a measurement artefact; not yet known.** | Investigate WebGPU grade at medium and above: capture after a settled frame, compare with a real GPU. |

No cell crashed, none logged a console error, and every WebGPU request ran on WebGPU (none fell back to WebGL2).

The driver only records; it does not change the game.
