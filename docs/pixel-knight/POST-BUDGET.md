# Post-processing frame budget (card #51)

The HD-2D look is a chain of full-screen passes on top of the scene render. This page says what each pass costs at each quality tier, what the tilt-shift depth of field (DoF) cost before and after card #51, and the rule a new effect has to fit inside. Pipeline structure: [ARCHITECTURE.md](ARCHITECTURE.md) (Rendering pipeline, Frame budget).

**These are software-rasteriser times.** The box that produced them has no GPU, so every frame ran on SwiftShader (ANGLE) through the WebGL2 backend. Read each time as a ratio against the other rows of the same table; they are ratios, not hardware numbers: a real integrated GPU will rank the passes differently in absolute terms. Texture fetches and ALU work scale with pixels on both, which is why the ratios are still a fair guide to which pass to cut.

## Method

- One fixed scene: a seeded diorama (floor, 90 boxes, every ninth one emissive so bloom has something to catch, one capsule hero), a fixed camera, no shadows. Built in `scripts/perf/post-bench.ts`; 1280x720 at pixel ratio 1; DoF focus at 0.5 of screen height, blur amount 0.0056 (the `high` value).
- Two kinds of variant. **Isolated chains** render the scene and one pass (scene only, DoF before, DoF after, bloom, LUT plus vignette, GTAO); a pass costs its chain minus the scene-only chain. **Tier chains** run the real `createPost` through the shipped quality switch (`apply('hd2d', tier)`), once with the old kernel and once with the new one.
- Every frame ends with a one-pixel `readPixels` so the rasteriser has really finished. The variants are visited round-robin, and the run is repeated with the build order reversed and the samples pooled, so drift and creation order hit before and after alike.
- The estimator is the lower quartile of the samples. The box is shared with other work, and contention only ever adds time, so the lower quartile is steadier than the median. The whole measurement is repeated and the table is the median run; the spread across repeats is printed under the table.
- Reproduce: `npm run measure:post -- --repeat 3 --write-doc` (needs `playwright-core` and a Chrome binary, set with `PK_PLAYWRIGHT_CORE` and `PK_CHROME`; they are not repo dependencies). It rewrites `docs/pixel-knight/perf/post-budget.json`, the three screenshots, and the table below. `npm test` checks that the table in this file is exactly the one generated from that JSON.

## Results

<!-- table:start -->
| tier | active passes | frame before ms | frame after ms | change |
|---|---|---:|---:|---:|
| low | scene, lut | 15.8 | 17.9 | 13.0% |
| medium | scene, dof, bloom, lut | 51.9 | 35.4 | -31.7% |
| high | scene, dof, bloom, lut | 50.7 | 36.5 | -28.0% |
| ultra | scene, dof, bloom, lut, gtao | 54.5 | 38.6 | -29.1% |

| pass | before ms | after ms | before x scene | after x scene |
|---|---:|---:|---:|---:|
| scene | 10.2 | 10.2 | 1.00x | 1.00x |
| dof | 32.4 | 18.5 | 3.18x | 1.81x |
| bloom | 5.5 | 5.5 | 0.54x | 0.54x |
| lut | 5.7 | 5.7 | 0.56x | 0.56x |
| gtao | 3.9 | 3.9 | 0.38x | 0.38x |

DoF cost reduced by 42.9%, from 9 texture fetches per pixel to 4.7 on average at focus 0.5 (PSNR 52.2 dB against the baseline).

Repeat runs of the whole measurement (3): DoF reduction 41.3%, 42.9%, 44.2%; the table above is the median run.
<!-- table:end -->

How to read it:

- `low` has no DoF or bloom, so its row is a **control**: the kernel is not in that graph, and any change shown for it is measurement noise on a shared software rasteriser. Judge the other rows against it. The isolated DoF rows are the cleaner number, because they compare two chains that differ only in the kernel.
- `medium` and `high` build the same graph and differ only in uniform values (blur amount, bloom strength, LUT amount), so their pass costs are the same; the table rows differ by noise. `ultra` adds half-resolution GTAO. The pixel ratio also differs by tier in the game (`low` renders at 1, the others at the device ratio, up to 2), which a fixed 1280x720 bench does not model.
- Shadow maps, particles and the game's own CPU work are not in the bench. They sit on top of this chain.

## What changed in the DoF

Before: every pixel did 9 texture fetches (one base fetch and 8 taps), including pixels inside the sharp focus band, where the blur radius is zero and all 9 fetches read the same texel.

After: the kernel is data in `src/core/dofkernel.ts`. The focus band (0.14 half-height, feathered to 0.48), the vertical stretch of 1.45 and the per-tier blur amounts are unchanged. Two things are cheaper:

1. **Early-out in the band.** When the blur radius is under 0.0003 of the screen (less than half a pixel at 720p, checked by a test), the shader does the one base fetch and skips the taps. Roughly 4 in 10 rows at focus 0.5 take that path. The taps are fetched with an explicit mip level so the branch is legal on WebGPU, which rejects implicit-derivative sampling in non-uniform control flow.
2. **Six taps, not eight.** A hexagon of radius 0.82 with equal weights replaces the two golden-angle rings. The root-mean-square blur radius is within 10% of the old kernel and the kernel is symmetric, so the image is not shifted (the old taps pull it slightly off-centre; a test records that). Seven fetches per blurred pixel, not nine.

Averaged over a frame at focus 0.5 that is the "texture fetches per pixel" figure under the table; tests hold it at 60% of the old cost or less at every tier blur and at five focus depths between 0.28 and 0.72.

Not done: a half-resolution DoF (it needs an extra render target and an upsample pass, which is a larger change than this card asks for) and fewer than six taps (not tried; six taps is already 7 fetches). Neither was measured, so this page makes no claim about them. Bloom, the LUT and gameplay are untouched.

### Before and after at the same focus depth

`high` tier, same scene, same camera, focus 0.5. Left: before (8-tap kernel). Middle: after (6-tap plus early-out). Right: absolute difference, multiplied by 8 so that it is visible.

![before, after and 8x difference](perf/dof-side-by-side.png)

Full size: [before](perf/dof-before.png), [after](perf/dof-after.png). The PSNR of the pair is printed under the table.

## Rule for new effects

Measured in the ratios above, on the same fixed scene:

1. The post chain at `high` (DoF, bloom and LUT, scene pass excluded) must stay at or under **3.0x the scene-only pass**. After this card it is about 2.9x (the sum of the three rows in the second table), so there is almost no headroom.
2. A new full-screen pass may add at most **0.1x the scene-only pass** on its own. Anything bigger has to pay for itself in the same PR by removing at least as much cost elsewhere in the chain.
3. A new effect is skipped at `low`. `low` stays scene, LUT and vignette.
4. Add the effect as an isolated variant in `scripts/perf/post-bench.ts`, rerun `npm run measure:post -- --repeat 3 --write-doc`, and commit the refreshed JSON, screenshots and table with the change.
5. Judge by ratios from a rasteriser you can run, and re-check on real hardware before the effect becomes the default. Do not quote the milliseconds here as device frame times.
