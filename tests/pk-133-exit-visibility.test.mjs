// Card #133 CAM-EXIT, measurement slice. Run:
//   node --experimental-strip-types --test tests/pk-133-exit-visibility.test.mjs
// The report covers every area and viewport, is deterministic, and the table committed
// in docs/pixel-knight/CAM-EXIT.md is exactly what the script renders. This test does
// NOT require every exit to be visible; that is the later fix slice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { AREAS } = await import('../src/content/areas.ts');
const { measureExitVisibility, renderReport, VIEWPORTS } = await import('../scripts/exit-visibility-report.mjs');

const DOC = new URL('../docs/pixel-knight/CAM-EXIT.md', import.meta.url);
const START = '<!-- exit-visibility:start -->';
const END = '<!-- exit-visibility:end -->';

test('ExitVisibility::test_viewports_are_the_owner_supported_list', () => {
  // Kyle 2026-12-04 19:38 ET (card #133): 360x640, 1280x800 and 1920x1080; ultrawide is card #155.
  assert.deepEqual(VIEWPORTS.map((vp) => vp.id), ['360x640', '1280x800', '1920x1080']);
});

test('ExitVisibility::test_report_complete_and_doc_current', () => {
  const rows = measureExitVisibility();

  for (const viewport of VIEWPORTS) {
    for (const area of AREAS) {
      assert.ok(
        rows.some((row) => row.areaId === area.id && row.viewport === viewport.id),
        `${area.id} has an exit row for viewport ${viewport.id}`,
      );
    }
  }

  for (const area of AREAS) {
    assert.ok(
      rows.some((row) => row.areaId === area.id),
      `${area.id} has at least one exit row`,
    );
  }

  const areaIds = new Set(AREAS.map((area) => area.id));
  const viewportIds = new Set(VIEWPORTS.map((viewport) => viewport.id));
  for (const row of rows) {
    assert.ok(areaIds.has(row.areaId), `row names a real area: ${row.areaId}`);
    assert.ok(viewportIds.has(row.viewport), `row names a real viewport: ${row.viewport}`);
    assert.equal(typeof row.onScreen, 'boolean', `${row.areaId} on screen is a boolean`);
    assert.ok(row.offset === null || typeof row.offset === 'number', `${row.areaId} offset is a number or null`);
  }

  assert.deepEqual(measureExitVisibility(), rows, 'two calls measure the same rows');

  const doc = readFileSync(DOC, 'utf8');
  const start = doc.indexOf(START);
  const end = doc.indexOf(END);
  assert.ok(start >= 0 && end > start, 'CAM-EXIT.md has the report markers');
  const committed = doc.slice(start + START.length, end).trim();
  assert.equal(committed, renderReport(rows).trim(), 'CAM-EXIT.md table matches the report output');
});
