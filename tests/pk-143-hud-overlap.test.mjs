// Card #143 MOBILE-HUD-2, slice A: characterisation pins for the current
// layout. Slice B flips the 768 coach and 360 shop-card overlaps to none while
// leaving the minimap pins exactly where slice A put them.
// Run: node --experimental-strip-types --test tests/pk-143-hud-overlap.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const Hud = await import('../scripts/hud-coverage-report.mjs');

const TOUCH_SIZES = ['360x640', '390x844', '768x1024'];
const COACH_DOCKED_SIZES = ['360x640', '390x844'];

function pairBetween(pairs, first, second) {
  return pairs.find((pair) => (
    (pair.a === first && pair.b === second) || (pair.a === second && pair.b === first)
  ));
}

function idMatches(pairs, pattern) {
  return pairs.filter((pair) => pattern.test(pair.a) || pattern.test(pair.b));
}

test('HudOverlap::test_touch_minimap_pins', () => {
  for (const state of ['courtyard', 'fight']) {
    for (const size of TOUCH_SIZES) {
      const pairs = Hud.hudOverlaps(size, state);
      const pad = pairBetween(pairs, 'minimap', 'touch-pad');
      assert.ok(pad, `${size} ${state}: minimap overlaps the touch-pad container`);
      assert.ok(pad.area > 0, `${size} ${state}: minimap × touch-pad has area`);
    }
  }

  // The measured touch-pad areas, pinned so the minimap itself cannot move.
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('360x640', 'courtyard'), 'minimap', 'touch-pad').area), 11200);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('390x844', 'courtyard'), 'minimap', 'touch-pad').area), 11200);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('768x1024', 'courtyard'), 'minimap', 'touch-pad').area), 12160);

  // The phone coach still docks over the minimap; slice B only moved the
  // tablet coach, so these pins stay exactly as slice A measured them.
  for (const size of COACH_DOCKED_SIZES) {
    for (const state of ['courtyard', 'fight']) {
      const coach = pairBetween(Hud.hudOverlaps(size, state), 'minimap', 'coach');
      assert.ok(coach, `${size} ${state}: minimap overlaps the docked coach hint`);
      assert.ok(coach.area > 0, `${size} ${state}: minimap × coach has area`);
    }
  }
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('360x640', 'courtyard'), 'minimap', 'coach').area), 5440);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('390x844', 'courtyard'), 'minimap', 'coach').area), 5440);
});

test('HudOverlap::test_768_coach_clear', () => {
  // Slice B anchors the tablet coach at top:210px with height:auto, so it
  // shrinks to its content and clears the weapon box and the minimap. These
  // are the slice-A pin pairs flipped to "none": on the old CSS the 768 coach
  // × weapon pair was 4514 px² and coach × minimap was 2067 px².
  const fill = Hud.coachFillRatios().find((row) => row.viewport === '768x1024');
  assert.ok(fill, 'the report covers 768x1024');
  assert.equal(fill.panelHeight, fill.contentHeight, 'the tablet coach is its content height, not a stretched panel');
  assert.equal(fill.fillPercent, 100, 'the tablet coach is 100% content');

  for (const state of ['courtyard', 'fight']) {
    const pairs = Hud.hudOverlaps('768x1024', state);
    assert.equal(pairBetween(pairs, 'coach', 'weapon'), undefined, `${state}: coach clears the weapon box`);
    assert.equal(pairBetween(pairs, 'coach', 'minimap'), undefined, `${state}: coach clears the minimap`);
  }
});

test('HudOverlap::test_desktop_minimap_clear', () => {
  for (const state of ['courtyard', 'fight']) {
    const pairs = Hud.hudOverlaps('1280x800', state);
    assert.equal(pairs.length, 0, `1280x800 ${state} has no HUD overlaps`);
    assert.equal(pairBetween(pairs, 'minimap', 'touch-pad'), undefined, 'no touch pad on desktop');
    assert.equal(pairBetween(pairs, 'minimap', 'coach'), undefined, 'minimap clears the coach on desktop');
  }
});

