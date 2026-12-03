// Tests for #94: Continue must not re-roll the squad of a hall the player quit mid-fight.
// Bug (found by PLAY-B, seed PLAYB-C3): the Magma Forge had 5 mites on entry and 3 after quit + Continue,
// because the room RNG is rebuilt from the seed on Continue instead of resuming where the hall began.
// Rule: the RNG state at hall entry is part of the save, so the same hall comes back with the same foes.
// Saves written before the field exists still load; they re-roll that one hall once.
// Run: node --experimental-strip-types --test tests/pk-s94-room-rng.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const dump = (h) => Object.fromEntries(h.env.storage.map);
const roster = (h) => h.pk.snap().enemies
  .map((e) => `${e.kind}@${e.x.toFixed(3)},${e.z.toFixed(3)}`)
  .sort();

async function enterForge(h, seed) {
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('forge', 0, 0);
  return roster(h);
}

test('SaveRoomRng::test_quit_mid_hall_then_continue_brings_back_the_same_foes', async () => {
  const h = await bootGame();
  const onEntry = await enterForge(h, 'PLAYB-C3');
  assert.ok(onEntry.length >= 3, 'precondition: the forge has a squad');
  h.step(3);
  await h.clearScreens();
  assert.equal(h.pk.snap().roomCleared, false, 'precondition: the hall is not clear');
  h.game.abandon(); // "Quit to title" writes the save

  const h2 = await bootGame({ storage: dump(h) });
  assert.ok(h2.game.continueRun(), 'continue works');
  assert.equal(h2.pk.snap().area, 'forge');
  assert.deepEqual(roster(h2), onEntry, 'same foe kinds and spawn positions as on entry');
});

test('SaveRoomRng::test_two_quit_and_continue_cycles_keep_the_same_foes', async () => {
  const h = await bootGame();
  const onEntry = await enterForge(h, 'PLAYB-C3');
  h.step(3);
  await h.clearScreens();
  h.game.abandon();
  const h2 = await bootGame({ storage: dump(h) });
  assert.ok(h2.game.continueRun());
  h2.step(3);
  await h2.clearScreens();
  h2.game.abandon();
  const h3 = await bootGame({ storage: dump(h2) });
  assert.ok(h3.game.continueRun());
  assert.deepEqual(roster(h3), onEntry, 'a second round trip changes nothing');
});

test('SaveRoomRng::test_save_carries_the_room_rng_and_parse_keeps_it_only_when_valid', async () => {
  const { RUN_KEY, parseRun, serializeRun } = await import('../src/runsave.ts');
  const h = await bootGame();
  await enterForge(h, 'PLAYB-C3');
  h.game.abandon();
  const saved = JSON.parse(dump(h)[RUN_KEY]);
  assert.ok(Number.isInteger(saved.rng) && saved.rng >= 0 && saved.rng <= 0xffffffff, 'the save holds the hall-entry rng state');

  const run = parseRun(JSON.stringify(saved));
  assert.equal(run.rng, saved.rng, 'a valid state survives a parse');
  for (const bad of ['x', -1, 1.5, 2 ** 32, null, {}, [1]]) {
    const parsed = parseRun(JSON.stringify({ ...saved, rng: bad }));
    assert.ok(parsed !== null, 'a bad rng value does not cost the whole adventure');
    assert.ok(!('rng' in parsed), 'and the bad value is dropped: ' + JSON.stringify(bad));
  }
  assert.deepEqual(parseRun(serializeRun(run)), run, 'round trip with the field');
});

test('SaveRoomRng::test_an_old_save_without_the_field_still_continues', async () => {
  const { RUN_KEY } = await import('../src/runsave.ts');
  const h = await bootGame();
  await enterForge(h, 'PLAYB-C3');
  h.game.abandon();
  const storage = dump(h);
  const old = JSON.parse(storage[RUN_KEY]);
  delete old.rng; // what a save written before #94 looks like
  storage[RUN_KEY] = JSON.stringify(old);

  const h2 = await bootGame({ storage });
  assert.ok(h2.game.hasSavedRun(), 'the old save is still offered');
  assert.ok(h2.game.continueRun(), 'and it continues');
  assert.equal(h2.pk.snap().area, 'forge');
  assert.ok(h2.pk.snap().enemies.length > 0, 'the hall has a squad (it may differ from the first entry, once)');
});

test('SaveRoomRng::test_rng_state_round_trips_through_the_generator', async () => {
  const { SeededRng } = await import('../src/rng.ts');
  const a = new SeededRng('STATE-1');
  a.next();
  a.next();
  const state = a.getState();
  const forward = [a.next(), a.next(), a.next()];
  const b = new SeededRng('OTHER');
  b.setState(state);
  assert.deepEqual([b.next(), b.next(), b.next()], forward, 'setState resumes the same draws');
});
