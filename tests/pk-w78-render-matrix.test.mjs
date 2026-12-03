import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKENDS,
  TIERS,
  THRESHOLDS,
  cells,
  summarizeFrames,
  judgeCell,
  renderMatrix,
  ratios,
} from '../scripts/render-matrix/report.mjs';

function goodCell(backend = 'webgpu', tier = 'low') {
  return {
    backend,
    tier,
    booted: true,
    actualBackend: backend === 'webgpu' ? 'WebGPU' : 'WebGL2',
    consoleErrors: [],
    firstFrameMs: 1200,
    frameMs: [16, 17, 18],
    gradeDiff: 0.5,
    screenshot: `${backend}-${tier}.png`,
  };
}

test('RenderMatrix::cells', () => {
  assert.deepEqual(BACKENDS, ['webgpu', 'webgl2']);
  assert.deepEqual(TIERS, ['low', 'medium', 'high', 'ultra']);
  const list = cells();
  assert.equal(list.length, 8);
  assert.deepEqual(list.map((cell) => `${cell.backend}/${cell.tier}`), [
    'webgpu/low',
    'webgpu/medium',
    'webgpu/high',
    'webgpu/ultra',
    'webgl2/low',
    'webgl2/medium',
    'webgl2/high',
    'webgl2/ultra',
  ]);
});

test('RenderMatrix::summarizeFrames', () => {
  assert.deepEqual(summarizeFrames([]), { n: 0, median: null, p95: null, mean: null });
  assert.deepEqual(summarizeFrames([10, 20, 30, 40]), { n: 4, median: 25, p95: 40, mean: 25 });
  assert.deepEqual(summarizeFrames([5, 1, 3]), { n: 3, median: 3, p95: 5, mean: 3 });
  const input = [3, 1, 2];
  summarizeFrames(input);
  assert.deepEqual(input, [3, 1, 2], 'does not mutate the input');
});

test('RenderMatrix::all', () => {
  const good = judgeCell(goodCell());
  assert.equal(good.pass, true);
  assert.deepEqual(good.reasons, []);
  assert.deepEqual(good.checks, { boots: true, backend: true, errors: true, firstFrame: true, grade: true });
  assert.deepEqual(good.frames, { n: 3, median: 17, p95: 18, mean: 17 });

  const noBoot = judgeCell({ ...goodCell(), booted: false });
  assert.equal(noBoot.pass, false);
  assert.deepEqual(noBoot.reasons, ['did not boot']);

  const fellBack = judgeCell({ ...goodCell('webgpu'), actualBackend: 'WebGL2' });
  assert.equal(fellBack.pass, false);
  assert.deepEqual(fellBack.reasons, ['fell back to WebGL2']);

  const wrongBackend = judgeCell({ ...goodCell('webgl2'), actualBackend: null });
  assert.equal(wrongBackend.pass, false);
  assert.match(wrongBackend.reasons[0], /backend used none, expected WebGL2/);

  const errors = judgeCell({ ...goodCell(), consoleErrors: ['boom'] });
  assert.equal(errors.pass, false);
  assert.match(errors.reasons[0], /1 console error\(s\), max 0/);

  const exact = judgeCell({ ...goodCell(), firstFrameMs: THRESHOLDS.firstFrameMs });
  assert.equal(exact.pass, false);
  assert.match(exact.reasons[0], /first frame 3000 ms, max 3000 ms/);

  const under = judgeCell({ ...goodCell(), firstFrameMs: THRESHOLDS.firstFrameMs - 1 });
  assert.equal(under.checks.firstFrame, true);
  assert.equal(under.pass, true);

  const slow = judgeCell({ ...goodCell(), firstFrameMs: null });
  assert.equal(slow.pass, false);
  assert.deepEqual(slow.reasons, ['no first frame']);

  const weakGrade = judgeCell({ ...goodCell(), gradeDiff: 0.01 });
  assert.equal(weakGrade.pass, false);
  assert.match(weakGrade.reasons[0], /HD-2D diff 0\.01, min 0\.02/);

  const noGrade = judgeCell({ ...goodCell(), gradeDiff: null });
  assert.equal(noGrade.pass, false);
  assert.deepEqual(noGrade.reasons, ['HD-2D grade not measured']);

  const judged = cells().map((cell, index) =>
    judgeCell({
      ...goodCell(cell.backend, cell.tier),
      frameMs: Array.from({ length: 4 }, (_, n) => 10 + index + n),
    }),
  );
  const table = renderMatrix(judged, { measuredOn: 'test machine' });
  assert.match(table, /^Measured on: test machine$/m);
  const rows = table.split('\n').filter((line) => /^\| (webgpu|webgl2) \|/.test(line));
  assert.equal(rows.length, 8);
  assert.ok(rows.every((line) => line.endsWith('| PASS |')));
  assert.match(table, /### Facts and predictions/);
  assert.match(
    table,
    /^- Measured: every number in the table above, on the machine named on the first line\.$/m,
  );
  assert.match(
    table,
    /^- Not measured \(predictions only\): performance on real GPUs\. Software-rasteriser frame times are ratios between cells, not hardware predictions\.$/m,
  );

  const baseline = judgeCell({ ...goodCell('webgl2', 'low'), frameMs: [20] });
  const half = judgeCell({ ...goodCell('webgpu', 'low'), frameMs: [10] });
  const missing = judgeCell({ ...goodCell('webgpu', 'medium'), frameMs: [] });
  const r = ratios([half, missing, baseline]);
  assert.equal(r[0], 0.5);
  assert.equal(r[1], null);
  assert.equal(r[2], 1);

  const failedTable = renderMatrix([judgeCell({ ...goodCell(), booted: false })], { measuredOn: 'x' });
  assert.match(failedTable, /FAIL: did not boot/);
});
