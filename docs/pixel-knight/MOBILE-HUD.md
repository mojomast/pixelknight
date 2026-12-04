# Mobile HUD coverage (card #135, slices 1-2)

Slice 1 measured the HUD as it stood. Slice 2 applies the owner-chosen phone,
tablet and desktop tiers and text-panel caps; both tables are kept below. The
before table is history, the after table is the current layout.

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
  Settings, Style, Quality, Options). At 599 px and below Style and Quality are
  hidden, as in the media query.
- In a fight: one oath tag, 3 relic icons, the combo meter and a boss bar.
- A representative quest title and next-step line.
- The dialogue panel with its 192 px portrait (88 px on the phone tier) and one
  three-line line of text.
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
node --experimental-strip-types scripts/hud-coverage-report.mjs
node --experimental-strip-types scripts/hud-coverage-report.mjs --json
```

The full per-element rects and overlap pairs are printed by the script. Both
tables are the same `coverageTable()` output, checked by
`tests/pk-135-hud-coverage.test.mjs`.

## Before coverage table (slice 1, history)

<!-- hud-coverage:table:start -->
| viewport | courtyard | fight | dialogue | shop |
|---|---:|---:|---:|---:|
| 360x640 | 53.1% | 56.4% | 76.1% | 93.2% |
| 390x844 | 37.8% | 40.4% | 57.0% | 94.1% |
| 768x1024 | 19.8% | 22.4% | 29.0% | 67.0% |
| 1280x800 | 12.8% | 15.3% | 22.4% | 62.2% |
<!-- hud-coverage:table:end -->

## After coverage table (slice 2, current)

Tiers: phone is width 599 px or less (`TIER_PHONE_MAX_W`), tablet is 600-1023 px
(`TIER_TABLET_MAX_W`), desktop is 1024 px and up. Dialogue, the coach hint and
the results panel are capped at 35% of viewport height (`TEXT_PANEL_MAX_VH`) and
scroll. The phone shop dialog is capped at 80% (`SHOP_MAX_VH_PHONE`). While a
dialogue is open the touch pad and coach are hidden; while the shop is open the
play HUD is behind its scrim and only the dialog is measured.

<!-- hud-coverage:after:start -->
| viewport | courtyard | fight | dialogue | shop |
|---|---:|---:|---:|---:|
| 360x640 | 42.9% | 50.9% | 53.1% | 76.4% |
| 390x844 | 31.3% | 37.1% | 47.6% | 76.7% |
| 768x1024 | 20.4% | 23.7% | 35.4% | 50.6% |
| 1280x800 | 12.8% | 15.4% | 25.0% | 51.7% |
<!-- hud-coverage:after:end -->

## Per-tier facts

- **Phone (below 600 px):** shows health pips, the room badge, the weapon box,
  the touch pad and a one-line quest title. The full control legend is hidden
  and the quest next-step line is collapsed; tapping the title reveals it. The
  coach hint docks at the top, below the phone HUD rows. Every touch-pad and HUD
  button is at least 44 x 44 CSS px (`MIN_TOUCH_PX`).
- **Tablet (600-1023 px):** keeps the quest tracker with its next-step line,
  the score, fight bars, touch pad and coach hint. The coach docks at the top; the touch pad and coach
  leave while a dialogue is open. Touch-pad and HUD buttons stay at least 44 px
  tall; the pad buttons are 64 x 52 px.
- **Desktop (1024 px and up):** the slice-1 layout is unchanged apart from the
  capped dialogue/results panels and the combo bar sitting clear of the button
  row. The control legend is shown.

One-handed reach: the phone touch pad sits in the bottom-right corner and the
stick in the bottom-left, both inside the bottom 180 px band; the quest title
tap target sits in the top-right column. The after table has no overlapping HUD
rectangles in any of the four states at the four measured sizes.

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
