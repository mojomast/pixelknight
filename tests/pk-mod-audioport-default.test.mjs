// Card #151, item 6 — the other half of the pinned `?mech=0` port session.
// `tests/harness/playthrough.mjs` boots with `?mech=0` so its 30-cue regression floor does not move when
// room mechanics change the flow of that scripted run (the courtyard pit sits on the spawn line from #151
// on, and the script loses `duck` and `shatter` with it). A pinned session alone cannot prove the shipped
// default still routes every cue through the port, so this file boots the default (mechanics ON) and
// asserts exactly that. It is a separate file because the harness boots one app per process: `src/main.ts`
// is imported once, so a second `bootApp` in the same process has no `__pkE2E`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp } from './harness/game.mjs';

const P = await import('../src/ports/audio.ts');
const SINK = Object.keys(P.createNullAudio()).sort();

test('AudioPort::test_default_mechanics_session_stays_inside_the_port', async () => {
  // Same script as the pinned session, with no kill switch: this is what a player gets.
  const h = await bootApp({ query: 'weight=today' });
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
  const used = h.names('audio');
  // 28 with mechanics on (30 with the kill switch). The floor only guards against a vacuous boot; the
  // property is the membership below.
  assert.ok(used.length >= 24, 'a default-mechanics run calls at least 24 distinct audio cues: ' + used.length);
  for (const m of used) assert.ok(SINK.includes(m), 'AudioCues declares ' + m);
});
