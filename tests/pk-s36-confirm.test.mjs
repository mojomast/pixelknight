// S36 follow-up (#36, owner decision 2026-12-02): "Begin adventure" must ask before it overwrites a saved
// adventure. Own file because bootApp imports src/main.ts once per process.
// Run: node --experimental-strip-types --test tests/pk-s36-confirm.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame } from './harness/game.mjs';

const dump = (h) => Object.fromEntries(h.env.storage.map);

async function savedStorage() {
  const h = await bootGame();
  h.game.startRun('S36-CONFIRM');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('cloister', 2.5, 1.5);
  h.step(5);
  await h.clearScreens();
  h.game.abandon(); // "Quit to title" writes the save
  return dump(h);
}

test('Confirm::test_begin_adventure_asks_before_overwriting_a_save', async () => {
  const { RUN_KEY } = await import('../src/runsave.ts');
  const storage = await savedStorage();
  assert.ok(typeof storage[RUN_KEY] === 'string', 'precondition: there is a saved adventure');
  const saved = storage[RUN_KEY];
  const h = await bootApp({ storage });

  const prompt = h.byId('begin-confirm');
  assert.ok(prompt !== null, 'the title has a confirm prompt');
  assert.ok(prompt.hidden === true, 'hidden until Begin adventure is pressed');

  h.byId('play-btn').click();
  h.step(5);
  assert.ok(h.byId('begin-confirm').hidden === false, 'pressing Begin adventure with a save asks first');
  assert.notEqual(h.e2e.state().mode, 'playing', 'no adventure has started yet');
  assert.equal(h.env.storage.getItem(RUN_KEY), saved, 'and the saved adventure is untouched');
  assert.match(h.byId('begin-confirm').textContent, /saved adventure/i, 'the prompt says what would be lost');

  h.byId('begin-confirm-no').click();
  h.step(2);
  assert.ok(h.byId('begin-confirm').hidden === true, '"Keep it" closes the prompt');
  assert.notEqual(h.e2e.state().mode, 'playing', 'and starts nothing');
  assert.equal(h.env.storage.getItem(RUN_KEY), saved, 'the save is still there');
  assert.ok(h.byId('continue-btn').hidden === false, 'and Continue is still offered');

  h.byId('play-btn').click();
  h.byId('begin-confirm-yes').click();
  h.step(10);
  await h.clearScreens();
  assert.equal(h.e2e.state().mode, 'playing', 'confirming starts the new adventure');
  assert.notEqual(h.env.storage.getItem(RUN_KEY), saved, 'and only then is the old save replaced');
});
