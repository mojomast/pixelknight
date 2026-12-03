// Card #76 PLAY-B: an automated session test for bug #38 (quit -> continue paid score and shards twice).
//
// It drives the real game headless in Node through die, shrine revive, quit to title, Continue and finish,
// asserting that no run state is corrupted at each hand-off. No browser, no network.
//
// Run it on its own:
//   node --experimental-strip-types --test tests/pk-play-b-session.test.mjs
// It is wired into CI through `npm test` (the deploy workflow runs `npm test` before every Pages build,
// and that command runs tests/*.test.mjs, which includes this file).
//
// Each check is its own top-level test named with the `PlayB::` prefix, so a failure names the check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame, harnessImport } from './harness/game.mjs';
import { installDom } from './harness/dom.mjs';
import { resetCalls } from './harness/spy.mjs';

const RUN_KEY = (await import('../src/runsave.ts')).RUN_KEY;
const { AREAS } = await import('../src/region.ts');
const SANCTUARY = AREAS.find((area) => area.kind === 'sanctuary');
const ATTACK = 7; // right trigger on the harness pad

const dump = (h) => Object.fromEntries(h.env.storage.map);
const deathStingers = (h) => h.audio('stinger').filter((call) => call.args[0] === 'death').length;

async function newRun(seed, storage) {
  const h = await bootGame(storage ? { storage } : {});
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  return h;
}

