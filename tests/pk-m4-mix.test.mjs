// Tests for card #39: the recommended A/B mix is the default combat feel (owner verdict 2026-12-02).
// Target (docs/pixel-knight/MECHANICS.md section 2): input-to-hit latency 60-75 ms, hit-stop 1.5x,
// dodge i-frames 0.30 s, per-hit damage 1x, recovery as today. ?weight=today keeps the old numbers.
// Run: node --experimental-strip-types --test tests/pk-m4-mix.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEncounter } from './harness/weight-encounter.mjs';

const W = await import('../src/content/combatweight.ts');
const S = await import('../src/core/combatweight.ts');
const P = await import('../src/player.ts');
const R = await import('../src/relics.ts');
const M = await import('../src/meta.ts');
const slot = (v = 0) => ({ value: v });
const color = () => { const c = { r: 0, g: 0, b: 0, set(r, g, b) { c.r = r; c.g = g; c.b = b; return c; } }; return { value: c }; };
const fakeRig = () => ({ mesh: { visible: false }, walking: slot(), flash: slot(), scaleX: slot(1), scaleY: slot(1), emissive: color() });

test('Mix::test_default_row_is_the_recommended_mix', () => {
  const d = W.DEFAULT_WEIGHT;
  assert.ok(d && typeof d === 'object', 'there is a default row');
  assert.ok(d.windup >= 0.6 && d.windup <= 0.75, 'responsive end: windup ' + d.windup);
  assert.equal(d.recovery, 1, 'recovery stays as today');
  assert.equal(d.hitstop, 1.5, 'hit-stop 1.5x');
  assert.equal(d.damage, 1, 'per-hit damage 1x');
  assert.ok(Math.abs(0.22 * d.dodgeIFrame - 0.30) < 0.005, 'i-frames come to 0.30 s: ' + 0.22 * d.dodgeIFrame);
  assert.equal(S.weightFor(null), d, 'no switch picks it');
});

test('Mix::test_today_switch_and_variants_still_work', () => {
  assert.equal(S.weightFor(S.weightVariant('today')), W.NEUTRAL_WEIGHT);
  assert.equal(S.weightFor(S.weightVariant('a')), W.COMBAT_WEIGHT.A);
  assert.equal(S.weightFor(S.weightVariant('b')), W.COMBAT_WEIGHT.B);
});

test('Mix::test_the_knight_gets_the_mix_numbers', () => {
  const stats = R.computeBuildStats([], M.defaultMeta());
  const p = P.createPlayer(fakeRig(), stats);
  P.resetPlayerForRun(p, stats, 0, 0);
  p.weight = S.weightFor(null);
  const none = { attack: 0, heavy: 0, dodge: 0, spin: 0, javelin: 0 };
  let dmg = null;
  for (let f = 0; f < 60 && dmg === null; f++) {
    P.updatePlayer(p, 1 / 60, 0, 0, null, { ...none, attack: 0.15 }, [], true, stats);
    if (p.attack) dmg = p.attack.damage;
  }
  assert.equal(dmg, 1, 'a light hit is 1x');
  for (let i = 0; i < 60; i++) P.updatePlayer(p, 1 / 60, 0, 0, null, none, [], true, stats);
  P.updatePlayer(p, 1 / 60, 1, 0, null, { ...none, dodge: 0.15 }, [], true, stats);
  assert.ok(Math.abs(p.iframes - 0.30) < 0.01, 'a dodge gives about 0.30 s of i-frames: ' + p.iframes);
});

test('Mix::test_the_running_game_boots_on_the_mix', async () => {
  const none = await runEncounter({});
  const today = await runEncounter({ query: 'weight=today' });
  const a = await runEncounter({ query: 'weight=a' });
  console.log('latency ms: mix', none.latencyMs, 'today', today.latencyMs, 'A', a.latencyMs, '| hit-stop frames/hit: mix', none.hitstopPerHit, 'today', today.hitstopPerHit, 'A', a.hitstopPerHit);
  assert.deepEqual(none.weight, W.DEFAULT_WEIGHT, 'no switch: the mix');
  assert.deepEqual(today.weight, W.NEUTRAL_WEIGHT, '?weight=today: all 1');
  assert.ok(none.latencyMs >= 60 && none.latencyMs <= 75, `input-to-hit latency ${none.latencyMs} ms is within 60-75 ms`);
  assert.ok(today.latencyMs > 75, `today's ${today.latencyMs} ms is above the band, so the change is real`);
  assert.ok(none.hitstopPerHit > today.hitstopPerHit * 1.2 && none.hitstopPerHit < a.hitstopPerHit, 'hit-stop is longer than today and shorter than A');
});
