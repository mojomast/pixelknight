// Approved test (coordinator, O9 card #19). Run:
//   node --experimental-strip-types --test tests/pk-enemies-hook-plain.test.mjs
// Behaviour: on a plain page load (no ?e2e=1) the diagnostic handle does not expose enemies().
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

test('EnemiesHookPlain::test_plain_load_does_not_expose_enemies', async () => {
  const h = await bootGame({ e2e: false });
  assert.equal(h.e2e, undefined, 'no e2e hook on a plain load');
  assert.ok(h.pk && typeof h.pk.snap === 'function', '__pk diagnostic handle still present');
  assert.ok(!('enemies' in h.pk), '__pk.enemies is not exposed without ?e2e=1');
});
