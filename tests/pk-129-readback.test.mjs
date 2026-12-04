import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gradeDiff } from '../src/e2ereadback.ts';

function frame(w, h, rgb) {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = rgb[0];
    data[i * 4 + 1] = rgb[1];
    data[i * 4 + 2] = rgb[2];
    data[i * 4 + 3] = 255;
  }
  return { w, h, data };
}

test('Readback::gradeDiff identical buffers are zero', () => {
  const a = frame(2, 2, [12, 90, 200]);
  assert.equal(gradeDiff(a, a, 8), 0);
  assert.equal(gradeDiff(a, frame(2, 2, [12, 90, 200]), 0), 0);
});

test('Readback::gradeDiff fully different buffers are one', () => {
  assert.equal(gradeDiff(frame(3, 2, [0, 0, 0]), frame(3, 2, [255, 255, 255]), 8), 1);
});

test('Readback::gradeDiff respects the threshold', () => {
  const base = frame(1, 1, [0, 0, 0]);
  assert.equal(gradeDiff(base, frame(1, 1, [8, 8, 8]), 8), 0);
  assert.equal(gradeDiff(base, frame(1, 1, [9, 0, 0]), 8), 1);
  assert.equal(gradeDiff(base, frame(1, 1, [0, 0, 9]), 8), 1);

  const a = { w: 2, h: 1, data: new Uint8Array([0, 0, 0, 255, 10, 10, 10, 255]) };
  const b = { w: 2, h: 1, data: new Uint8Array([8, 8, 8, 255, 20, 20, 20, 255]) };
  assert.equal(gradeDiff(a, b, 8), 0.5);
});

test('Readback::gradeDiff rejects mismatched sizes', () => {
  assert.throws(() => gradeDiff(frame(1, 1, [0, 0, 0]), frame(2, 1, [0, 0, 0]), 8), /size mismatch/);
});

test('Readback::hook exposes readback', () => {
  const game = readFileSync(new URL('../src/game.ts', import.meta.url), 'utf8');
  assert.match(game, /readback:\s*\(\)\s*=>\s*Promise</);
  assert.match(game, /async readback\s*\(/);
  assert.match(game, /createReadback\(/);

  const module = readFileSync(new URL('../src/e2ereadback.ts', import.meta.url), 'utf8');
  assert.match(module, /readRenderTargetPixelsAsync/);
  assert.match(module, /export function createReadback/);
  assert.match(module, /export function gradeDiff/);
});

test('Readback::driver has the flag and column', () => {
  const run = readFileSync(new URL('../scripts/render-matrix/run.mjs', import.meta.url), 'utf8');
  assert.match(run, /args\.includes\('--readback'\)/);
  assert.match(run, /readbackDiff/);
  assert.match(run, /insertReadbackColumn/);
  assert.match(run, /window\.__pkE2E\.readback\(\)/);
});
