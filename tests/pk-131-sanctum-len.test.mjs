// Card #131 slice 1. Measurement only: the sanctum boss length report.
// Run: node --experimental-strip-types --test tests/pk-131-sanctum-len.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCell } from './harness/sweep-encounter.mjs';
import {
  ENCOUNTER,
  PILOT,
  SEEDS,
  buildRows,
  collectReport,
  renderReport,
} from '../scripts/sanctum-length-report.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';

const DOC = new URL('../docs/pixel-knight/SANCTUM-LEN.md', import.meta.url);
const START = '<!-- sanctum-len:start -->';
const END = '<!-- sanctum-len:end -->';

test('SanctumLen::test_report_and_doc', async () => {
  const report = await collectReport();

  assert.equal(report.rows.length, 6, 'the report covers six seeds');
  assert.deepEqual(report.rows.map((row) => row.seed), SEEDS, 'one row per FL seed, in order');
  assert.equal(SEEDS.length, 6);

  for (const row of report.rows) {
    assert.ok(['cleared', 'died', 'capped'].includes(row.outcome), row.seed + ' has an outcome');
    assert.ok(['engaged', 'not engaged'].includes(row.classification), row.seed + ' has a classification');
    assert.ok(typeof row.duration === 'number', row.seed + ' has a duration');
    assert.ok(typeof row.foesSeen === 'number', row.seed + ' has a foes-seen count');
    assert.ok(row.bossHp === null || typeof row.bossHp === 'number', row.seed + ' has a boss HP at end');
  }

  const cleared = report.rows.filter((row) => row.outcome === 'cleared').length;
  assert.equal(report.summary.cleared, cleared, 'the summary clear count matches the rows');
  assert.equal(report.summary.runs, 6);

  // Same seed, same cell: the report is deterministic.
  const again = await runCell({ encounter: ENCOUNTER, seed: 'FL-1', weight: DEFAULT_WEIGHT, pilot: PILOT });
  const rebuilt = buildRows([again, ...report.cells.slice(1)]).find((row) => row.seed === 'FL-1');
  assert.deepEqual(rebuilt, report.rows[0], 'FL-1 reproduces byte-for-byte');

  const doc = fs.readFileSync(DOC, 'utf8');
  const a = doc.indexOf(START);
  const b = doc.indexOf(END);
  assert.ok(a !== -1 && b > a, 'SANCTUM-LEN.md has the sanctum-len markers');
  const block = doc.slice(a, b + END.length);
  assert.equal(block, renderReport(report.rows, report.summary), 'the committed doc table is the script output');
});
