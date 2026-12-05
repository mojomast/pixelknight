// Test-only: one representative headless session of the real game, shared by the port tests.
// It boots the full page, plays a run with every pad button and the stick, opens the pause
// menu, map and journal, fights, dies, then plays the quest line to the ending. The caller
// reads which audio cues and input members the game used from the harness call log.
import { bootApp } from './game.mjs';

let cached = null;

export function playthrough() {
  cached ??= run();
  return cached;
}

async function run() {
  // Pinned to the pre-M4 numbers: this session measures port coverage and must not move with the combat feel.
  // mech=0 (card #151): the run starts in the courtyard, where the level plan now puts a spike pit on the spawn line;
  // a pit that fires changes which cues play, and this session is about port coverage, not room mechanics.
  const h = await bootApp({ query: 'weight=today&mech=0' });
  h.pk.injectPad({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });
  h.click('play-btn');
  h.step(10);
  await h.clearScreens();
  h.stick(0.8, 0, 20);
  h.stick(0, -0.8, 20);
  for (let b = 0; b < 16; b += 1) {
    h.press([b], 3);
    h.step(20);
    await h.clearScreens();
    h.env.document.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }));
    h.step(4);
    if (h.pk.snap().paused) { h.game.resume(); h.step(2); }
  }
  h.e2e.teleport('belfry', 0, 2);
  h.step(240);
  await h.collectLore('courtyard');
  await h.waitForDeath();
  await h.playToEnd();
  await h.finishEnding?.();
  h.pk.injectPad(null);
  return h;
}
