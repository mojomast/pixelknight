// Approved tests (card #51): the pure helpers behind the post-processing budget (scripts/perf/stats.mjs).
//   node --experimental-strip-types --test tests/pk-p51-perf-stats.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { median, summarize, pctReduction, validateBudget, renderTable, TIERS } from '../scripts/perf/stats.mjs';

const pass = (ms) => ({ ms });
const GOOD = {
  schema: 1,
  card: 51,
  method: { rasteriser: 'SwiftShader (software, WebGL2 backend)', unit: 'ms, software rasteriser: use as ratios only', resolution: [1280, 720], frames: 15, rounds: 3, focusY: 0.5, scene: 'fixed synthetic diorama' },
  passes: { scene: pass(10), dof: { before: pass(20), after: pass(10) }, bloom: pass(15), lut: pass(4), gtao: pass(12) },
  tiers: {
    low: { active: ['scene', 'lut'], totalBefore: 14, totalAfter: 14 },
    medium: { active: ['scene', 'dof', 'bloom', 'lut'], totalBefore: 50, totalAfter: 40 },
    high: { active: ['scene', 'dof', 'bloom', 'lut'], totalBefore: 50, totalAfter: 40 },
    ultra: { active: ['scene', 'dof', 'bloom', 'lut', 'gtao'], totalBefore: 62, totalAfter: 52 },
  },
  dof: { fetchesBefore: 9, fetchesAfterAvg: 4.7, reductionPct: 50, psnrDb: 41.2, focusY: 0.5 },
};

test('PerfStats::test_median_and_summarize', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
  assert.throws(() => median([]));
  const s = summarize([5, 1, 3, 2, 4]);
  assert.deepEqual([s.n, s.median, s.min, s.max], [5, 3, 1, 5]);
});

test('PerfStats::test_pct_reduction', () => {
  assert.equal(pctReduction(20, 10), 50);
  assert.equal(pctReduction(30, 20), 33.3);
  assert.equal(pctReduction(10, 12), -20);
  assert.throws(() => pctReduction(0, 1));
});

test('PerfStats::test_validate_accepts_a_consistent_budget', () => {
  assert.deepEqual(validateBudget(GOOD), []);
  assert.deepEqual(TIERS, ['low', 'medium', 'high', 'ultra']);
});

test('PerfStats::test_validate_rejects_invented_or_inconsistent_numbers', () => {
  const clone = () => structuredClone(GOOD);
  let b = clone(); b.dof.reductionPct = 80;
  assert.ok(validateBudget(b).some((e) => /reductionPct/.test(e)), 'stated percentage must equal the measured passes');
  b = clone(); delete b.tiers.ultra;
  assert.ok(validateBudget(b).some((e) => /ultra/.test(e)), 'every tier is required');
  b = clone(); b.method.unit = 'ms';
  assert.ok(validateBudget(b).some((e) => /ratio/i.test(e)), 'software times must be labelled as ratios');
  b = clone(); b.passes.dof.after.ms = 25;
  assert.ok(validateBudget(b).some((e) => /dof/i.test(e)), 'the after pass must not cost more than before');
  b = clone(); b.tiers.low.active = ['scene', 'dof'];
  assert.ok(validateBudget(b).some((e) => /low/.test(e)), 'low skips DoF and bloom');
  b = clone(); b.tiers.high.totalAfter = -1;
  assert.ok(validateBudget(b).some((e) => /high/.test(e)));
  b = clone(); b.dof.psnrDb = 12;
  assert.ok(validateBudget(b).some((e) => /psnr/i.test(e)), 'the look must stay within 30 dB of the baseline');
});

test('PerfStats::test_render_table_has_one_row_per_tier_and_ratios', () => {
  const t = renderTable(GOOD);
  const lines = t.split('\n');
  for (const tier of TIERS) assert.ok(lines.some((l) => l.startsWith('| ' + tier + ' |')), 'row for ' + tier);
  assert.match(t, /\| high \| scene, dof, bloom, lut \| 50\.0 \| 40\.0 \| -20\.0% \|/, 'frame before, after, change');
  assert.match(t, /\| low \| scene, lut \| 14\.0 \| 14\.0 \| 0\.0% \|/);
  assert.match(t, /\| dof \| 20\.0 \| 10\.0 \| 2\.00x \| 1\.00x \|/, 'pass cost and its ratio to the scene-only pass');
  assert.match(t, /\| bloom \| 15\.0 \| 15\.0 \| 1\.50x \| 1\.50x \|/);
  assert.equal(renderTable(GOOD), t, 'deterministic');
});

test('PerfStats::test_render_table_lists_repeat_runs_when_present', () => {
  const b = structuredClone(GOOD);
  assert.doesNotMatch(renderTable(b), /Repeat runs/);
  b.dof.repeatReductionPct = [44.1, 50, 47.3];
  const t = renderTable(b);
  assert.match(t, /Repeat runs of the whole measurement \(3\): DoF reduction 44\.1%, 50\.0%, 47\.3%; the table above is the median run\./);
  assert.deepEqual(validateBudget(b), []);
});
