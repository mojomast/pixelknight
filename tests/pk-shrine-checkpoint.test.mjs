// Approved tests for R1 (#28, coordinator). Bees must not edit this file. Run:
//   node --experimental-strip-types --test tests/pk-shrine-checkpoint.test.mjs
// Behaviour: shrines are checkpoints. Reviving at one costs no score, and touching one
// refills revives to two.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

// Every shrine area places its shrine here (see the shrine extra in src/game.ts).
const SHRINE = { x: 0.2, z: 6.1 };

const start = async (seed) => {
  const h = await bootGame();
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  return h;
};

const earnScore = async (h) => {
  h.e2e.teleport('cloister', 0, 0);
  h.step(2);
  h.e2e.defeatAll();
  h.step(30);
  await h.clearScreens();
  return h.pk.snap().score;
};

test('Shrine::test_revive_at_shrine_keeps_score', async () => {
  const h = await start('SHRINE-SCORE');
  const earned = await earnScore(h);
  assert.ok(earned > 0, 'the run has a score to lose before the knight falls');

  h.e2e.teleport('courtyard', 0, 0);
  h.step(2);
  const before = h.pk.snap();
  assert.equal(before.revives, 2, 'a fresh run starts with two revives');
  assert.ok(await h.waitForDeath(), 'the knight falls');
  h.step(5);
  await h.clearScreens();

  const after = h.pk.snap();
  assert.equal(after.player.alive, true, 'the knight was revived at the shrine checkpoint');
  assert.equal(after.runOver, false, 'reviving does not end the run');
  assert.equal(after.revives, 1, 'one revive was spent');
  assert.equal(after.score, before.score, 'reviving at a shrine leaves the score unchanged');
});

test('Shrine::test_shrine_refills_revives_to_two', async () => {
  const h = await start('SHRINE-REFILL');
  h.e2e.teleport('courtyard', 0, 0);
  h.step(2);
  assert.ok(await h.waitForDeath(), 'the knight falls');
  h.step(5);
  await h.clearScreens();
  assert.equal(h.pk.snap().revives, 1, 'one revive was spent');

  h.e2e.defeatAll();
  h.step(40); // the default combat feel has longer hit-stop, so give the kills time to land
  h.e2e.teleport('courtyard', SHRINE.x, SHRINE.z);
  h.step(5);
  await h.clearScreens();
  assert.equal(h.pk.snap().revives, 2, 'touching a shrine refills revives to two');
  assert.equal(h.pk.snap().player.hp, h.pk.snap().player.maxHp, 'the shrine also heals, as a checkpoint');
});
