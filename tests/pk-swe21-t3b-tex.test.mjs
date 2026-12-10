import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE_VARIATION, tileBrightnessRange } from '../src/core/texsampling.ts';

test('SWE21-T3B: tileBrightnessRange returns expected min/max bounds', () => {
  const def = tileBrightnessRange();
  assert.ok(Math.abs(def.min - (1 - TILE_VARIATION.perTile / 2)) < 1e-12);
  assert.ok(Math.abs(def.max - (1 + TILE_VARIATION.perTile / 2)) < 1e-12);

  assert.deepEqual(tileBrightnessRange(0), { min: 1, max: 1 });
  assert.deepEqual(tileBrightnessRange(-0.2), { min: 1, max: 1 });
  const custom = tileBrightnessRange(0.2);
  assert.ok(Math.abs(custom.min - 0.9) < 1e-12);
  assert.ok(Math.abs(custom.max - 1.1) < 1e-12);
});
