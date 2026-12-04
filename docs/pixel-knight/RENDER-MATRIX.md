# Render matrix (card #78 WEB-B)

The game can render through WebGPU (the default) or WebGL2 (`?gl=1`), at four quality tiers. This page records a pass/fail cell for each of those eight combinations: does the page boot, did the requested backend actually run, were there console errors, was the first frame fast enough, what did a fixed encounter cost per frame, and did the HD-2D grade actually change the frame? Pipeline structure is in [ARCHITECTURE.md](ARCHITECTURE.md); the cost of each post pass is in [POST-BUDGET.md](POST-BUDGET.md).

## How to run

The driver needs a Chrome binary and, on a machine without a display, `xvfb-run`. It has no npm dependency.

```sh
PK_CHROME=<chrome-binary> xvfb-run -a node scripts/render-matrix/run.mjs --write-doc
```

### On a real GPU (card #144)

Every committed number so far comes from SwiftShader: the default flags force WebGL and WebGPU onto the software rasteriser. `--hardware` drops those flags so Chrome uses the machine's own GPU, and prints one summary line at the end. On a machine with a GPU, Chrome installed and Node 22 or newer, from the repo root:

```sh
npm ci && npm run render:hw
```

`npm run render:hw` is `node scripts/render-matrix/run.mjs --hardware --frames 30`. Chrome is found at `PK_CHROME` or its usual Windows/macOS install path. The last line reads `FIRSTFRAME-HW class=hardware renderer="<GPU>" ... maxFirstFrameMs=<n> over3000=<k>`; paste it and the table above it onto card #144. If `class` is not `hardware`, Chrome did not use the GPU and the run cannot confirm the 3000 ms limit. Add `--write-doc` to rewrite the results block below from that run.

Options:

- `--out <dir>` writes the screenshots and `matrix.json` there. Default: the `render-matrix` folder next to this page.
- `--frames <n>` is how many requestAnimationFrame deltas are collected per cell. Default 120.
- `--port <n>` is the Vite dev server port. Default 5174.
- `--cdp-port <n>` is the base Chrome DevTools port; cell *i* uses base + *i*. Default 9300.
- `--readback` also measures the grade difference from an offscreen render-target readback (see below) and adds a `readback diff` column.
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

## First-frame threshold (#120)

The 3 s first-frame limit applies to **hardware** cells. On a software-rasteriser run (SwiftShader, llvmpipe, softpipe, or another software renderer), the driver still records the first-frame time, but it does not judge it: the cell is scored on boot, backend, console errors and the HD-2D grade. The table marks those values as `(software, not judged)`. Real-GPU confirmation of the 3 s limit is still owed by the owners; this page records no hardware numbers.

## Results

<!-- render-matrix:start -->
Measured on: Chrome/158.0.8127.107 · ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)
Machine class: software (SwiftShader) - first-frame limit applies to hardware only

| backend | tier | boots | backend used | console errors | first frame ms | frame ms median / p95 | HD-2D applied | result |
|---|---|---|---|---:|---:|---|---|---|
| webgpu | low | yes | WebGPU | 0 | 2050 (software, not judged) | 491.65 / 516.6 | no (1.9%) | FAIL: HD-2D diff 0.01939284214945424, min 0.02 |
| webgpu | medium | yes | WebGPU | 0 | 3982 (software, not judged) | 600 / 700 | yes (2.2%) | PASS |
| webgpu | high | yes | WebGPU | 0 | 4214 (software, not judged) | 649.95 / 700 | no (1.9%) | FAIL: HD-2D diff 0.018765743073047857, min 0.02 |
| webgpu | ultra | yes | WebGPU | 0 | 4882 (software, not judged) | 791.55 / 800.1 | yes (2.0%) | PASS |
| webgl2 | low | yes | WebGL2 | 0 | 2801 (software, not judged) | 400 / 483.3 | yes (59.3%) | PASS |
| webgl2 | medium | yes | WebGL2 | 0 | 3690 (software, not judged) | 591.6 / 600.1 | yes (60.4%) | PASS |
| webgl2 | high | yes | WebGL2 | 0 | 4127 (software, not judged) | 508.3 / 1700 | yes (62.3%) | PASS |
| webgl2 | ultra | yes | WebGL2 | 0 | 3880 (software, not judged) | 608.3 / 700 | yes (62.3%) | PASS |

