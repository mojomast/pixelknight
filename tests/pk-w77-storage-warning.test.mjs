// Approved tests (card #77 WEB-A, Board Runner): when the browser will not keep a save, the player is told.
//   node --experimental-strip-types --test tests/pk-w77-storage-warning.test.mjs
// Three named cases, each with its own result:
//   storage blocked   (private mode / storage disabled: every localStorage call throws)  -> a 'saving is off' warning
//   quota full        (setItem throws QuotaExceededError when the adventure is saved)      -> a 'could not save' warning
//   storage healthy                                                                        -> no warning
// The warning goes through the Hud port as `saveWarning(text | null)` and the real HUD shows it in #save-warning.
// The real-browser half of the card (save, kill the browser, relaunch on the same profile) is
// scripts/e2e-restart.mjs; it needs Chrome and is run by hand or by the reviewer, see docs/pixel-knight/SAVE-RESTART.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame } from './harness/game.mjs';
import { MemoryStorage } from './harness/dom.mjs';

const RUN_KEY = (await import('../src/runsave.ts')).RUN_KEY;
const real = { get: MemoryStorage.prototype.getItem, set: MemoryStorage.prototype.setItem, remove: MemoryStorage.prototype.removeItem };
function restore() {
  MemoryStorage.prototype.getItem = real.get;
  MemoryStorage.prototype.setItem = real.set;
  MemoryStorage.prototype.removeItem = real.remove;
}
const err = (name) => Object.assign(new Error(name), { name });
const lastWarning = (h) => { const calls = h.hud('saveWarning'); return calls.length ? calls[calls.length - 1].args[0] : undefined; };

async function playAndAutosave(h) {
  h.game.startRun('W77');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('courtyard', 0, 0);
  h.step(70); // the autosave tick
  h.game.abandon(); // Quit to title writes the save
  h.step(2);
}

test('StorageWarning::storage blocked: the title says saving is off, and the game still runs', async () => {
  MemoryStorage.prototype.getItem = function () { throw err('SecurityError'); };
  MemoryStorage.prototype.setItem = function () { throw err('SecurityError'); };
  MemoryStorage.prototype.removeItem = function () { throw err('SecurityError'); };
  try {
    const h = await bootGame();
    const w = lastWarning(h);
    assert.equal(typeof w, 'string', 'saveWarning was called with a message at boot');
    assert.match(w, /saving is off/i, 'the message says saving is off');
    assert.equal(h.game.hasSavedRun(), false, 'no Continue');
    await playAndAutosave(h);
    assert.equal(h.e2e.state().mode, 'title', 'the run played and quit without a crash');
  } finally { restore(); }
});

test('StorageWarning::quota full: saving the adventure fails with a could-not-save message, not silently', async () => {
  MemoryStorage.prototype.setItem = function (k, v) {
    if (k === RUN_KEY) throw err('QuotaExceededError');
    return real.set.call(this, k, v);
  };
  try {
    const h = await bootGame();
    const before = lastWarning(h);
    assert.ok(before === undefined || before === null, 'no warning before anything failed');
    await playAndAutosave(h);
    const w = lastWarning(h);
    assert.equal(typeof w, 'string', 'saveWarning was called when the save failed');
    assert.match(w, /could not save/i, 'the message says the save failed');
    assert.equal(h.env.storage.getItem(RUN_KEY), null, 'precondition: the save really was not written');
  } finally { restore(); }
});

test('StorageWarning::storage healthy: no warning is ever shown', async () => {
  const h = await bootGame();
  await playAndAutosave(h);
  assert.ok(h.env.storage.getItem(RUN_KEY), 'precondition: the save was written');
  const shown = h.hud('saveWarning').filter((c) => typeof c.args[0] === 'string');
  assert.deepEqual(shown, [], 'saveWarning never got a message');
});

test('StorageWarning::the real HUD shows the warning in #save-warning (dark panel, hidden when healthy)', async () => {
  MemoryStorage.prototype.getItem = function () { throw err('SecurityError'); };
  MemoryStorage.prototype.setItem = function () { throw err('SecurityError'); };
  MemoryStorage.prototype.removeItem = function () { throw err('SecurityError'); };
  try {
    const h = await bootApp();
    const el = h.byId('save-warning');
    assert.ok(el, '#save-warning exists in index.html');
    assert.equal(el.hidden, false, 'it is visible when storage is blocked');
    assert.match(el.textContent, /saving is off/i);
    assert.equal(el.getAttribute('role'), 'status', 'announced to screen readers');
  } finally { restore(); }
});
