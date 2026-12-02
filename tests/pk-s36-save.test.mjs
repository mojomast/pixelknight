// Tests for S36 (#36): save and continue. Written first; they fail on main (red) and pass with the feature.
// Behaviour: an adventure in progress is saved (autosave, "Quit to title", tab close), the title offers
// Continue, Continue puts the knight back in the same hall with the same progress, and an old, corrupt
// or finished save falls back to a normal title screen without crashing.
// Run: node --experimental-strip-types --test tests/pk-s36-save.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame } from './harness/game.mjs';
import { FakeEvent } from './harness/dom.mjs';

const dump = (h) => Object.fromEntries(h.env.storage.map);
const key = async () => (await import('../src/runsave.ts')).RUN_KEY;

/** Play a little: take a verb, clear the cloister for score and loot, stand somewhere in it. */
async function playSome(h, seed) {
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  h.e2e.grant('phase');
  h.e2e.teleport('cloister', 0, 0);
  h.step(2);
  h.e2e.defeatAll();
  h.step(30);
  await h.clearScreens();
  h.e2e.teleport('cloister', 2.5, 1.5);
  h.step(5);
  await h.clearScreens();
  return h.pk.snap();
}

async function savedGame(seed = 'S36-A') {
  const h = await bootGame();
  const before = await playSome(h, seed);
  h.game.abandon(); // "Quit to title"
  return { storage: dump(h), before, h };
}

test('RunSave::test_round_trips_and_rejects_hostile_input', async () => {
  const { RUN_KEY, RUN_VERSION, parseRun, serializeRun } = await import('../src/runsave.ts');
  assert.equal(RUN_VERSION, 1);
  assert.ok(typeof RUN_KEY === 'string' && RUN_KEY.length > 0);
  const run = {
    v: 1, seed: 'ABC', oath: 'glass', modifiers: ['thickShell'], area: 'cloister', entry: 'n', x: 2.5, z: 1.5,
    hp: 3, maxHp: 5, visited: ['courtyard', 'cloister'], cleared: ['courtyard'], verbs: ['phase'], shortcuts: [],
    checkpoint: 'courtyard', revives: 2, score: 120, shards: 7, kills: 4, elapsed: 61.5, maxCombo: 6,
    relics: [], boon: null, curse: null, noHitRooms: 1, damageTaken: 2, perfectDodges: 1, ripostes: 0,
    shop: { dmg: 0, crit: 0, speed: 0, shield: 0 }, bosses: [],
  };
  assert.deepEqual(parseRun(serializeRun(run)), run, 'a valid save survives a round trip');
  for (const bad of [null, '', '{', 'null', '[]', '7', '"x"', '{}', '{"v":2}', '{"v":0}',
    JSON.stringify({ ...run, v: 2 }), JSON.stringify({ ...run, area: 'nowhere' }), JSON.stringify({ ...run, area: 7 }),
    JSON.stringify({ ...run, hp: 'lots' }), JSON.stringify({ ...run, seed: '' }), JSON.stringify({ ...run, hp: null })]) {
    assert.ok(parseRun(bad) === null, 'rejected: ' + String(bad).slice(0, 40));
  }
  const messy = parseRun(JSON.stringify({ ...run, visited: ['courtyard', 'nowhere', 7, 'courtyard'], verbs: ['phase', 'fly'], hp: 99, maxHp: 5, score: -4, relics: ['no-such-relic'], entry: 'up', boon: 'bad', oath: 'nope', modifiers: ['nope', 'thickShell'] }));
  assert.ok(messy !== null, 'a save with some bad entries still loads');
  assert.deepEqual(messy.visited, ['courtyard'], 'unknown and duplicate areas are dropped');
  assert.deepEqual(messy.verbs, ['phase'], 'unknown verbs are dropped');
  assert.ok(messy.hp <= messy.maxHp && messy.hp >= 1, 'hp is clamped into 1..maxHp');
  assert.ok(messy.score >= 0, 'score is not negative');
  assert.deepEqual(messy.relics, [], 'unknown relics are dropped');
  assert.ok(messy.entry === null && messy.boon === null, 'unknown entry and boon become null');
  assert.ok(typeof messy.oath === 'string' && messy.oath !== 'nope', 'an unknown oath falls back to a real one');
  assert.deepEqual(messy.modifiers, ['thickShell'], 'unknown modifiers are dropped');
});