### Facts and predictions

- Measured: every number in the table above, on the machine named on the first line.
- Not measured (predictions only): performance on real GPUs. Software-rasteriser frame times are ratios between cells, not hardware predictions.
<!-- render-matrix:end -->

## Readback (#129)

On WebGPU the presented canvas cannot be read back under headless Chrome + SwiftShader: CDP screenshots barely change between grades, `toDataURL` is black after present, and `drawImage(canvas)` is black. With `--readback`, each cell calls `window.__pkE2E.readback()`, which renders one frame through the same `RenderPipeline` used to present, but into an offscreen `RenderTarget`, and reads it back with `renderer.readRenderTargetPixelsAsync`. The driver does this once for the `hd2d` grade and once for `clean`, then reports the same pixel rule as the screenshot column: the share of pixels whose RGB differs by more than 8 in any channel. This gives a grade measurement that works the same way on WebGPU and on the WebGL2 control.

Two numbers per cell, and they measure different things:

- **screenshot grade diff** (the `HD-2D applied` column in the main table): `hd2d` vs `clean` CDP screenshots of the *presented* canvas. On WebGPU under SwiftShader the presented frame is stale, so this reads ~0-2 %; it is the number #119 flagged, not evidence that the grade is missing.
- **readback grade diff** (`readback diff`): the same pixel rule (RGB differs by more than 8 in any channel), applied to the `hd2d` vs `clean` frames rendered into the offscreen `RenderTarget` and read back. This is the grade measurement for #129. It is not a lit-pixel share and not frame-to-frame.

Measured with `node scripts/render-matrix/run.mjs --frames 10 --readback` on head 1bc5d10 (bee check run G129b), Chrome 158 over SwiftShader (no GPU):

| backend | tier | screenshot grade diff | readback grade diff |
|---|---|---:|---:|
| webgpu | low | 2.1% | 90.0% |
| webgpu | medium | 1.9% | 91.0% |
| webgpu | high | 2.0% | 91.9% |
| webgpu | ultra | 0.1% | 87.4% |
| webgl2 | low | 57.8% | 85.8% |
| webgl2 | medium | 2.8% | 84.3% |
| webgl2 | high | 62.2% | 89.3% |
| webgl2 | ultra | 62.9% | 91.6% |

The readback grade diff is 84-92 % on all 8 cells, WebGPU and the WebGL2 control alike, so in the offscreen render the HD-2D pipeline changes the WebGPU frame about as much as the WebGL2 one; the low WebGPU screenshot numbers point at the capture path, not the grade. An earlier run at 6f55dc1 (G129a) gave the same picture (readback 86.4-92.9 %, screenshot WebGPU 1.6-2.4 %).

## Failures and cards

Two runs on Chrome 158 over SwiftShader (no GPU): 120 frames per cell (the table above, head 40b50ef) and 30 frames per cell (head a4ff6cf, 515 s end to end). Both show the same pattern. Read the reasons before blaming the game:

| Cells | Reason | What it means | Proposed card |
|---|---|---|---|
| webgl2 medium/high/ultra, webgpu medium/high/ultra (and webgl2 low in run 1) | first frame 3.5-6.1 s, limit 3 s | On a software rasteriser every first frame is slow (shader compile plus CPU rendering). **Inconclusive for real hardware**: run it on a GPU before treating it as a defect, or set the limit per machine class. | Run the driver on Kyle's GPU machines (a human step), then decide the limit. |
| webgpu, every tier | HD-2D changes only about 1.5% of pixels against the clean grade in run 2 (4.7%, 1.3%, 1.2%, 0.1% in run 1); every webgl2 tier changes 57-71% in both runs | The WebGPU path applies far less of the HD-2D grade than WebGL2, or the screenshot is taken before the WebGPU grade pass lands. **Reproduces across runs; real defect versus measurement artefact is not yet known.** | Investigate the WebGPU HD-2D grade: take the screenshot after a settled frame and compare on a real GPU. |

No cell crashed, none logged a console error, and every WebGPU request ran on WebGPU (none fell back to WebGL2).

The driver only records; it does not change the game.
