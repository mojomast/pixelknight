// Card #143 MOBILE-HUD-2, slice A: characterisation pins for the current
// layout. These assert what the CSS-derived report measures today; the later
// fix slice is expected to flip the touch-size minimap overlaps to none.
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

      const coach = pairBetween(pairs, 'minimap', 'coach');
      assert.ok(coach, `${size} ${state}: minimap overlaps the docked coach hint`);
      assert.ok(coach.area > 0, `${size} ${state}: minimap × coach has area`);
    }
  }

  // The measured areas, pinned so a later layout change is visible.
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('360x640', 'courtyard'), 'minimap', 'touch-pad').area), 11200);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('390x844', 'courtyard'), 'minimap', 'touch-pad').area), 11200);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('768x1024', 'courtyard'), 'minimap', 'touch-pad').area), 12160);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('360x640', 'courtyard'), 'minimap', 'coach').area), 5440);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('390x844', 'courtyard'), 'minimap', 'coach').area), 5440);
  assert.equal(Math.round(pairBetween(Hud.hudOverlaps('768x1024', 'courtyard'), 'minimap', 'coach').area), 2067);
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
  assert.equal(bleeding.length, 5, 'each of the five following titles is hit by the description above it');
  for (const pair of bleeding) {
    assert.ok(pair.area > 0, `${pair.a} × ${pair.b} has area`);
  }
  assert.equal(Math.round(bleeding.find((pair) => pair.a === 'shop-card-0-desc' || pair.b === 'shop-card-0-desc').area), 4483);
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
