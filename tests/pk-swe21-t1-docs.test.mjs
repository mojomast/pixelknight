import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('SWE21-T1: docs/swe21-smoke.md has the two required lines', () => {
  const raw = readFileSync('docs/swe21-smoke.md', 'utf8');
  const lines = raw.trimEnd().split(/\r?\n/);
  assert.deepEqual(lines, [
    '# SWE-2.1 Bee Smoke Test',
    'Verified on pixelknight throwaway branch.',
  ]);
});