test('Save::test_quit_to_title_then_continue_lands_in_the_same_place', async () => {
  const { storage, before } = await savedGame('S36-A');
  assert.ok(before.score > 0 && before.verbs.includes('phase') && before.area === 'cloister', 'the adventure has progress to keep');
  assert.ok(storage[await key()], 'quitting wrote a save');

  const h2 = await bootGame({ storage });
  assert.ok(h2.game.hasSavedRun() === true, 'the title can offer Continue');
  assert.ok(h2.pk.snap().started === false, 'the game boots at the title');
  assert.ok(h2.game.continueRun() === true, 'continue works');
  h2.step(10);
  await h2.clearScreens();
  const after = h2.pk.snap();
  assert.equal(h2.e2e.state().mode, 'playing');
  assert.ok(after.started && !after.runOver);
  for (const k of ['area', 'seed', 'score', 'runShards', 'verbs', 'shortcuts', 'revives', 'checkpoint', 'relics', 'boon', 'curse', 'oath', 'modifiers', 'roomCleared', 'walletShards']) {
    assert.deepEqual(after[k], before[k], k + ' is the same after Continue');
  }
  assert.equal(after.player.hp, before.player.hp, 'hp');
  assert.equal(after.player.maxHp, before.player.maxHp, 'max hp');
  assert.ok(Math.abs(after.player.x - before.player.x) < 0.05 && Math.abs(after.player.z - before.player.z) < 0.05, 'the knight stands where they stood in a cleared hall');
  h2.step(120);
  assert.ok(h2.pk.snap().player.alive, 'the resumed adventure plays on');
  assert.ok(h2.e2e.teleport('forge'), 'and the rest of the world still works');
});

test('Save::test_continue_matches_quest_progress', async () => {
  const { storage, h } = await savedGame('S36-B');
  const q = h.e2e.state().questIndex;
  const h2 = await bootGame({ storage });
  assert.ok(h2.game.continueRun());
  h2.step(10);
  await h2.clearScreens();
  assert.equal(h2.e2e.state().questIndex, q, 'visited and cleared halls carry over (quest index is derived from them)');
});

test('Save::test_a_closed_tab_keeps_the_adventure_without_quitting', async () => {
  const h = await bootGame();
  const before = await playSome(h, 'S36-TAB');
  h.step(60); // autosave ticks; no quit
  const raw = dump(h)[await key()];
  assert.ok(raw, 'autosave wrote the adventure while it was being played');
  assert.equal(JSON.parse(raw).area, before.area);
  h.env.storage.removeItem(await key());
  h.env.window.dispatchEvent(new FakeEvent('pagehide'));
  assert.ok(h.env.storage.getItem(await key()), 'closing the page writes the save too');
});

test('Save::test_continue_restores_what_the_save_says', async () => {
  const { storage } = await savedGame('S36-C');
  const k = await key();
  const run = JSON.parse(storage[k]);
  run.hp = 1;
  run.oath = 'greed';
  run.shards = 11;
  const h2 = await bootGame({ storage: { ...storage, [k]: JSON.stringify(run) } });
  assert.ok(h2.game.continueRun());
  h2.step(5);
  await h2.clearScreens();
  const s = h2.pk.snap();
  assert.equal(s.player.hp, 1, 'hp comes from the save');
  assert.equal(s.oath, 'greed', 'the oath comes from the save');
  assert.equal(s.runShards, 11, 'shards come from the save');
});

