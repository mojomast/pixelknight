// Approved test (coordinator, O12 card #23). Run:
//   node --experimental-strip-types --test tests/pk-counter-tip.test.mjs
// Behaviour: the first time the knight meets a foe kind, that kind's BESTIARY.counter text is
// rendered by the real HUD (src/hud.ts) into #coach-text; meeting the same kind again does not
// show it again. Observation only: wording, the 4.4 s spacing and once-per-kind are O5's rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp } from './harness/game.mjs';

test('CounterTip::test_first_encounter_counter_reaches_hud_once', async () => {
  const { BESTIARY } = await import('../src/content/foes.ts');
  const kindOf = new Map(BESTIARY.map((b) => [b.counter, b.kind]));
  const h = await bootApp();
  const text = () => h.byId('coach-text').textContent;
  h.click('play-btn');
  h.step(10);
  await h.clearScreens();
  h.step(5);

  // Watch the HUD for `frames` frames; return the kinds whose counter tip was shown, in order.
  const shown = (frames) => {
    const out = [];
    let last = null;
    for (let i = 0; i < frames; i++) {
      h.step(1);
      const t = text();
      if (t !== last && kindOf.has(t)) out.push(kindOf.get(t));
      last = t;
    }
    return out;
  };

  const roomKinds = new Set(h.pk.enemies().map((e) => e.kind));
  const first = shown(30);
  assert.ok(first.length >= 1, 'a counter tip reaches #coach-text on the first encounter');
  const kind = first[0];
  assert.ok(roomKinds.has(kind), 'the tip belongs to a foe kind in this room');
  assert.equal(text(), BESTIARY.find((b) => b.kind === kind).counter, 'the HUD shows that kind\'s BESTIARY.counter');
  assert.equal(h.byId('coach').hidden, false, 'the coach line is visible');

  // Clear the room and let the tip queue drain, then meet the same room's foes again.
  h.e2e.defeatAll();
  await h.clearScreens();
  shown(600);
  h.e2e.teleport('cloister', 0, 0);
  h.step(2);
  h.e2e.defeatAll();
  await h.clearScreens();
  // #40: a cleared hall stays empty, so the same kind is met again in a hall that is not yet cleared.
  let metAgain = false;
  for (const area of ['crypt', 'forge', 'gauntlet', 'cinder-foundry', 'sunken-undercroft', 'ossuary-garden', 'bell-cache', 'vault']) {
    h.e2e.teleport(area, 0, 0);
    h.step(1);
    if (h.pk.enemies().some((e) => e.alive && e.kind === kind)) { metAgain = true; break; }
  }
  assert.ok(metAgain, 'the same kind is met again');
  const again = shown(900);
  assert.ok(!again.includes(kind), 'a second encounter with the same kind does not show its tip again');
  for (const k of again) assert.ok(!first.includes(k), 'no kind is tipped twice');
});
