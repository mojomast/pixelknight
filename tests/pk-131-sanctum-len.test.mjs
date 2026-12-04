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
  traceSeed,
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
  // Same run options as buildReport (slice A sidestep), so this is a true reproduction of row 0.
  const again = await runCell({ encounter: ENCOUNTER, seed: 'FL-1', weight: DEFAULT_WEIGHT, pilot: PILOT, sidestep: true });
  const rebuilt = buildRows([again, ...report.cells.slice(1)]).find((row) => row.seed === 'FL-1');
  assert.deepEqual(rebuilt, report.rows[0], 'FL-1 reproduces byte-for-byte');

  const doc = fs.readFileSync(DOC, 'utf8');
  const a = doc.indexOf(START);
  const b = doc.indexOf(END);
  assert.ok(a !== -1 && b > a, 'SANCTUM-LEN.md has the sanctum-len markers');
  const block = doc.slice(a, b + END.length);
  assert.equal(block, renderReport(report.rows, report.summary), 'the committed doc table is the script output');
});

test('SanctumLen::test_fl2_fl4_blocked_by_path_solid', async () => {
  // Card #131 scope item 2: FL-2 and FL-4 cap because the survivor pilot steers straight at the
  // boss and a seed-placed solid prop sits on that line. The trace pins the blocker; the boss is
  // an ordinary awake target the whole time, so this is not an aggro-radius or gate failure.
  const blocked = [];
  for (const seed of ['FL-2', 'FL-4']) blocked.push(await traceSeed(seed));

  for (const trace of blocked) {
    assert.ok(trace.samples.length >= 2, trace.seed + ' has a trace');
    const maxHp = trace.samples[0]?.boss?.maxHp;
    assert.ok(typeof maxHp === 'number' && maxHp > 0, trace.seed + ' starts with a live boss');

    // The pilot can see and target the boss every second; nothing else captures it.
    assert.ok(
      trace.samples.every((sample) => sample.target === 'boss'),
      trace.seed + ' targets the boss every sampled second',
    );

    // The boss is never damaged: both bodies stay on opposite sides of the blocker.
    assert.ok(
      trace.samples.every((sample) => sample.boss !== null && sample.boss.hp === maxHp),
      trace.seed + ' leaves the boss at full HP',
    );

    // The knight never reaches the pilots 1.75 m attack range.
    assert.ok(
      trace.samples.every((sample) => typeof sample.distance === 'number' && sample.distance > 1.75),
      trace.seed + ' never closes to attack range',
    );
    assert.ok(trace.samples.at(-1).distance > 2.0, trace.seed + ' ends still short of the boss');

    // A room solid lies on the straight spawn->boss line; it is the wedge.
    assert.ok(trace.blockers.length > 0, trace.seed + ' has a solid blocking the spawn->boss path');
    for (const box of trace.blockers) {
      const centerX = (box.minX + box.maxX) / 2;
      const centerZ = (box.minZ + box.maxZ) / 2;
      assert.ok(Math.abs(centerX) < 3, trace.seed + ' blocker sits on the centre approach');
      assert.ok(
        centerZ < trace.start.z && centerZ > trace.bossStart.z,
        trace.seed + ' blocker sits between the knight and the boss',
      );
      assert.ok(box.distance <= trace.playerRadius, trace.seed + ' blocker reaches into the player radius');
    }
  }

  // Control: FL-1 has no solid on the line, closes, and takes boss HP off full.
  const control = await traceSeed('FL-1');
  const controlMax = control.samples[0]?.boss?.maxHp;
  assert.ok(
    control.samples.some((sample) => sample.distance !== null && sample.distance <= 2.0),
    'FL-1 closes to attack range',
  );
  assert.ok(
    control.samples.some((sample) => sample.boss !== null && sample.boss.hp < controlMax),
    'FL-1 damages the boss',
  );
});