test('Save::test_old_or_corrupt_saves_fall_back_to_the_title', async () => {
  const k = await key();
  const { storage } = await savedGame('S36-D');
  const good = JSON.parse(storage[k]);
  const bads = ['', '{', 'null', '[]', '{"v":9}', JSON.stringify({ ...good, v: 0 }), JSON.stringify({ ...good, area: 'gone' }), JSON.stringify({ ...good, hp: 'x' }), 'pixel knight'];
  for (const raw of bads) {
    const h = await bootGame({ storage: { [k]: raw } });
    assert.ok(h.pk.snap().started === false, 'boots to the title: ' + raw.slice(0, 20));
    assert.ok(h.game.hasSavedRun() === false, 'no Continue offered: ' + raw.slice(0, 20));
    assert.ok(h.game.continueRun() === false, 'continue refuses: ' + raw.slice(0, 20));
    assert.ok(h.pk.snap().started === false, 'and stays on the title');
    h.game.startRun('S36-FRESH');
    h.step(5);
    assert.equal(h.pk.snap().area, 'courtyard', 'a new adventure still begins in the courtyard');
  }
});

test('Save::test_a_finished_adventure_clears_the_save', async () => {
  const { storage } = await savedGame('S36-E');
  const k = await key();
  const h = await bootGame({ storage });
  assert.ok(h.game.continueRun());
  h.step(5);
  await h.clearScreens();
  for (let i = 0; i < 6 && !h.pk.snap().runOver; i++) {
    h.e2e.teleport('courtyard', 0, 0);
    h.step(2);
    await h.waitForDeath();
    h.step(5);
    await h.clearScreens();
  }
  assert.ok(h.pk.snap().runOver, 'the adventure ended');
  assert.ok(h.env.storage.getItem(k) === null, 'the save is gone');
  assert.ok(h.game.hasSavedRun() === false, 'and Continue is not offered');
});

test('Save::test_beginning_a_new_adventure_discards_the_old_save', async () => {
  const { storage } = await savedGame('S36-F');
  const k = await key();
  const h = await bootGame({ storage });
  assert.ok(h.game.hasSavedRun());
  h.game.startRun('S36-NEW');
  assert.ok(h.env.storage.getItem(k) === null, 'the old save is discarded the moment a new adventure begins');
  assert.ok(h.game.hasSavedRun() === false);
  h.step(5);
  const raw = h.env.storage.getItem(k);
  assert.ok(raw === null || JSON.parse(raw).seed === 'S36-NEW', 'anything saved afterwards is the new adventure');
});

test('Save::test_title_shows_continue_only_with_a_save', async () => {
  const { storage } = await savedGame('S36-G');
  const withSave = await bootApp({ storage });
  const btn = withSave.byId('continue-btn');
  assert.ok(btn !== null, 'there is a Continue button');
  assert.ok(btn.hidden === false, 'and it shows when a save exists');
  assert.match(btn.textContent, /continue/i);
  btn.click();
  withSave.step(10);
  await withSave.clearScreens();
  assert.equal(withSave.e2e.state().mode, 'playing', 'clicking it resumes play');
  assert.equal(withSave.e2e.state().area, 'cloister', 'in the saved hall');
});

test('Save::test_continue_in_a_hall_with_foes_rebuilds_it_and_keeps_progress', async () => {
  const h = await bootGame();
  h.game.startRun('S36-FOES');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('forge', 0, 0);
  h.step(3);
  await h.clearScreens();
  const before = h.pk.snap();
  assert.equal(before.area, 'forge');
  assert.ok(h.e2e.state().enemiesAlive > 0, 'the hall has foes');
  h.game.abandon();
  const h2 = await bootGame({ storage: dump(h) });
  assert.ok(h2.game.continueRun());
  h2.step(10);
  await h2.clearScreens();
  const after = h2.pk.snap();
  assert.equal(after.area, 'forge', 'back in the same hall');
  assert.ok(h2.e2e.state().enemiesAlive > 0, 'its foes are back, so it can still be cleared');
  assert.equal(after.player.hp, before.player.hp);
  assert.equal(after.seed, before.seed);
  h2.e2e.defeatAll();
  h2.step(30);
  await h2.clearScreens();
  assert.ok(h2.pk.snap().roomCleared, 'and the resumed hall can be cleared');
});
