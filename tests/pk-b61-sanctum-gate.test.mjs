// Approved tests (card #61, B1 blocker, Board Runner): the Sanctum admits the knight only when both Seneschal halls
// (belfry and bell-spire) are cleared, in addition to the Hook, and winning never erases Continue without an ending.
//   node --experimental-strip-types --test tests/pk-b61-sanctum-gate.test.mjs
// The route is walked the way a player does it: stand at the Ash Crypt's north door in a cleared crypt and press the
// Hook key. (`e2e.teleport('sanctum')` is a dev hook that skips every gate; it is used here only to reproduce the
// fallout of a gate bypass and for set-up.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const RUN_KEY = (await import('../src/runsave.ts')).RUN_KEY;
const HALLS = ['belfry', 'bell-spire'];
const dump = (h) => Object.fromEntries(h.env.storage.map);

async function newRun(seed, storage) {
  const h = await bootGame(storage ? { storage } : {});
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  return h;
}

/** Stand in an area and defeat everything until the hall reports cleared (sealed arenas come in waves). */
async function clearArea(h, area) {
  assert.ok(h.e2e.teleport(area, 0, 0), 'can stand in ' + area);
  h.step(2);
  for (let k = 0; k < 60 && !h.e2e.state().roomCleared; k++) {
    await h.clearScreens();
    h.e2e.defeatAll();
    h.step(60);
    await h.flush();
  }
  await h.clearScreens();
  assert.ok(h.e2e.state().roomCleared, area + ' is cleared');
}

/** A normal Hook attempt at the Sanctum door: the cleared crypt, the knight at the north door, the Hook key. */
async function hookAtSanctumDoor(h) {
  await clearArea(h, 'crypt');
  const { exits } = h.e2e.state().roomGeometry;
  const north = exits.reduce((a, b) => (b.z < a.z ? b : a));
  h.e2e.teleport('crypt', north.x, north.z);
  h.step(3);
  h.env.window.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: 'f', code: 'KeyF' }));
  h.step(4);
  h.env.window.dispatchEvent(new globalThis.KeyboardEvent('keyup', { key: 'f', code: 'KeyF' }));
  h.step(10);
  await h.clearScreens();
  return h.e2e.state().area;
}

async function withHalls(seed, halls) {
  const h = await newRun(seed);
  h.e2e.grant('grapple');
  for (const hall of halls) await clearArea(h, hall);
  return h;
}

test('SanctumGate::the Hook alone never opens the Sanctum: each hall cleared alone and neither are denied', async () => {
  for (const halls of [[], ['belfry'], ['bell-spire']]) {
    const h = await withHalls('B61-DENY-' + halls.join('+'), halls);
    assert.equal(await hookAtSanctumDoor(h), 'crypt', `with ${halls.length ? halls.join(' only') + ' only' : 'neither hall'} cleared the Hook door stays shut`);
    assert.equal(h.e2e.state().mode, 'playing');
  }
});

test('SanctumGate::the Sanctum is open with the Hook and both halls cleared', async () => {
  const h = await withHalls('B61-OPEN', HALLS);
  assert.equal(await hookAtSanctumDoor(h), 'sanctum', 'both halls cleared and the Hook: the Hook door opens');
});

test('SanctumGate::the gate still holds after save, quit and continue, and the open gate stays open', async () => {
  for (const [halls, expected] of [[[], 'crypt'], [['belfry'], 'crypt'], [HALLS, 'sanctum']]) {
    const h = await withHalls('B61-SAVE-' + halls.join('+'), halls);
    h.e2e.teleport('crypt', 0, 0);
    h.step(70); // the autosave tick
    h.game.abandon(); // Quit to title
    const storage = dump(h);
    assert.ok(storage[RUN_KEY], 'quitting wrote a save');
    const h2 = await bootGame({ storage });
    assert.ok(h2.game.continueRun(), 'Continue works');
    h2.step(10);
    await h2.clearScreens();
    assert.deepEqual(h2.e2e.state().verbs, ['grapple'], 'the Hook came back with the save');
    assert.equal(await hookAtSanctumDoor(h2), expected, `after Continue with ${halls.length} hall(s) cleared the door gives ${expected}`);
  }
});

test('SanctumGate::a scripted full route (both halls cleared, Sovereign killed) reaches the ending and results, and Continue is kept until the player chooses', async () => {
  const h = await bootGame();
  h.game.startRun('B61-ROUTE');
  h.step(10);
  await h.clearScreens();
  h.e2e.skipDialogue = true;
  // play the quest line with the game's own steps, but stop short of the Sovereign
  for (let i = 0; i < 40 && h.e2e.state().questId !== 'sovereign'; i++) {
    await h.clearScreens();
    const { before, after } = h.e2e.autoStep();
    h.step(90);
    await h.flush();
    for (let k = 0; k < 40 && after === before && h.e2e.state().questIndex === before; k++) {
      await h.clearScreens();
      h.e2e.defeatAll();
      h.step(60);
      await h.flush();
    }
  }
  assert.equal(h.e2e.state().questId, 'sovereign', 'every quest before the Sovereign is done');
  h.step(70); // the autosave tick
  assert.ok(h.game.hasSavedRun(), 'an adventure in progress is saved');
  await h.playToEnd();
  assert.ok(h.e2e.state().ended, 'the Sovereign falls and the ending plays');
  assert.ok(h.count('showEnding') > 0, 'the ending screen was shown');
  assert.ok(h.game.hasSavedRun(), 'Continue is not erased while the ending is playing');
  // hold confirm through ending and credits, but stop at the results card without choosing
  const pad = { buttons: Array(17).fill(false), axes: [0, 0, 0, 0] };
  for (let n = 0; n < 6000 && h.count('showStats') === 0; n += 10) {
    pad.buttons[0] = n % 100 < 90;
    h.pk.injectPad(pad);
    h.step(10);
    await h.flush();
  }
  pad.buttons[0] = false;
  h.pk.injectPad(pad);
  h.step(2);
  assert.ok(h.count('showStats') > 0, 'the results card is up');
  assert.ok(h.game.hasSavedRun(), 'Continue is still there while the results card waits for a choice');
  const titleButton = [...h.env.document.querySelectorAll('.pk-ends-result-actions button')].find((b) => b.textContent.trim() === 'Title');
  assert.ok(titleButton, 'the results card offers Title');
  titleButton.click();
  await h.flush();
  h.step(5);
  assert.equal(h.game.hasSavedRun(), false, 'once the player chooses, the finished adventure is gone from Continue');
});

test('SanctumGate::killing the Sovereign through a bypass never erases Continue without showing an ending', async () => {
  const h = await newRun('B61-BYPASS');
  h.e2e.grant('grapple');
  h.e2e.teleport('crypt', 0, 0);
  h.step(70);
  assert.ok(h.game.hasSavedRun(), 'precondition: the adventure is saved');
  h.e2e.teleport('sanctum', 0, 5); // the dev hook skips every gate: the state a gate bug used to produce
  h.step(5);
  h.e2e.defeatAll();
  h.step(200);
  await h.flush();
  assert.equal(h.count('showEnding'), 0, 'no ending plays: the quest line is not done');
  assert.ok(h.game.hasSavedRun(), 'so Continue must not be erased');
});
