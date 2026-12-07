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

**CSS estimate, not a browser measurement.** The table below is computed from
the layout rules, not taken from a running browser. The 768x1024 and 1280x800
rows are unchanged by the `<=599px` phone query. The two phone rows (360x640 and
390x844) are superseded by the live numbers in the section "Phone tier, round 2
(live browser, `npm run check:hud-live`)" further down this file.

<!-- hud-coverage:after:start -->
| viewport | courtyard | fight | dialogue | shop |
|---|---:|---:|---:|---:|
| 360x640 | 42.9% | 50.9% | 53.1% | 76.4% |
| 390x844 | 31.3% | 37.1% | 47.6% | 76.7% |
| 768x1024 | 20.4% | 23.7% | 35.4% | 50.6% |
| 1280x800 | 12.8% | 15.4% | 25.0% | 51.7% |
<!-- hud-coverage:after:end -->

## Per-tier facts

- **Phone (below 600 px):** shows health pips, the ability ring (`#weapon-box`),
  the touch pad and a one-line quest title. It hides the score, the room badge
  (inside `.meta-pills`) and the other meta pills. The full control legend is hidden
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
tap target sits in the top-right column. The #135 after table above has no
overlapping HUD rectangles in any of the four states at the four measured
sizes. The table in the next section is the slice-1 **before** layout, kept as
history; it is not the after layout.

## Overlaps (slice 1 before layout)

The largest overlaps in the slice-1 before layout, in viewport-area terms:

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

## Overlap check (#143)

Card #143 adds the surfaces the #135 tables left out: the 160 px canvas minimap
(`src/minimap.ts`, created at `size: 160, corner: 'br'` in `src/game.ts`), the
docked coach hint (`body.show-touch #coach`), the `#touch-pad` container at the
three touch sizes, and the shop card title/description boxes from
`src/shopui.ts`. This is still a CSS-derived estimate; text wrapping in the shop
cards and the coach greeting is approximated. The minimap rectangles and the
minimap pins are unchanged; slice B fixed the tablet coach and the 360-wide shop
cards, so the table below is the current model.

<!-- hud-overlap:table:start -->
| viewport | state | overlapping pair | overlap (px²) | % of viewport |
|---|---|---|---:|---:|
| 360x640 | courtyard | touch-pad × minimap | 11200 | 4.86% |
| 360x640 | courtyard | objective × coach | 10148 | 4.40% |
| 360x640 | courtyard | weapon × minimap | 6400 | 2.78% |
| 360x640 | courtyard | coach × minimap | 5440 | 2.36% |
| 360x640 | courtyard | objective × minimap | 5040 | 2.19% |
| 360x640 | fight | touch-pad × minimap | 11200 | 4.86% |
| 360x640 | fight | objective × coach | 10148 | 4.40% |
| 360x640 | fight | weapon × minimap | 6400 | 2.78% |
| 360x640 | fight | coach × minimap | 5440 | 2.36% |
| 360x640 | fight | objective × minimap | 5040 | 2.19% |
| 360x640 | dialogue | weapon × minimap | 6400 | 2.78% |
| 360x640 | dialogue | objective × minimap | 5040 | 2.19% |
| 360x640 | shop | shop-card-1-desc × minimap | 5096 | 2.21% |
| 360x640 | shop | shop-card-1-title × minimap | 2632 | 1.14% |
| 390x844 | courtyard | touch-pad × minimap | 11200 | 3.40% |
| 390x844 | courtyard | objective × coach | 11033 | 3.35% |
| 390x844 | courtyard | weapon × minimap | 6400 | 1.94% |
| 390x844 | courtyard | coach × minimap | 5440 | 1.65% |
| 390x844 | courtyard | objective × minimap | 5040 | 1.53% |
| 390x844 | fight | touch-pad × minimap | 11200 | 3.40% |
| 390x844 | fight | objective × coach | 11033 | 3.35% |
| 390x844 | fight | weapon × minimap | 6400 | 1.94% |
| 390x844 | fight | coach × minimap | 5440 | 1.65% |
| 390x844 | fight | objective × minimap | 5040 | 1.53% |
| 390x844 | dialogue | weapon × minimap | 6400 | 1.94% |
| 390x844 | dialogue | objective × minimap | 5040 | 1.53% |
| 390x844 | shop | shop-card-2-desc × minimap | 5096 | 1.55% |
| 390x844 | shop | shop-card-2-title × minimap | 2632 | 0.80% |
| 768x1024 | courtyard | touch-pad × minimap | 12160 | 1.55% |
| 768x1024 | fight | touch-pad × minimap | 12160 | 1.55% |
| 768x1024 | dialogue | none | — | — |
| 768x1024 | shop | shop × minimap | 3536 | 0.45% |
| 1280x800 | courtyard | none | — | — |
| 1280x800 | fight | none | — | — |
| 1280x800 | dialogue | none | — | — |
| 1280x800 | shop | shop × minimap | 3487 | 0.34% |
<!-- hud-overlap:table:end -->

