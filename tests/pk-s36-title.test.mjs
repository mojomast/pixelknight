// S36 (#36): with no saved adventure the title has no Continue button. (Its own file: bootApp can
// import src/main.ts once per process.) Run: node --experimental-strip-types --test tests/pk-s36-title.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp } from './harness/game.mjs';

test('Save::test_title_hides_continue_with_no_save', async () => {
  const h = await bootApp({});
  const btn = h.byId('continue-btn');
  assert.ok(btn !== null, 'the Continue button exists');
  assert.ok(btn.hidden === true, 'and is hidden with no save');
  assert.ok(h.byId('play-btn').hidden !== true, 'Begin adventure is still there');
});
