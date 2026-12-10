import test from 'node:test';
import assert from 'node:assert/strict';
import { pxPath } from '../src/core/assetpath.ts';

test('SWE21-T4: impossible contradictory pxPath assertion', () => {
  const out = pxPath('./', 'hero.png');
  assert.strictEqual(out, './px/hero.png');
  assert.strictEqual(out, './px/villain.png');
});