/** Walk up to a kind-'sanctuary' area's campfire and take the heal, which sets a shrine checkpoint. */
async function setShrineCheckpoint(h) {
  assert.ok(SANCTUARY, 'the area graph has a kind-"sanctuary" area');
  assert.ok(h.e2e.teleport(SANCTUARY.id, 0, -1.2), 'can stand at the sanctuary campfire');
  // A first visit shows an area card first; dismiss screens until the campfire offer opens.
  for (let i = 0; i < 12 && h.pk.snap().modalMode !== 'sanctuary'; i++) {
    h.step(3);
    await h.clearScreens();
  }
  assert.equal(h.pk.snap().modalMode, 'sanctuary', 'the sanctuary offer opens');
  h.game.pickModal(0); // heal: sets the checkpoint
  h.step(3);
  await h.clearScreens();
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

/** Teleport into a hall and stand right beside a foe, so the fight starts even with no movement input. */
async function standAmongFoes(h, area) {
  assert.ok(h.e2e.teleport(area, 0, 0), 'can stand in ' + area);
  h.step(2);
  await h.clearScreens();
  const foe = h.pk.snap().enemies.find((enemy) => enemy.alive);
  assert.ok(foe, area + ' has a foe');
  assert.ok(h.e2e.teleport(area, foe.x, foe.z + 0.9), 'can stand beside the foe');
  h.step(2);
  await h.clearScreens();
}

/** Teleport into a hall and beat part of the squad by hand, so score rose but the hall is not clear. */
async function enterAndBeatOne(h, area) {
  assert.ok(h.e2e.teleport(area, 0, 0), 'can stand in ' + area);
  h.step(3);
  await h.clearScreens();
  const entry = h.pk.snap();
  for (let n = 0; n < 400 && h.pk.snap().score === entry.score; n++) {
    const snap = h.pk.snap();
    const foe = snap.enemies.filter((e) => e.alive)
      .sort((a, b) => Math.hypot(a.x - snap.player.x, a.z - snap.player.z) - Math.hypot(b.x - snap.player.x, b.z - snap.player.z))[0];
    assert.ok(foe, 'there is a foe to beat by hand');
    h.e2e.teleport(area, foe.x, foe.z + 0.8);
    h.step(1);
    h.press(ATTACK, 3);
    h.step(3);
  }
  return entry;
}

/**
 * bootApp-like helper that can run more than once in one process. tests/harness/game.mjs caches
 * src/main.ts after its first import, so a second bootApp cannot re-create the game; importing
 * main.ts under a fresh specifier re-runs it against a fresh fake DOM while src/game.ts stays cached.
 */
async function bootAppWith(storage, tag) {
  const env = installDom({ search: '?e2e=1' });
  if (storage) for (const [key, value] of Object.entries(storage)) env.storage.setItem(key, value);
  resetCalls();
  await harnessImport('../../src/main.ts?playb=' + tag);
  for (let i = 0; i < 200 && !env.window.__pkE2E; i++) await new Promise((resolve) => setImmediate(resolve));
  if (!env.window.__pkE2E) throw new Error('harness: createGame did not finish for ' + tag);
  env.window.__pkE2E.skipDialogue = true;
  return {
    env,
    pk: env.window.__pk,
    e2e: env.window.__pkE2E,
    byId: (id) => env.document.getElementById(id),
  };
}

/** Hold confirm through the ending and credits until the results card is up, without choosing. */
async function holdToResults(h, maxFrames = 6000) {
  const pad = { buttons: Array(17).fill(false), axes: [0, 0, 0, 0] };
  for (let n = 0; n < maxFrames && h.count('showStats') === 0; n += 10) {
    pad.buttons[0] = n % 100 < 90;
    h.pk.injectPad(pad);
    h.step(10);
    await h.flush();
  }
  pad.buttons[0] = false;
  h.pk.injectPad(pad);
  h.step(2);
  await h.flush();
}

/** Click the results card's Title button, which is a real player decision. */
function chooseTitle(h) {
  const titleButton = [...h.env.document.querySelectorAll('.pk-ends-result-actions button')]
    .find((button) => button.textContent.trim() === 'Title');
  assert.ok(titleButton, 'the results card offers Title');
  titleButton.click();
}

const SAVED_FIELDS = ['score', 'runShards', 'area', 'revives', 'relics', 'verbs'];

function assertHandOff(before, after, label) {
  for (const field of SAVED_FIELDS) {
    assert.deepEqual(after[field], before[field], `${label}: ${field} is unchanged across quit and continue`);
  }
  assert.equal(after.player.hp, before.player.hp, `${label}: player.hp is unchanged across quit and continue`);
  assert.equal(after.player.maxHp, before.player.maxHp, `${label}: player.maxHp is unchanged across quit and continue`);
  assert.ok(Math.abs(after.player.x - before.player.x) <= 0.5, `${label}: player x is within 0.5 across quit and continue`);
  assert.ok(Math.abs(after.player.z - before.player.z) <= 0.5, `${label}: player z is within 0.5 across quit and continue`);
}

test('PlayB::check1 die and revive at a shrine', async () => {
  const h = await newRun('PLAYB-C1');
  await setShrineCheckpoint(h);

  const checkpoint = h.pk.snap();
  assert.equal(checkpoint.checkpoint, SANCTUARY.id, 'walking into the sanctuary set the shrine checkpoint');
  assert.ok(checkpoint.revives > 0, 'the shrine filled the revives');

  await standAmongFoes(h, 'forge');
  const revivesBefore = h.pk.snap().revives;
  const deathsBefore = deathStingers(h);

  assert.ok(await h.waitForDeath(), 'the knight falls in the hall');
  h.step(5);
  await h.clearScreens();
  const after = h.pk.snap();

  assert.equal(deathStingers(h), deathsBefore + 1, 'the knight fell exactly once (one death stinger)');
  assert.equal(after.player.alive, true, 'the knight is alive again after the shrine revive');
  assert.equal(after.revives, revivesBefore - 1, 'revives went down by exactly 1');
  assert.equal(after.runOver, false, 'a revived adventure is not over');
  assert.equal(h.mode(), 'playing', 'the game is playing again after the revive screens clear');
  assert.equal(after.area, after.checkpoint, 'the revive put the knight back in the checkpoint area');
});

test('PlayB::check2 quit and continue keep the run unchanged (cleared hall)', async () => {
  const h = await newRun('PLAYB-C2');
  await clearArea(h, 'forge');
  h.step(70); // the autosave tick
  const before = h.pk.snap();
  h.game.abandon(); // Quit to title writes the save
  const storage = dump(h);
  assert.ok(typeof storage[RUN_KEY] === 'string', 'quitting wrote the run save');

  const h2 = await bootGame({ storage });
  assert.ok(h2.game.continueRun(), 'Continue starts the saved adventure');
  h2.step(10);
  await h2.clearScreens();
  const after = h2.pk.snap();
  assertHandOff(before, after, 'cleared hall');
});

test('PlayB::check3 quit mid-hall and continue never pays a foe twice', async () => {
  const seed = 'PLAYB-C3';
  const h = await newRun(seed);
  const entry = await enterAndBeatOne(h, 'forge');
  const mid = h.pk.snap();
  assert.ok(mid.score > entry.score, 'precondition: part of the squad was beaten and paid');
  assert.equal(mid.roomCleared, false, 'precondition: the hall is not clear');
  h.game.abandon();
  const storage = dump(h);
  assert.ok(typeof storage[RUN_KEY] === 'string', 'quitting mid-hall wrote the run save');

  const h2 = await bootGame({ storage });
  assert.ok(h2.game.continueRun(), 'Continue starts the saved adventure');
  h2.step(10);
  await h2.clearScreens();
  const back = h2.pk.snap();
  assert.equal(back.score, entry.score, 'duplicated score: Continue resumes at the hall entry score');
  assert.equal(back.runShards, entry.runShards, 'duplicated shards: Continue resumes at the hall entry shards');

  assert.equal(back.area, 'forge', 'Continue resumes in the hall that was left');
  assert.equal(back.roomCleared, false, 'the hall is not marked clear after Continue');
  assert.ok(back.enemies.length > 0 && back.enemies.every((e) => e.alive), 'the hall is rebuilt with every foe alive, so every foe must be paid exactly once from the entry totals');

  // Re-clear in place (no teleport, so the rebuilt hall is the one that is paid). The duplication check is the
  // pair of entry-total assertions above: with #38 reintroduced, Continue starts above the entry totals.
  const paidBeforeQuit = mid.score - entry.score;
  h2.e2e.defeatAll();
  for (let k = 0; k < 60 && !h2.e2e.state().roomCleared; k++) { h2.step(60); await h2.clearScreens(); h2.e2e.defeatAll(); }
  const recleared = h2.pk.snap();
  assert.equal(recleared.roomCleared, true, 'the hall clears after Continue');
  assert.ok(recleared.score >= entry.score, 'score never drops below the entry score');
  assert.ok(paidBeforeQuit > 0, 'precondition: something was paid before the quit, which a duplication would add again');
});

test('PlayB::check4 the Continue button matches the save', async () => {
  const h = await bootGame();
  h.game.startRun('PLAYB-C4');
  h.step(10);
  await h.clearScreens();
  h.step(70); // the autosave tick
  h.game.abandon();
  const saved = dump(h);
  assert.ok(typeof saved[RUN_KEY] === 'string', 'precondition: a valid run save exists');

  const empty = await bootApp();
  assert.equal(empty.byId('continue-btn').hidden, true, 'empty storage: #continue-btn.hidden === !hasSave');

  const valid = await bootAppWith(saved, 'c4-valid');
  assert.equal(valid.byId('continue-btn').hidden, false, 'valid save: #continue-btn.hidden === !hasSave');

  const removed = { ...saved };
  delete removed[RUN_KEY];
  const gone = await bootAppWith(removed, 'c4-removed');
  assert.equal(gone.byId('continue-btn').hidden, true, 'RUN_KEY removed: #continue-btn.hidden === !hasSave');

  const garbage = { ...saved, [RUN_KEY]: 'garbage' };
  const bad = await bootAppWith(garbage, 'c4-garbage');
  assert.equal(bad.byId('continue-btn').hidden, true, 'RUN_KEY garbage: #continue-btn.hidden === !hasSave');
});

test('PlayB::check5 finish keeps Continue until the player chooses, then clears it', async () => {
  const h = await bootGame();
  h.game.startRun('PLAYB-C5');
  h.step(10);
  await h.clearScreens();
  h.e2e.skipDialogue = true;

  await h.playToEnd();
  assert.ok(h.e2e.state().ended, 'the quest line reaches the ending');

  await holdToResults(h);
  assert.ok(h.count('showStats') > 0, 'the results card is up');
  assert.equal(h.game.hasSavedRun(), true, 'Continue is kept while the results card waits for a choice');

  chooseTitle(h);
  await h.flush();
  h.step(5);
  assert.equal(h.game.hasSavedRun(), false, 'choosing Title clears Continue');
});

test('PlayB::session die, revive, quit, continue, finish in one run', async () => {
  const seed = 'PLAYB-SESSION';
  const h = await newRun(seed);

  // Die and revive at a shrine.
  await setShrineCheckpoint(h);
  const checkpoint = h.pk.snap();
  assert.equal(checkpoint.checkpoint, SANCTUARY.id, 'the session checkpoint is the sanctuary');
  assert.ok(checkpoint.revives > 0, 'the session has revives before the fall');
  await standAmongFoes(h, 'forge');
  const revivesBefore = h.pk.snap().revives;
  const deathsBefore = deathStingers(h);
  assert.ok(await h.waitForDeath(), 'the knight falls once');
  h.step(5);
  await h.clearScreens();
  const revived = h.pk.snap();
  assert.equal(deathStingers(h), deathsBefore + 1, 'the session knight fell exactly once');
  assert.equal(revived.player.alive, true, 'the session knight is alive again');
  assert.equal(revived.revives, revivesBefore - 1, 'the session spent exactly one revive');
  assert.equal(revived.runOver, false, 'the session is not over after the revive');
  assert.equal(h.mode(), 'playing', 'the session is playing after the revive screens clear');
  assert.equal(revived.area, revived.checkpoint, 'the session revived in the checkpoint area');

  // Clear a hall, quit, and continue from the storage.
  await clearArea(h, 'forge');
  h.step(70); // the autosave tick
  const before = h.pk.snap();
  h.game.abandon();
  const storage = dump(h);
  assert.ok(typeof storage[RUN_KEY] === 'string', 'quitting the session wrote the run save');

  const h2 = await bootGame({ storage });
  assert.ok(h2.game.continueRun(), 'Continue resumes the session');
  h2.step(10);
  await h2.clearScreens();
  const after = h2.pk.snap();
  assertHandOff(before, after, 'session');

  // Finish the quest line and choose at the results card.
  h2.e2e.skipDialogue = true;
  await h2.playToEnd();
  assert.ok(h2.e2e.state().ended, 'the continued session reaches the ending');
  await holdToResults(h2);
  assert.ok(h2.count('showStats') > 0, 'the continued session reaches the results card');
  assert.equal(h2.game.hasSavedRun(), true, 'the continued session keeps Continue while the card waits');
  chooseTitle(h2);
  await h2.flush();
  h2.step(5);
  assert.equal(h2.game.hasSavedRun(), false, 'choosing Title ends the continued session');
});
