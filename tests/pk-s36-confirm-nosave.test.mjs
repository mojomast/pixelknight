// S36 follow-up (#36): with no saved adventure, "Begin adventure" starts at once (nothing to overwrite).
// Own file because bootApp imports src/main.ts once per process.
// Run: node --experimental-strip-types --test tests/pk-s36-confirm-nosave.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp } from './harness/game.mjs';

test('Confirm::test_begin_adventure_starts_at_once_with_no_save', async () => {
  const h = await bootApp({});
  h.byId('play-btn').click();
  h.step(10);
  await h.clearScreens();
  assert.equal(h.e2e.state().mode, 'playing', 'no save, no question');
  const prompt = h.byId('begin-confirm');
  assert.ok(prompt === null || prompt.hidden === true, 'the prompt never opened');
});
