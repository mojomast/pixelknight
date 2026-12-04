// Tests for #72: the run save is a versioned document. Written for these rules:
//  - an older shape loads, field by field, through a migration chain;
//  - a corrupt save is kept (copied aside) instead of silently replaced by the next autosave;
//  - a save from a newer version is refused with a message, not a crash, and is also kept.
// Rule of thumb for the player: nothing here may erase progress without the player's say.
// Run: node --experimental-strip-types --test tests/pk-s72-save-format.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bootGame } from './harness/game.mjs';

const R = await import('../src/runsave.ts');
const fixture = () => readFileSync(new URL('./fixtures/run-v1-s36.json', import.meta.url), 'utf8');
const memory = (seed = {}) => {
  const map = new Map(Object.entries(seed));
  return { map, getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => void map.set(k, String(v)) };
};
const dump = (h) => Object.fromEntries(h.env.storage.map);

test('SaveFormat::test_previous_shape_loads_field_by_field', () => {
  // tests/fixtures/run-v1-s36.json is a save exactly as #36 wrote it (version 1, before the #94 `rng` field).
  const found = R.inspectRun(fixture());
  assert.equal(found.status, 'ok');
  assert.equal(found.migratedFrom, null, 'it is the current version, so nothing was migrated');
  const run = found.run;
  const doc = JSON.parse(fixture());
  for (const [key, value] of Object.entries(doc)) assert.deepEqual(run[key], value, 'field ' + key);
  assert.ok(!('rng' in run), 'a save from before #94 has no rng, and none is invented');
  assert.deepEqual(R.parseRun(fixture()), run, 'parseRun agrees with inspectRun');
});

test('SaveFormat::test_migration_chain_runs_each_step_in_order', () => {
  const table = {
    1: (d) => ({ ...d, step1: true, order: [...(d.order ?? []), 1] }),
    2: (d) => ({ ...d, step2: true, order: [...(d.order ?? []), 2] }),
  };
  const out = R.migrateRunDocument({ v: 1, keep: 'me' }, 1, 3, table);
  assert.deepEqual(out, { v: 3, keep: 'me', step1: true, step2: true, order: [1, 2] });
  assert.deepEqual(R.migrateRunDocument({ v: 2 }, 2, 3, table), { v: 3, step2: true, order: [2] }, 'starts at the saved version');
  assert.equal(R.migrateRunDocument({ v: 1 }, 1, 3, { 1: table[1] }), null, 'a missing step is reported, not skipped');
  assert.deepEqual(R.migrateRunDocument({ v: 1, a: 1 }, 1, 1, table), { v: 1, a: 1 }, 'same version: nothing to do');
});

test('SaveFormat::test_future_version_is_refused_with_a_message_not_a_crash', () => {
  const future = JSON.stringify({ ...JSON.parse(fixture()), v: R.RUN_VERSION + 1 });
  const found = R.inspectRun(future);
  assert.deepEqual(found, { status: 'future', version: R.RUN_VERSION + 1 });
  assert.equal(R.parseRun(future), null, 'it is not loaded');
  const text = R.runProblemText(found);
  assert.ok(typeof text === 'string' && /newer version/i.test(text), 'the player is told why');
  assert.equal(R.runProblemText({ status: 'none' }), null, 'no message when there is just no save');
  assert.equal(R.runProblemText({ status: 'ok', run: R.parseRun(fixture()), migratedFrom: null }), null);
});

test('SaveFormat::test_corrupt_and_hostile_saves_are_reported_as_corrupt', () => {
  for (const bad of ['{', 'null', '[]', '7', '"x"', '{}', '{"v":0}', '{"v":-1}', '{"v":1.5}', '{"v":"1"}',
    JSON.stringify({ ...JSON.parse(fixture()), area: 'nowhere' }), JSON.stringify({ ...JSON.parse(fixture()), hp: 'lots' })]) {
    assert.equal(R.inspectRun(bad).status, 'corrupt', 'corrupt: ' + bad.slice(0, 30));
  }
  assert.equal(R.inspectRun(null).status, 'none');
  assert.equal(R.inspectRun('').status, 'none');
  assert.ok(/could not be read/i.test(R.runProblemText({ status: 'corrupt' })));
});

test('SaveFormat::test_stash_copies_an_unreadable_save_and_leaves_a_good_one_alone', () => {
  const corrupt = memory({ [R.RUN_KEY]: '{"v":1,"seed":' });
  assert.equal(R.stashUnreadableRun(corrupt), 'corrupt');
  assert.equal(corrupt.getItem(R.RUN_BACKUP_KEY), '{"v":1,"seed":', 'the unreadable text is kept');
  assert.equal(corrupt.getItem(R.RUN_KEY), '{"v":1,"seed":', 'and the original is still where it was until it is overwritten');

  const future = memory({ [R.RUN_KEY]: JSON.stringify({ v: 99 }) });
  assert.equal(R.stashUnreadableRun(future), 'future');
  assert.equal(future.getItem(R.RUN_BACKUP_KEY), JSON.stringify({ v: 99 }));

  const good = memory({ [R.RUN_KEY]: fixture() });
  assert.equal(R.stashUnreadableRun(good), 'ok');
  assert.equal(good.getItem(R.RUN_BACKUP_KEY), null, 'a readable save is not copied');
  const none = memory();
  assert.equal(R.stashUnreadableRun(none), 'none');
  assert.equal(none.getItem(R.RUN_BACKUP_KEY), null);
});

test('SaveFormat::test_a_corrupt_save_survives_the_next_autosave_in_the_game', async () => {
  const garbage = '{"v":1,"seed":"BROKEN';
  const h = await bootGame({ storage: { [R.RUN_KEY]: garbage } });
  assert.equal(h.game.hasSavedRun(), false, 'the game boots and does not offer Continue');
  h.game.startRun('S72-NEW');
  h.step(10);
  await h.clearScreens();
  h.game.abandon(); // writes the new adventure over the old key
  const storage = dump(h);
  assert.equal(storage[R.RUN_BACKUP_KEY], garbage, 'the unreadable save was copied aside first');
  assert.equal(R.inspectRun(storage[R.RUN_KEY]).status, 'ok', 'and the new adventure saved normally');
});

test('SaveFormat::test_a_future_save_boots_without_a_crash_and_is_kept', async () => {
  const future = JSON.stringify({ ...JSON.parse(fixture()), v: R.RUN_VERSION + 1 });
  const h = await bootGame({ storage: { [R.RUN_KEY]: future } });
  assert.equal(h.game.hasSavedRun(), false, 'not loaded');
  assert.equal(h.game.continueRun(), false, 'Continue refuses instead of throwing');
  assert.equal(dump(h)[R.RUN_KEY], future, 'merely booting does not touch the save');
  h.game.startRun('S72-NEW2');
  h.step(10);
  await h.clearScreens();
  h.game.abandon();
  assert.equal(dump(h)[R.RUN_BACKUP_KEY], future, 'the newer save is copied aside before it is replaced');
});