This is not "no overlaps left": at 360x640 the shop still has
`shop-card-1-desc × minimap` (5096 px²) and `shop-card-1-title × minimap`
(2632 px²). The minimap is appended to `document.body`, so
`body:has(.shopui-overlay) #hud { visibility: hidden }` does not hide it while
the shop is open; keeping that is the owners' minimap call, not fixed here.

On the phone the coach panel is stretched by the 200 px top rule against the
230 px `body.show-touch` bottom, then capped by `TEXT_PANEL_MAX_VH`. Slice B
removes that stretch on the tablet tier with `top: 210px; bottom: auto;
height: auto; width: fit-content`, so 768x1024 is now its content height:

| viewport | docked hint | stretched panel | fill |
|---|---:|---:|---:|
| 360x640 | 50.4 px | 210.0 px | 24.0% |
| 390x844 | 50.4 px | 295.4 px | 17.1% |
| 768x1024 | 57.2 px | 57.2 px | 100.0% |
| 1280x800 | 57.2 px | 57.2 px | 100.0% |

At 360x640 the shop switches to one column (`src/shopui.ts`, max-width 540).
Slice B keeps a 156 px `min-height` on each card at that tier, so the stock
scrolls instead of squeezing the six rows; no description reaches the next
card's title:

| element | rect (x,y w×h) |
|---|---:|
| Shop card 1 title | 79,244.8 245x18.8 |
| Shop card 1 description | 36,279.2 288x36.4 |
| Shop card 2 title | 79,410.8 245x18.8 |
| Shop card 2 description | 36,445.2 288x36.4 |
| Shop card 3 title | 79,576.8 245x18.8 |
| Shop card 3 description | 36,611.2 288x36.4 |
| Shop card 4 title | 79,742.8 245x18.8 |
| Shop card 4 description | 36,777.2 288x36.4 |
| Shop card 5 title | 79,908.8 245x18.8 |
| Shop card 5 description | 36,943.2 288x36.4 |
| Shop card 6 title | 79,1074.8 245x18.8 |
| Shop card 6 description | 36,1109.2 288x36.4 |

Cards 4-6 start below the viewport because the 156 px rows overflow the stock
area; the stock is `overflow-y: auto`, so they are reached by scrolling, not
hidden or shortened.

## Slice B before/after (from the report output)

The coach and shop-card overlap pins from slice A are now none. "Before" is the
slice-A CSS-derived output, "after" is the current `hudOverlaps()` output; the
minimap rows are unchanged.

| surface | cell | slice A (before) | slice B (after) |
|---|---|---:|---:|
| coach × weapon | 768x1024 courtyard | 4514 px² | none |
| coach × weapon | 768x1024 fight | 4514 px² | none |
| coach × minimap | 768x1024 courtyard | 2067 px² | none |
| coach × minimap | 768x1024 fight | 2067 px² | none |
| coach panel fill | 768x1024 | 57.2 / 358.4 px (16.0%) | 57.2 / 57.2 px (100.0%) |
| card 0 description × card 1 title | 360x640 shop | 4483 px² | none |
| card 1 description × card 2 title | 360x640 shop | 4483 px² | none |
| card 2 description × card 3 title | 360x640 shop | 4483 px² | none |
| card 3 description × card 4 title | 360x640 shop | 4483 px² | none |
| card 4 description × card 5 title | 360x640 shop | 4484 px² | none |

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

