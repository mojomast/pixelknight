// Card #127 (measurement only): can the Knight reach the Sovereign Beetle's phase-2 add-wave shades?
// Run:
//   node --experimental-strip-types --test tests/pk-127-sanctum-adds.test.mjs
// The report covers all six sanctum seeds, is deterministic on a pinned cell, and the doc's two
// tables are exactly what the script renders from the committed cells.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCell } from './harness/sweep-encounter.mjs';

const R = await import('../scripts/sanctum-adds-report.mjs');
const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const DOC = new URL('../docs/pixel-knight/SANCTUM-ADDS.md', import.meta.url);

function block(doc, name) {
  const a = doc.indexOf(`<!-- ${name}:start -->`);
  const b = doc.indexOf(`<!-- ${name}:end -->`);
  assert.ok(a !== -1 && b > a, `SANCTUM-ADDS.md has the ${name} markers`);
  return doc.slice(a + `<!-- ${name}:start -->`.length, b).trim();
}

test('SanctumAdds::test_report_and_doc', async () => {
  assert.deepEqual(R.SEEDS, ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'], 'the report covers all six sanctum seeds');

  const cells = R.committedCells();
  assert.equal(cells.length, 6, 'one committed survivor cell per sanctum seed');
  assert.deepEqual(cells.map((cell) => cell.seed).sort(), [...R.SEEDS].sort());

  const rows = R.reportFromResults();
  assert.deepEqual(rows.map((row) => row.seed), R.SEEDS, 'rows are in seed order');
  for (const row of rows) {
    assert.ok(row.shadesSpawned === 0 || row.shadesSpawned === 2, row.seed + ' spawns the two-shade wave or none');
    assert.equal(typeof row.duration, 'number');
    assert.ok(row.timeToDie === null || typeof row.timeToDie === 'number');
  }

  const summary = R.summarize(rows);
  assert.equal(summary.runs, 6);
  assert.equal(summary.withAdds, 4, 'FL-1, FL-3, FL-5 and FL-6 reach phase 2');
  assert.equal(summary.verdict, R.REACHABLE);

  const doc = fs.readFileSync(DOC, 'utf8');
  assert.equal(block(doc, 'table'), R.renderTable(rows), 'the per-seed doc table is the script output');
  assert.equal(block(doc, 'shades'), R.renderShadeTable(rows), 'the per-shade doc table is the script output');
  assert.ok(doc.includes(R.REACHABLE), 'the doc states the one measured answer');
  assert.ok(!doc.includes(R.UNREACHABLE_PREFIX), 'the doc does not also claim an unreachable path');

  // The committed FL-5 cell is the one that decides the card: both shades survive the knight.
  const committed = cells.find((cell) => cell.seed === 'FL-5');
  assert.equal(committed.survived, false);
  assert.ok(committed.timeToDie !== null);
  assert.equal(committed.foes.filter((kind) => kind === 'shade').length, 2);
  assert.deepEqual(committed.left, ['shade:patrol:4/5@1.7,-4.4', 'shade:recover:2/5@-1.7,-5.8']);

  // Live FL-5 on this build (#140 eight-wave phases): the committed cell above predates #140 and
  // stays pinned as the #127 answer. Live, the wave still fires (40 shades), every shade dies, the
  // knight survives, the fight sits in the 60-90 s band, and the same seed repeats exactly.
  const live = await runCell({ encounter: R.ENCOUNTER, seed: 'FL-5', weight: DEFAULT_WEIGHT, pilot: R.PILOT });
  assert.deepEqual(live.left, [], 'no foe survives the live FL-5 fight');
  assert.equal(live.survived, true);
  assert.equal(live.timeToDie, null);
  assert.equal(live.foes.filter((kind) => kind === 'shade').length, 40, 'the phase waves spawn 40 shades');
  assert.ok(live.foes.includes('boss'));
  assert.ok(live.duration >= 60 && live.duration <= 90, 'live FL-5 fight is in the 60-90 s band: ' + live.duration);
  const again = await runCell({ encounter: R.ENCOUNTER, seed: 'FL-5', weight: DEFAULT_WEIGHT, pilot: R.PILOT });
  assert.deepEqual(again.left, live.left, 'the same seed leaves the same foes');
  assert.equal(again.timeToDie, live.timeToDie, 'the same seed ends at the same frame');
  assert.equal(again.duration, live.duration, 'the same seed lasts the same time');
});
  assert.deepEqual(live.left, committed.left, 'FL-5 leaves the same two damaged shades');
  assert.equal(live.survived, false);
  assert.ok(live.timeToDie !== null);
  const again = await runCell({ encounter: R.ENCOUNTER, seed: 'FL-5', weight: DEFAULT_WEIGHT, pilot: R.PILOT });
  assert.deepEqual(again.left, live.left, 'the same seed leaves the same shades');
  assert.equal(again.timeToDie, live.timeToDie, 'the same seed dies at the same frame');
});

test('SanctumAdds::analyze_cell_parses_shade_end_state', () => {
  const cell = {
    seed: 'FL-5',
    survived: false,
    duration: 8.65,
    timeToDie: 8.65,
    foes: ['boss', 'shade', 'shade'],
    left: ['shade:patrol:4/5@1.7,-4.4', 'shade:recover:2/5@-1.7,-5.8'],
  };
  const row = R.analyzeCell(cell);
  assert.equal(row.shadesSpawned, 2);
  assert.deepEqual(row.shadesLeft.map((s) => [s.hp, s.maxHp, s.x, s.z]), [[4, 5, 1.7, -4.4], [2, 5, -1.7, -5.8]]);
  assert.equal(R.decide([row]), R.REACHABLE, 'a shade that lost HP was reached');
  const untouched = R.analyzeCell({
    seed: 'FL-X', survived: true, duration: 12, timeToDie: null,
    foes: ['boss', 'shade'], left: ['shade:patrol:5/5@1.7,-4.4'],
  });
  assert.match(R.decide([untouched]), /^unreachable shade path at 1\.7,-4\.4 - needs a separate defect card$/);
});