test('HudOverlap::test_360_shop_description_into_next_title', () => {
  const pairs = Hud.hudOverlaps('360x640', 'shop');
  const bleeding = idMatches(pairs, /^shop-card-\d+-(title|desc)$/).filter((pair) => {
    const desc = pair.a.endsWith('-desc') ? pair.a : pair.b;
    const title = pair.a.endsWith('-title') ? pair.a : pair.b;
    if (!desc.endsWith('-desc') || !title.endsWith('-title')) return false;
    const descIndex = Number(desc.match(/^shop-card-(\d+)-desc$/)[1]);
    const titleIndex = Number(title.match(/^shop-card-(\d+)-title$/)[1]);
    return titleIndex === descIndex + 1;
  });
  // Slice A pinned five bleeding pairs (4483 px² for card 0). Slice B gives
  // every single-column card a 156px minimum height, so none of them reach the
  // next title. The descriptions are all still measured, not hidden.
  assert.equal(bleeding.length, 0, 'no description reaches the next card title');
  assert.equal(pairBetween(pairs, 'shop-card-0-desc', 'shop-card-1-title'), undefined);
  const shop = Hud.buildOverlapReport().find((cell) => cell.viewport === '360x640' && cell.state === 'shop');
  assert.ok(shop, 'the 360x640 shop cell is reported');
  const descriptions = shop.elements.filter((el) => /^shop-card-\d+-desc$/.test(el.id));
  assert.equal(descriptions.length, 6, 'all six shop descriptions are still measured');
  for (const desc of descriptions) {
    assert.ok(desc.h > 0, `${desc.id} has a positive description box`);
  }
});

test('HudOverlap::test_source_css_drives_geometry', () => {
  // The overlap numbers must come from index.html, not from constants that
  // already encode Slice B. Removing either Slice B block makes this fail: the
  // tablet coach rule is gone, or the phone shop min-height is missing.
  const rules = Hud.hudCssRules();
  assert.ok(rules.tabletCoach, 'the 600-1023 media query keeps a body.show-touch #coach rule');
  assert.equal(
    rules.tabletCoachAnchorsTopOnly,
    true,
    'the tablet coach anchors by top only (bottom:auto, height:auto, width:fit-content)',
  );
  assert.equal(rules.tabletCoach.bottom, 'auto', 'the tablet coach clears the show-touch bottom');
  assert.equal(rules.tabletCoach.height, 'auto', 'the tablet coach shrinks to its content');
  assert.equal(rules.tabletCoach.width, 'fit-content', 'the tablet coach is only as wide as its content');
  assert.ok(rules.tabletCoach.top > 0, 'the tablet coach has a top anchor');
  assert.match(rules.tabletCoach.maxWidth ?? '', /min\(560px, 70vw\)/, 'the tablet coach keeps its width cap');

  assert.ok(rules.phoneShopItemMinHeight > 0, 'the <=599px media query keeps a shop item min-height');
  assert.ok(
    rules.phoneShopItemMinHeight >= Hud.SHOP_CARD_CONTENT_HEIGHT,
    `the phone shop min-height (${rules.phoneShopItemMinHeight}px) must cover the card content (${Hud.SHOP_CARD_CONTENT_HEIGHT}px)`,
  );

  // Feed proof: the boxes the overlap check measures use the parsed values.
  assert.equal(Hud.coachBoxFor('768x1024').y, rules.tabletCoach.top, 'the tablet coach y is the parsed top');
  assert.equal(
    Hud.shopCardRowHeightFor('360x640'),
    rules.phoneShopItemMinHeight,
    'the 360 shop row height is the parsed min-height',
  );
});

test('HudOverlap::test_report_matches_doc', () => {
  const cells = Hud.buildOverlapReport();
  assert.equal(cells.length, 16, '4 sizes x 4 states');
  for (const cell of cells) {
    assert.ok(cell.elements.some((el) => el.id === 'minimap'), `${cell.viewport} ${cell.state} counts the minimap`);
    for (const pair of cell.overlaps) {
      assert.ok(pair.area > 0, `${cell.viewport} ${cell.state} overlap has area`);
    }
  }

  const doc = readFileSync(resolve(root, 'docs/pixel-knight/MOBILE-HUD.md'), 'utf8');
  const startMarker = '<!-- hud-overlap:table:start -->';
  const endMarker = '<!-- hud-overlap:table:end -->';
  const start = doc.indexOf(startMarker);
  const end = doc.indexOf(endMarker);
  assert.ok(start >= 0 && end > start, 'the doc has the #143 overlap table markers');
  const table = doc.slice(start + startMarker.length, end).trim();
  assert.equal(table, Hud.overlapTable(cells), 'the #143 doc table matches the script output');
});