## Phone tier, round 2 (live browser, `npm run check:hud-live`)

Measured in headless Chrome with `scripts/hud-live-check.mjs`: the union of the
on-screen boxes of every visible fixed or absolute HUD element, with the touch
stick and the touch pad counted as their own boxes. Room-anchored labels
(quest-marker, exit-marker, door-tag) are counted in coverage but not in the
overlap check, because they follow the room rather than the HUD. **Before** is
main at 3c4fe40 with only the check script added; **after** is this branch.

| viewport | courtyard | fight | dialogue | shop |
|---|---:|---:|---:|---:|
| 360x640 | 71.7 → 53.3% | 78.2 → 58.0% | 70.4 → 43.8% | 100 → 100% |
| 390x844 | 76.1 → 43.4% | 71.4 → 47.2% | 52.9 → 30.4% | 100 → 100% |

The shop is a modal that owns the screen (its card list is capped by
`SHOP_MAX_VH_PHONE`), so 100% is expected in both columns.

Card #162 (moved by card #177): `npm run test:live` runs this check through `tests/live/pk-162-hud-live-run.test.mjs` whenever
a Chrome/Chromium is available (it reuses or sets `PK_CHROME` and, on Linux, wraps in
`xvfb-run -a` even when `DISPLAY` is set, because an ambient display often has no
WebGL). With no browser, or no `xvfb-run` and no `DISPLAY`, it skips with one
`check:hud-live skipped:` log line instead of failing.
The run is bounded: the check stops itself after `PK_HUD_TIMEOUT_S` (default 900 s) with exit
124 and SIGKILLs the Chrome and vite process groups it started (also on SIGTERM/SIGINT/SIGHUP),
and the wrapper kills the whole process tree 60 s after that as a backstop, so the run
cannot hang. (Card #177: it no longer runs inside `npm test`; the merge checklist requires `npm run test:live`.) It prints `HUD STEP <t>s <viewport> <state>` and `HUD VIEWPORT ... done
in <t>s` lines as it goes. `PK_HUD_LIVE=0` skips it with a reason. Transient damage numbers
(`pk-qol-dmg`) are excluded from the overlap check like the room markers.

- Before: the check reported 32 problems (its output is capped at 40 lines), among
  them top-left over top-right, the 160 px minimap over the weapon box, objective
  and touch pad, the coach over the objective, the touch pad over the build stamp,
  and the coach at 159-295 px against a 20vh cap.
- After: no HUD-HUD overlaps; the coach is at most 20vh (`COACH_MAX_VH_PHONE`) and
  the talk panel at most 35vh (`TEXT_PANEL_MAX_VH`). The check fails if either
  comes back.
- Phone tier (`@media (max-width: 599px)` in `index.html`) shows health, the
  ability ring (`#weapon-box`), the touch pad and a one-line quest title. It
  hides the score, room badge, run tags, relics, corner minimap, build stamp and
  the corner Journal and Settings buttons; Journal, Settings and the map stay
  reachable from Pause, and Options stays in the corner. The objective banner
  hides while a talk panel is open.
- One-handed reach: the stick (bottom-left) and every touch-pad button
  (bottom-right) sit inside the bottom 180 px band at both sizes, all at least
  44 x 44 CSS px.
- Open: on phones the courtyard door label can sit under the touch pad when the
  door is low on screen. Keeping room labels out of the touch zone is a design
  call and is not part of this change.

Screenshots (before on main, after on this branch), in
`docs/screenshots/135/phone-tier/`: `before-` and `after-` versions of
`reach-360x640.png`, `reach-390x844.png`, `dialogue-360x640.png`,
`dialogue-390x844.png`, `shop-360x640.png`, `shop-390x844.png`.
