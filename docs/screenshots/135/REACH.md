# Card #135 MOBILE-HUD: screenshots and one-handed reach check

Evidence for the merged layout (PR #86). Screenshots are real browser captures of the built game: headless Chrome 158 under SwiftShader, the WebGL2 path (`?gl=1`), touch emulation on for the three phone/tablet sizes and off for 1280x800, courtyard (HUD, dialogue) and the sanctuary shelf (shop). PNGs are palette-reduced (256 colours) at the exact viewport size. They come from `docs/screenshots/capture.mjs`, run from the repo root after `npm run build`:

```sh
xvfb-run -a node docs/screenshots/capture.mjs 135 /tmp/shots 360,390,768,1280 reach,dialogue,shop
```

## Dialogue and shop per tier

| tier | dialogue | shop |
|---|---|---|
| 360x640 | [dialogue-360x640.png](dialogue-360x640.png) | [shop-360x640.png](shop-360x640.png) |
| 390x844 | [dialogue-390x844.png](dialogue-390x844.png) | [shop-390x844.png](shop-390x844.png) |
| 768x1024 | [dialogue-768x1024.png](dialogue-768x1024.png) | [shop-768x1024.png](shop-768x1024.png) |
| 1280x800 | [dialogue-1280x800.png](dialogue-1280x800.png) | [shop-1280x800.png](shop-1280x800.png) |

## One-handed reach (measured)

Method: with the courtyard HUD up, every touch control's bounding box is read from the DOM (`#stick` and each `#touch-pad button`). A control counts as within reach when its top edge is no more than 180 px above the bottom of the viewport (the band named in MOBILE-HUD.md) and it is at least 44 x 44 CSS px. The overlay shots draw that band in green and outline each control (green = inside the band).

| tier | overlay | controls measured | all inside bottom 180 px | all at least 44 px | highest top edge above bottom | stick side | action pad side |
|---|---|---:|---|---|---:|---|---|
| 360x640 | [reach-360x640.png](reach-360x640.png) | 7 | yes | yes | 174 px | left | right |
| 390x844 | [reach-390x844.png](reach-390x844.png) | 7 | yes | yes | 174 px | left | right |
| 768x1024 | [reach-768x1024.png](reach-768x1024.png) | 7 | yes | yes | 180 px | left | right |
| 1280x800 | n/a | 0 | n/a | n/a | n/a | n/a | n/a |

1280x800 has no touch pad (touch emulation off, `body.show-touch` not set), so there is nothing to reach.

Per-control rectangles (x, y, w, h in CSS px, and how far the top edge sits above the viewport bottom):

| tier | control | x | y | w | h | top above bottom |
|---|---|---:|---:|---:|---:|---:|
| 360x640 | stick | 12 | 520 | 112 | 112 | 120 |
| 360x640 | pad0:Q | 168 | 466 | 56 | 53 | 174 |
| 360x640 | pad1:E | 230 | 466 | 56 | 53 | 174 |
| 360x640 | pad2:LIGHT | 292 | 466 | 56 | 112 | 174 |
| 360x640 | pad3:HVY | 168 | 525 | 56 | 53 | 115 |
| 360x640 | pad4:SPIN | 230 | 525 | 56 | 53 | 115 |
| 360x640 | pad5:DODGE | 168 | 584 | 56 | 48 | 56 |
| 390x844 | stick | 12 | 724 | 112 | 112 | 120 |
| 390x844 | pad0:Q | 198 | 670 | 56 | 53 | 174 |
| 390x844 | pad1:E | 260 | 670 | 56 | 53 | 174 |
| 390x844 | pad2:LIGHT | 322 | 670 | 56 | 112 | 174 |
| 390x844 | pad3:HVY | 198 | 729 | 56 | 53 | 115 |
| 390x844 | pad4:SPIN | 260 | 729 | 56 | 53 | 115 |
| 390x844 | pad5:DODGE | 198 | 788 | 56 | 48 | 56 |
| 768x1024 | stick | 12 | 888 | 128 | 128 | 136 |
| 768x1024 | pad0:Q | 548 | 844 | 64 | 52 | 180 |
| 768x1024 | pad1:E | 620 | 844 | 64 | 52 | 180 |
| 768x1024 | pad2:LIGHT | 692 | 844 | 64 | 112 | 180 |
| 768x1024 | pad3:HVY | 548 | 904 | 64 | 52 | 120 |
| 768x1024 | pad4:SPIN | 620 | 904 | 64 | 52 | 120 |
| 768x1024 | pad5:DODGE | 548 | 964 | 64 | 52 | 60 |

## Things the screenshots show that the coverage tables do not

- On the three touch tiers the minimap panel sits over the touch pad and the coach hint (see `reach-*.png`); the coverage report does not count the minimap.
- At 768x1024 the coach hint is a large, mostly empty panel in the middle of the screen.
- At 360x640 the shop cards are squeezed: item descriptions run into the neighbouring card titles (see `shop-360x640.png`).
