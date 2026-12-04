# Mobile HUD coverage (card #135, slice 1)

Measurements only. This pass does not choose HUD caps, quality tiers, or a mobile
layout; those stay owner decisions. It records how much of the viewport the
current HUD rectangles cover at four sizes in four states, and which rectangles
overlap.

## Method

This is a **CSS-derived estimate**, not a browser capture of the running game.
The offline slice has no `node_modules` and no built `dist/`, so the existing
headless driver in `scripts/cdp.mjs` cannot load the game. Instead the report
applies the layout rules in `index.html`, the dialogue panel rules in
`src/dialogue.ts`, and the shop panel rules in `src/shopui.ts` to fixed content.
The doc says "estimate" because text wrapping and font metrics are approximated;
the box rules, breakpoints, paddings and widths are the ones in those files.

Fixed content for every cell:

- 6 health pips, a room badge, and a 6-button desktop HUD row (Pause, Journal,
  Settings, Style, Quality, Options). At 560 px and below Style and Quality are
  hidden, as in the media query.
- In a fight: one oath tag, 3 relic icons, the combo meter and a boss bar.
- A representative quest title and next-step line.
- The dialogue panel with its 192 px portrait and one three-line line of text.
- The shop dialog with six stock cards. The full-screen shop scrim is **not**
  counted as a HUD surface; it is a dimmer, so the shop row measures the dialog
  itself.
- Safe-area insets are 0, HUD text scale is 1, and the reduced-motion/large-HUD
  options are off. Touch controls are shown below 860 px, which is when
  `body.show-touch` is set by `src/hud.ts`.

Coverage is the **union** of the element rectangles clipped to the viewport, so
overlapping panels are not counted twice. An overlap pair is any two rectangles
with a non-zero intersection, regardless of z-order.

## Rerun

```sh
node scripts/hud-coverage-report.mjs
node scripts/hud-coverage-report.mjs --json
```

The full per-element rects and overlap pairs are printed by the script. The
table below is the same `coverageTable()` output, checked by
`tests/pk-135-hud-coverage.test.mjs`.

## Coverage table

<!-- hud-coverage:table:start -->
| viewport | courtyard | fight | dialogue | shop |
|---|---:|---:|---:|---:|
| 360x640 | 53.1% | 56.4% | 76.1% | 93.2% |
| 390x844 | 37.8% | 40.4% | 57.0% | 94.1% |
| 768x1024 | 19.8% | 22.4% | 29.0% | 67.0% |
| 1280x800 | 12.8% | 15.3% | 22.4% | 62.2% |
<!-- hud-coverage:table:end -->

## Overlaps

The largest overlaps, in viewport-area terms:

| cell | overlapping pair | overlap | % of viewport |
|---|---|---:|---:|
| 360x640 courtyard | weapon × touch-pad | 360 px² | 0.2% |
| 360x640 fight | btn-journal × boss | 1962 px² | 0.9% |
| 360x640 fight | btn-settings × boss | 1640 px² | 0.7% |
| 360x640 dialogue | touch-pad × dialogue | 19536 px² | 8.5% |
| 360x640 dialogue | coach × dialogue | 16692 px² | 7.2% |
| 360x640 shop | touch-pad × shop | 29880 px² | 13.0% |
| 360x640 shop | quest × shop | 20845 px² | 9.0% |
| 390x844 fight | btn-journal × boss | 1983 px² | 0.6% |
| 390x844 fight | btn-settings × boss | 1640 px² | 0.5% |
| 390x844 dialogue | touch-pad × dialogue | 19404 px² | 5.9% |
| 390x844 shop | touch-pad × shop | 29880 px² | 9.1% |
| 390x844 shop | quest × shop | 19116 px² | 5.8% |
| 768x1024 courtyard | weapon × coach | 4514 px² | 0.6% |
| 768x1024 fight | quest × boss | 3128 px² | 0.4% |
| 768x1024 dialogue | coach × dialogue | 30751 px² | 3.9% |
| 768x1024 shop | coach × shop | 24353 px² | 3.1% |
| 1280x800 courtyard | none | — | — |
| 1280x800 fight | btn-pause × combo | 68 px² | 0.0% |
| 1280x800 dialogue | coach × dialogue | 32032 px² | 3.1% |
| 1280x800 shop | coach × shop | 19768 px² | 1.9% |

Two patterns are visible in every state that has them: the phone action pad
overlaps the weapon box by a few pixels, and the dialogue/shop panels sit over
the coach, objective and weapon surfaces rather than replacing them. At
1280x800 the courtyard has no overlapping HUD rectangles.

## Worst offenders

Ranked by total coverage, the worst cells are:

1. 390x844 shop, 94.1%
2. 360x640 shop, 93.2%
3. 360x640 dialogue, 76.1%
4. 768x1024 shop, 67.0%
5. 1280x800 shop, 62.2%

Within the gameplay states, the largest single elements are:

- 360x640 and 390x844: the touch action pad (13.0% and 9.1%), the quest tracker
  (9.0% and 5.8%), the coach hint (7.5% and 5.7%), and the weapon box (6.0% and
  4.5%).
- 768x1024: touch action pad 4.5%, coach hint 3.9%, quest 2.9%, weapon box 2.6%.
- 1280x800: coach hint 3.1%, quest 2.2%, weapon box 2.0%, help line 1.7%.

The shop dialog is the single largest surface at every size: 93.2% of the phone
viewport at 360x640, 50.6% at 768x1024, and 51.7% at 1280x800. The dialogue panel
is next at 52.9% of 360x640 and 40.1% of 390x844. These are measurements of the
current panels, not proposals for shrinking them.
