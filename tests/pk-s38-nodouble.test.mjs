// Tests for #38: save and continue must not pay score and shards twice.
// Bug: a hall's foes are rebuilt in full on Continue, but the save kept the score, shards and kills already
// paid for the foes that were beaten before quitting, so beating them again paid them a second time.
// Rule: an adventure resumed in a hall that is not yet clear is credited exactly as it stood when the knight
// walked into that hall. A hall that was already clear keeps everything it paid.
// Run: node --experimental-strip-types --test tests/pk-s38-nodouble.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const dump = (h) => Object.fromEntries(h.env.storage.map);
const ATTACK = 7; // right trigger on the harness pad

/** Walk into the forge, then beat exactly part of the squad by hand. */
async function enterAndBeatOne(h) {
  h.game.startRun('S38-A');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('forge', 0, 0);
  h.step(3);
  await h.clearScreens();
  const entry = h.pk.snap();
  for (let n = 0; n < 400 && h.pk.snap().score === entry.score; n++) {
    const snap = h.pk.snap();
    const foe = snap.enemies.filter((e) => e.alive)
      .sort((a, b) => Math.hypot(a.x - snap.player.x, a.z - snap.player.z) - Math.hypot(b.x - snap.player.x, b.z - snap.player.z))[0];
    h.e2e.teleport('forge', foe.x, foe.z + 0.8);
    h.step(1);
    h.press(ATTACK, 3);
    h.step(3);
  }
  return entry;
}

test('SaveNoDouble::test_partly_cleared_hall_resumes_at_its_entry_score_and_shards', async () => {
  const h = await bootGame();
  const entry = await enterAndBeatOne(h);
  const mid = h.pk.snap();
  assert.ok(mid.score > entry.score, 'precondition: part of the squad was beaten and paid');
  assert.ok(h.e2e.state().enemiesAlive > 0, 'precondition: the hall is not clear');
  assert.equal(mid.roomCleared, false);
  h.game.abandon(); // "Quit to title" writes the save
  const h2 = await bootGame({ storage: dump(h) });
  assert.ok(h2.game.continueRun());
  h2.step(10);
  await h2.clearScreens();
  const back = h2.pk.snap();
  assert.equal(back.area, 'forge');
  assert.ok(h2.e2e.state().enemiesAlive > 0, 'the whole squad is back');
  assert.equal(back.score, entry.score, 'score is what it was on entering the hall, so the squad is not paid twice');
  assert.equal(back.runShards, entry.runShards, 'and so are the shards');
});

test('SaveNoDouble::test_cleared_hall_keeps_what_it_paid', async () => {
  const h = await bootGame();
  h.game.startRun('S38-B');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('forge', 0, 0);
  h.step(3);
  await h.clearScreens();
  h.e2e.defeatAll();
  h.step(40);
  await h.clearScreens();
  const done = h.pk.snap();
  assert.equal(done.roomCleared, true);
  assert.ok(done.score > 0);
  h.game.abandon();
  const h2 = await bootGame({ storage: dump(h) });
  assert.ok(h2.game.continueRun());
  h2.step(10);
  await h2.clearScreens();
  const back = h2.pk.snap();
  assert.equal(back.score, done.score, 'a hall that was already clear keeps its score');
  assert.equal(back.runShards, done.runShards, 'and its shards');
});
