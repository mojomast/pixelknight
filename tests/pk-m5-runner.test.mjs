// Approved tests for M5 (#35): scripts/sweep/run.mjs, the resumable parallel sweep runner.
// Bees must not edit this file. Run: node --experimental-strip-types --test tests/pk-m5-runner.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const R = await import('../scripts/sweep/run.mjs');
const cells = (n) => Array.from({ length: n }, (_, i) => ({ id: 'c' + i, weight: { windup: 1 + i / 10 }, encounter: 'e', pilot: 'press', seed: 's' + i }));
const tmp = () => join(mkdtempSync(join(tmpdir(), 'pk-m5-')), 'out.jsonl');
const lines = (f) => readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));

// runSweep({ cells, runner, concurrency, outFile }) runs runner(cell) (async) for every cell with at
// most `concurrency` in flight, appends one JSON line per finished cell to outFile as
// { ...cell, result } and resolves to the array of all records (previous + new), ordered as `cells`.
test('M5Runner::test_runs_every_cell_with_bounded_concurrency', async () => {
  const out = tmp();
  let inFlight = 0; let peak = 0;
  const runner = async (c) => { inFlight++; peak = Math.max(peak, inFlight); await new Promise((r) => setTimeout(r, 5 + (Number(c.id.slice(1)) % 3) * 4)); inFlight--; return { ttk: c.weight.windup * 2 }; };
  const recs = await R.runSweep({ cells: cells(10), runner, concurrency: 3, outFile: out });
  assert.equal(recs.length, 10);
  assert.deepEqual(recs.map((r) => r.id), cells(10).map((c) => c.id), 'records follow cell order');
  assert.ok(peak <= 3 && peak >= 2, 'concurrency bounded and used: ' + peak);
  assert.equal(recs[4].result.ttk, 2.8);
  assert.equal(lines(out).length, 10, 'one line per cell');
});

// Resume: cells whose id is already in outFile are not run again; their stored record is returned.
test('M5Runner::test_resume_skips_done_cells', async () => {
  const out = tmp();
  writeFileSync(out, JSON.stringify({ ...cells(3)[1], result: { ttk: 99 } }) + '\n');
  const ran = [];
  const recs = await R.runSweep({ cells: cells(3), runner: async (c) => { ran.push(c.id); return { ttk: 1 }; }, concurrency: 2, outFile: out });
  assert.deepEqual(ran.sort(), ['c0', 'c2']);
  assert.equal(recs[1].result.ttk, 99);
  assert.equal(lines(out).length, 3);
});

// A runner error does not stop the sweep: that cell's record is { ...cell, result: null, error: message }.
// Errored cells are retried on the next resume (they do not count as done).
test('M5Runner::test_errors_are_recorded_and_retried', async () => {
  const out = tmp();
  const recs = await R.runSweep({ cells: cells(3), runner: async (c) => { if (c.id === 'c1') throw new Error('boom'); return { ttk: 1 }; }, concurrency: 2, outFile: out });
  assert.equal(recs[1].result, null);
  assert.match(recs[1].error, /boom/);
  assert.equal(recs[2].result.ttk, 1);
  const ran = [];
  const again = await R.runSweep({ cells: cells(3), runner: async (c) => { ran.push(c.id); return { ttk: 2 }; }, concurrency: 2, outFile: out });
  assert.deepEqual(ran, ['c1']);
  assert.equal(again[1].result.ttk, 2);
  assert.equal(again[1].error, undefined);
});

// readRecords(outFile): the latest record per id (a later line wins), [] if the file is missing.
// onProgress(done, total) is called after each newly finished cell.
test('M5Runner::test_read_records_and_progress', async () => {
  const out = tmp();
  assert.deepEqual(R.readRecords(out), []);
  writeFileSync(out, [JSON.stringify({ id: 'a', result: { v: 1 } }), JSON.stringify({ id: 'a', result: { v: 2 } }), JSON.stringify({ id: 'b', result: null, error: 'x' })].join('\n') + '\n');
  const recs = R.readRecords(out);
  assert.equal(recs.length, 2);
  assert.equal(recs.find((r) => r.id === 'a').result.v, 2);
  const seen = [];
  const out2 = tmp();
  await R.runSweep({ cells: cells(4), runner: async () => ({}), concurrency: 2, outFile: out2, onProgress: (d, t) => seen.push([d, t]) });
  assert.deepEqual(seen.map((s) => s[0]), [1, 2, 3, 4]);
  assert.ok(seen.every((s) => s[1] === 4));
  assert.ok(existsSync(out2));
});
