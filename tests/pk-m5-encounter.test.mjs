// Approved tests for M5 (#35): the sweep's encounter cell (tests/harness/sweep-encounter.mjs).
// Run: node --experimental-strip-types --test tests/pk-m5-encounter.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell, ENCOUNTERS, hashSeed } from './harness/sweep-encounter.mjs';

// Behaviour: the sweep covers at least three encounter kinds in at least two areas, plus the boss
// as its own case, all on the game's own rosters.
test('M5Encounter::test_encounter_set_covers_card_scope', () => {
  const kinds = new Set(Object.values(ENCOUNTERS).map((e) => e.kind));
  for (const k of ['single', 'trio', 'crowd', 'boss']) assert.ok(kinds.has(k), 'has ' + k);
  for (const k of ['trio', 'crowd']) {
    const areas = new Set(Object.values(ENCOUNTERS).filter((e) => e.kind === k).map((e) => e.area));
    assert.ok(areas.size >= 2, k + ' in two areas');
  }
  assert.equal(hashSeed('a'), hashSeed('a'));
  assert.notEqual(hashSeed('a'), hashSeed('b'));
});

// Behaviour: a cell is reproducible (same inputs, same numbers), a different seed is a different
// sample, the tuning row reaches the knight, and the dodger pilot dodges while the press pilot never does.
test('M5Encounter::test_cell_is_reproducible_and_seed_sensitive', async () => {
  const a = await runCell({ encounter: 'trio-cloister', seed: 's1', pilot: 'dodger', weight: { windup: 0.6 } });
  const b = await runCell({ encounter: 'trio-cloister', seed: 's1', pilot: 'dodger', weight: { windup: 0.6 } });
  assert.deepEqual(a, b, 'same cell, same numbers');
  assert.equal(a.weight.windup, 0.6, 'the row reaches the knight');
  assert.equal(a.weight.damage, 1, 'unset levers stay at today');
  const seeds = await Promise.all(['s2', 's3', 's4'].map((seed) => runCell({ encounter: 'trio-cloister', seed, pilot: 'dodger', weight: { windup: 0.6 } })));
  const sig = (r) => JSON.stringify([r.duration, r.hitsTaken, r.latencyMs, r.dodges]);
  assert.ok(new Set([a, ...seeds].map(sig)).size > 1, 'seeds give different samples');
  const press = await runCell({ encounter: 'trio-cloister', seed: 's1', pilot: 'press' });
  assert.equal(press.dodges, 0);
  assert.ok([a, ...seeds].some((r) => r.dodges > 0), 'the dodger dodges');
  for (const k of ['ttk', 'duration', 'hitsTaken', 'damageTaken', 'timeToDie', 'survived', 'hpLeft', 'latencyMs', 'hitstopPerHit', 'maxHurtChainS', 'hurtShare']) assert.ok(k in a, 'metric ' + k);
});
