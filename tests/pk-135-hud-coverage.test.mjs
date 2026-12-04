// Card #135 slice 1: the HUD coverage report and the MOBILE-HUD.md table.
// Run: node --experimental-strip-types --test tests/pk-135-hud-coverage.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const Hud = await import('../scripts/hud-coverage-report.mjs');

test('HudCoverage::test_math', () => {
  // Two 50x50 rects overlap in a 25x25 square: 2500 + 2500 - 625 = 4375.
  const rects = [
    { x: 0, y: 0, w: 50, h: 50 },
    { x: 25, y: 25, w: 50, h: 50 },
  ];
  assert.equal(Hud.unionArea(rects, 100, 100), 4375);
  assert.equal(Hud.unionArea(rects, 60, 60), 3100, 'area is clipped to the viewport');

  const elements = [
    { id: 'a', x: 0, y: 0, w: 50, h: 50 },
    { id: 'b', x: 25, y: 25, w: 50, h: 50 },
    { id: 'c', x: 200, y: 200, w: 10, h: 10 },
  ];
  const pairs = Hud.overlapPairs(elements);
  assert.deepEqual(pairs, [{ a: 'a', b: 'b', area: 625 }], 'only the intersecting pair is reported, largest first');
  assert.equal(Hud.unionArea([], 100, 100), 0);
  assert.equal(Hud.unionArea([{ x: 100, y: 100, w: 10, h: 10 }], 100, 100), 0, 'wholly off-screen rects add nothing');
});

test('HudCoverage::test_report_and_doc', () => {
  const cells = Hud.buildReport();
  assert.equal(Hud.SIZES.length, 4);
  assert.equal(Hud.STATES.length, 4);
  assert.equal(cells.length, 16, '4 sizes x 4 states');

  for (const size of Hud.SIZES) {
    for (const state of Hud.STATES) {
      const cell = cells.find((item) => item.viewport === size.id && item.state === state);
      assert.ok(cell, `${size.id} ${state} is reported`);
      assert.equal(cell.w, size.w);
      assert.equal(cell.h, size.h);
      assert.ok(cell.elements.length > 0, `${size.id} ${state} has elements`);
      assert.ok(cell.coveragePercent > 0 && cell.coveragePercent <= 100, `${size.id} ${state} coverage in range`);
      assert.ok(cell.coverageArea <= size.w * size.h, `${size.id} ${state} union is clipped`);
      const ids = new Set(cell.elements.map((el) => el.id));
      assert.equal(ids.size, cell.elements.length, `${size.id} ${state} element ids are unique`);
      for (const el of cell.elements) {
        assert.ok(el.w > 0 && el.h > 0, `${size.id} ${state} ${el.id} has a positive rect`);
        assert.ok(el.percent > 0 && el.percent <= 100, `${size.id} ${state} ${el.id} percent in range`);
      }
      for (const pair of cell.overlaps) {
        assert.ok(ids.has(pair.a) && ids.has(pair.b), `${size.id} ${state} overlap names live elements`);
        assert.ok(pair.area > 0, `${size.id} ${state} overlap has area`);
      }
      const maxElement = Math.max(...cell.elements.map((el) => el.area));
      assert.ok(cell.coverageArea >= maxElement, 'union covers at least the largest element');
    }
  }

  const doc = readFileSync(resolve(root, 'docs/pixel-knight/MOBILE-HUD.md'), 'utf8');
  const start = doc.indexOf('<!-- hud-coverage:table:start -->');
  const end = doc.indexOf('<!-- hud-coverage:table:end -->');
  assert.ok(start >= 0 && end > start, 'the doc has the coverage table markers');
  const table = doc.slice(start + '<!-- hud-coverage:table:start -->'.length, end).trim();
  assert.equal(table, Hud.coverageTable(cells), 'the doc table matches the script output');

  const afterCells = Hud.buildReportAfter();
  assert.equal(afterCells.length, 16, '4 sizes x 4 states after applying card #135');
  const afterStart = doc.indexOf('<!-- hud-coverage:after:start -->');
  const afterEnd = doc.indexOf('<!-- hud-coverage:after:end -->');
  assert.ok(afterStart >= 0 && afterEnd > afterStart, 'the doc has the after coverage table markers');
  const afterTable = doc.slice(afterStart + '<!-- hud-coverage:after:start -->'.length, afterEnd).trim();
  assert.equal(afterTable, Hud.coverageTable(afterCells), 'the after doc table matches the script output');
});
