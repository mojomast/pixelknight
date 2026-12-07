// Approved test (coordinator, card #62 B2). Run:
//   node --experimental-strip-types --test tests/pk-62-results-title.test.mjs
// The owners deferred New Game+ (SPEC.md M1 decision, M3 row 5), so the results card's primary, focused action is
// Title. The results stay up until the player deliberately confirms, and leaving keeps the saved cycle (codex save).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bootGame } from './harness/game.mjs';

const { SAVE_KEY } = await import('../src/storyflow.ts');

async function toResults(seed) {
  const h = await bootGame();
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  await h.playToEnd();
  assert.ok(h.e2e.state().ended, 'the run reaches its ending');
  await h.finishEnding();
  assert.ok(h.count('showStats') > 0, 'the results card is up');
  return h;
}

const resultsScreen = (h) => h.env.document.getElementsByClassName('pk-ends-results-screen')[0] ?? null;
const codex = (h) => JSON.parse(h.env.storage.getItem(SAVE_KEY) ?? 'null');

function assertResultsHeld(h) {
  // Idle for two seconds: nothing leaves the results on its own.
  h.step(120);
  assert.ok(resultsScreen(h), 'the results stay visible until the player confirms');
  // The harness DOM resolves single class names; read the action row's children like pk-ends.test.mjs does.
  const rows = h.env.document.getElementsByClassName('pk-ends-result-actions');
  assert.equal(rows.length, 1, 'the results card has one action row');
  const buttons = [...rows[0].children].filter((el) => el.tagName === 'BUTTON');
  assert.deepEqual(buttons.map((b) => b.textContent.trim()), ['Title'], 'Title is the only action');
  assert.ok(buttons[0].classList.contains('pk-ends-primary'), 'Title is the primary action');
  assert.equal(h.env.document.activeElement, buttons[0], 'Title is focused (the default confirm target)');
  assert.ok(!/New Game\+/.test(h.env.document.body.textContent), 'no New Game+ is offered anywhere on screen');
  return buttons[0];
}

async function assertLeftToTitle(h, before) {
  await h.flush();
  h.step(10);
  await h.flush();
  assert.equal(resultsScreen(h), null, 'the results card is gone');
  assert.equal(h.e2e.state().mode, 'title', 'confirming returns to the Title');
  const after = codex(h);
  assert.ok(after, 'the codex save is kept');
  assert.equal(after.cycle, before.cycle, 'the saved cycle is unchanged (no New Game+ cycle bump, no erase)');
  assert.equal(after.finished, before.finished, 'the finished count is kept');
}

test('ResultsTitle::a mouse click on Title returns to the Title', async () => {
  const h = await toResults('B2-CLICK-1');
  const title = assertResultsHeld(h);
  const before = codex(h);
  assert.ok(before && before.finished >= 1, 'the finished adventure is saved before leaving');
  title.click();
  await assertLeftToTitle(h, before);
});

test('ResultsTitle::keyboard Enter on the results dialog returns to the Title', async () => {
  const h = await toResults('B2-ENTER-1');
  assertResultsHeld(h);
  const before = codex(h);
  resultsScreen(h).dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
  await assertLeftToTitle(h, before);
});

test('ResultsTitle::a controller confirm press returns to the Title', async () => {
  const h = await toResults('B2-PAD-1');
  assertResultsHeld(h);
  const before = codex(h);
  h.press(0); // pad A / cross
  await assertLeftToTitle(h, before);
});

test('ResultsTitle::the results card source offers no New Game+ path', () => {
  const src = readFileSync(new URL('../src/endscreens.ts', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('export function showStats'), src.indexOf('export function showAchievementsList'));
  assert.ok(body.length > 0);
  assert.ok(!/New Game\+/.test(body), 'showStats has no New Game+ label');
  assert.ok(!/'ngplus'/.test(body), 'showStats never resolves the ngplus choice');
});
