// Approved test (coordinator, O9 card #19). Run:
//   node --experimental-strip-types --test tests/pk-enemies-hook.test.mjs
// Behaviour: with ?e2e=1 the diagnostic handle window.__pk exposes enemies(), a separate
// accessor (snap() and its enemies entries keep their shape) that returns fresh plain objects, one per foe in the
// current room, with position, radius, health and the O5 feel state.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const FIELDS = ['kind', 'alive', 'awake', 'x', 'z', 'r', 'hp', 'hpMax', 'feel'];

function checkEntry(e) {
  for (const f of FIELDS) assert.ok(f in e, 'entry has ' + f);
  assert.equal(typeof e.kind, 'string');
  assert.equal(typeof e.alive, 'boolean');
  assert.equal(typeof e.awake, 'boolean');
  for (const f of ['x', 'z', 'r', 'hp', 'hpMax']) assert.ok(Number.isFinite(e[f]), f + ' is a finite number');
  assert.ok(e.r > 0, 'radius is positive');
  assert.ok(e.hpMax > 0 && e.hp <= e.hpMax, 'hp within hpMax');
  assert.equal(typeof e.feel, 'object');
  assert.equal(typeof e.feel.state, 'string');
  for (const f of ['stateT', 'flinchCd', 'decision']) assert.ok(Number.isFinite(e.feel[f]), 'feel.' + f + ' is a finite number');
}

test('EnemiesHook::test_e2e_exposes_enemies_per_room_as_fresh_plain_objects', async () => {
  const h = await bootGame();
  assert.equal(typeof h.pk.enemies, 'function', '__pk.enemies is exposed under ?e2e=1');

  h.game.startRun('O9');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('cloister', 0, 0);
  h.step(2);

  const a = h.pk.enemies();
  assert.ok(Array.isArray(a), 'enemies() returns an array');
  assert.ok(a.length > 0, 'cloister has foes');
  for (const e of a) checkEntry(e);
  const SNAP_ENEMY_KEYS = ['kind', 'poise', 'poiseMax', 'broken', 'air', 'isElite', 'x', 'z', 'hp', 'maxHp', 'state', 'alive'];
  for (const e of h.pk.snap().enemies) assert.deepEqual(Object.keys(e), SNAP_ENEMY_KEYS, 'snap().enemies keeps its existing shape');
  assert.equal(a.filter((e) => e.alive).length, h.e2e.state().enemiesAlive, 'one entry per foe in the room');

  const b = h.pk.enemies();
  assert.notEqual(a, b, 'a new array per call');
  assert.notEqual(a[0], b[0], 'new objects per call');
  assert.notEqual(a[0].feel, b[0].feel, 'feel is copied, not the live object');
  assert.deepEqual(a, b, 'same values when no frame ran');
  a[0].x += 100;
  a[0].feel.stateT += 100;
  assert.deepEqual(h.pk.enemies()[0], b[0], 'mutating a returned entry does not touch the game');

  for (let i = 0; i < 100; i++) h.pk.enemies();
  assert.deepEqual(h.pk.enemies(), b, 'repeated calls do not change state');

  h.e2e.defeatAll();
  h.step(5);
  await h.clearScreens();
  h.e2e.teleport('courtyard', 0, 0);
  h.step(2);
  const c = h.pk.enemies();
  for (const e of c) checkEntry(e);
  assert.equal(c.filter((e) => e.alive).length, h.e2e.state().enemiesAlive, 'entries follow the room change, no stale foes');
});
