import test from 'node:test';
import assert from 'node:assert/strict';
import { fixedClock } from '../src/ports/clock.ts';
import { fullViewport } from '../src/ports/viewport.ts';
import { startTravelFade, stepTravelFade, TRAVEL_ENTER_MS, TRAVEL_HIDE_MS } from '../src/systems/travelfade.ts';

// Drives the map-travel fade with a fake clock and no DOM, the way the frame loop does.
function run(clock, fade, ms, stepMs = 10) {
  const log = [];
  for (let t = 0; t < ms && fade; t += stepMs) {
    clock.advance(stepMs);
    const r = stepTravelFade(fade, clock.now());
    for (const action of r.actions) log.push({ at: clock.now(), action });
    fade = r.state;
  }
  return { log, fade };
}

test('travel fade: nothing fires before the delay, enter-area at it, hide-fade after the second delay', () => {
  const clock = fixedClock(1000);
  const fade = startTravelFade(clock.now(), TRAVEL_ENTER_MS);

  const early = run(clock, fade, TRAVEL_ENTER_MS - 10);
  assert.deepEqual(early.log, [], 'no action before the delay');

  const enter = run(clock, early.fade, 10);
  assert.deepEqual(enter.log, [{ at: 1000 + TRAVEL_ENTER_MS, action: 'enter-area' }]);
  assert.ok(enter.fade && enter.fade.hiding, 'now waiting to hide');

  const waiting = run(clock, enter.fade, TRAVEL_HIDE_MS - 10);
  assert.deepEqual(waiting.log, [], 'fade stays up until the hide delay');

  const done = run(clock, waiting.fade, 10);
  assert.deepEqual(done.log, [{ at: 1000 + TRAVEL_ENTER_MS + TRAVEL_HIDE_MS, action: 'hide-fade' }]);
  assert.equal(done.fade, null, 'finished');
});

test('travel fade: reduced motion (delay 0) enters on the first step, then hides after the hide delay', () => {
  const clock = fixedClock(0);
  const fade = startTravelFade(clock.now(), 0);
  const first = stepTravelFade(fade, clock.now());
  assert.deepEqual(first.actions, ['enter-area']);
  clock.advance(TRAVEL_HIDE_MS - 1);
  assert.deepEqual(stepTravelFade(first.state, clock.now()).actions, []);
  clock.advance(1);
  const last = stepTravelFade(first.state, clock.now());
  assert.deepEqual(last.actions, ['hide-fade']);
  assert.equal(last.state, null);
});

test('travel fade: timings match the old timeouts (240 ms, 260 ms)', () => {
  assert.equal(TRAVEL_ENTER_MS, 240);
  assert.equal(TRAVEL_HIDE_MS, 260);
});

test('fixedClock only moves when advanced; fullViewport maps a size to a rect', () => {
  const clock = fixedClock(5);
  assert.equal(clock.now(), 5);
  assert.equal(clock.now(), 5);
  clock.advance(7);
  assert.equal(clock.now(), 12);
  assert.deepEqual(fullViewport({ w: 800, h: 600 }), { x: 0, y: 0, w: 800, h: 600 });
});
