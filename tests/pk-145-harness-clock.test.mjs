// Card #145 SANCTUM-LEN: the harness clock must be virtual, not the Node process clock.
//
// The game's only browser-clock read is src/adapters/clock.ts `performance.now()`. The fake DOM
// installs a performance whose now() is the same virtual `now` the fake timers use, so a frame's
// dt no longer depends on how long the Node process has been alive. This file pins that contract
// and the teardown restore. It does not boot the game or run a sanctum fight.
//
// Run: node --experimental-strip-types --test tests/pk-145-harness-clock.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installDom } from './harness/dom.mjs';
import { performanceClock } from '../src/adapters/clock.ts';

test('HarnessClock::performance.now is virtual, moves only with timers, and teardown restores the real clock', () => {
  const real = globalThis.performance;
  assert.ok(real && typeof real.now === 'function', 'precondition: Node has a real performance clock');

  const env = installDom();
  try {
    const perf = globalThis.performance;
    assert.notEqual(perf, real, 'the harness replaces globalThis.performance');
    assert.equal(env.window.performance, perf, 'window.performance is the same virtual clock');
    assert.equal(perf.now(), env.now(), 'now() matches the fake timers at install');
    assert.equal(perf.now(), 0, 'install does not depend on the real process uptime');
    assert.equal(performanceClock.now(), env.now(), 'the game clock reads the virtual performance');

    // Real time passing must not move the virtual clock.
    const before = perf.now();
    const realStart = real.now();
    while (real.now() - realStart < 50) {}
    assert.ok(real.now() - realStart >= 50, 'precondition: real time really passed');
    assert.equal(perf.now(), before, 'busy-waiting does not move the virtual clock');
    assert.equal(env.now(), before, 'the fake timers did not move either');
    assert.equal(performanceClock.now(), before, 'the game clock did not move either');

    // advanceTimers moves it, and performance follows the same now.
    env.advanceTimers(250);
    assert.equal(perf.now(), env.now(), 'advanceTimers advances virtual now');
    assert.equal(perf.now(), before + 250, 'advanceTimers adds exactly its duration');
    assert.equal(performanceClock.now(), before + 250, 'the game clock follows advanceTimers');

    // Other members stay usable instead of throwing.
    assert.equal(typeof perf.timeOrigin, 'number', 'timeOrigin is still a number');
    assert.equal(typeof perf.mark, 'function', 'mark is still callable');
    assert.equal(typeof perf.measure, 'function', 'measure is still callable');
    assert.equal(typeof perf.getEntriesByType, 'function', 'getEntriesByType is still callable');
  } finally {
    env.teardown();
  }

  assert.equal(globalThis.performance, real, 'teardown restores the real performance object');
  assert.equal(typeof globalThis.performance.now(), 'number', 'the restored clock works');
});
