// Approved test for M4 (card #27): combat weight A/B prototype. Run:
//   node --experimental-strip-types --test tests/pk-combat-weight.test.mjs
// Behaviour:
//   - one URL switch, ?weight=a or ?weight=b, picks variant A (weighty) or B (twitchy); no
//     switch keeps today's numbers;
//   - src/content/combatweight.ts is the only place A and B differ, and its rows follow the
//     card's directions (A: longer windup and recovery, heavier hit-stop, tighter i-frames,
//     higher per-hit damage; B the opposite);
//   - each row really reaches the knight: windup, recovery, per-hit damage, dodge i-frames,
//     and hit-stop in the running game (hit-stop compared with the same row at x1);
//   - the scripted encounter (tests/harness/weight-encounter.mjs) measures time-to-kill, hits
//     taken and input-to-hit latency for both, and A run with B's row plays exactly like B.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runEncounter, formatTable } from './harness/weight-encounter.mjs';

const W = await import('../src/content/combatweight.ts');
const S = await import('../src/core/combatweight.ts');
const P = await import('../src/player.ts');
const R = await import('../src/relics.ts');
const M = await import('../src/meta.ts');
const KNOBS = ['windup', 'recovery', 'hitstop', 'dodgeIFrame', 'damage'];
const slot = (v = 0) => ({ value: v });
const color = () => { const c = { r: 0, g: 0, b: 0, set(r, g, b) { c.r = r; c.g = g; c.b = b; return c; } }; return { value: c }; };
const fakeRig = () => ({ mesh: { visible: false }, walking: slot(), flash: slot(), scaleX: slot(1), scaleY: slot(1), emissive: color() });

test('CombatWeight::test_table_rows_follow_the_card_directions', () => {
  assert.deepEqual(Object.keys(W.COMBAT_WEIGHT).sort(), ['A', 'B']);
  for (const row of [W.COMBAT_WEIGHT.A, W.COMBAT_WEIGHT.B, W.NEUTRAL_WEIGHT]) assert.deepEqual(Object.keys(row).sort(), [...KNOBS].sort());
  for (const k of KNOBS) assert.equal(W.NEUTRAL_WEIGHT[k], 1, 'no switch keeps today\'s ' + k);
  const { A, B } = W.COMBAT_WEIGHT;
  assert.ok(A.windup > 1 && B.windup < 1, 'A winds up longer, B shorter');
  assert.ok(A.recovery > B.recovery && B.recovery < 1, 'B recovers faster');
  assert.ok(A.hitstop > 1 && B.hitstop < 1, 'A has heavier hit-stop');
  assert.ok(A.dodgeIFrame < 1 && B.dodgeIFrame > 1, 'A has tighter i-frames, B more generous');
  assert.ok(A.damage > B.damage, 'A hits harder per hit');
});

test('CombatWeight::test_switch_reads_the_weight_param', () => {
  assert.equal(S.weightVariant('a'), 'A');
  assert.equal(S.weightVariant('B'), 'B');
  for (const v of [null, '', 'c', 'weighty']) assert.equal(S.weightVariant(v), null);
  assert.equal(S.weightFor('A'), W.COMBAT_WEIGHT.A);
  assert.equal(S.weightFor('B'), W.COMBAT_WEIGHT.B);
  assert.equal(S.weightFor(null), W.DEFAULT_WEIGHT, 'no switch is the owner-approved mix (card #39)');
  assert.equal(S.weightVariant('today'), 'TODAY');
  assert.equal(S.weightFor('TODAY'), W.NEUTRAL_WEIGHT, '?weight=today keeps the pre-M4 numbers');
});

// Drive one light swing and one dodge through the real player rules with a given row.
function probe(weight) {
  const stats = R.computeBuildStats([], M.defaultMeta());
  const p = P.createPlayer(fakeRig(), stats);
  P.resetPlayerForRun(p, stats, 0, 0);
  if (weight) p.weight = weight;
  const buffers = { attack: 0.15, heavy: 0, dodge: 0, spin: 0, javelin: 0 };
  let windup = null;
  let activeEnd = null;
  let damage = null;
  let f = 0;
  for (; f < 120; f++) {
    P.updatePlayer(p, 1 / 60, 0, 0, null, buffers, [], true, stats);
    if (p.attack && windup === null) { windup = f; damage = p.attack.damage; }
    if (windup !== null && !p.attack && activeEnd === null) activeEnd = f;
    if (f > 0 && p.state === 'idle') break;
  }
  const recovery = f - activeEnd;
  for (let i = 0; i < 60; i++) P.updatePlayer(p, 1 / 60, 0, 0, null, { attack: 0, heavy: 0, dodge: 0, spin: 0, javelin: 0 }, [], true, stats);
  P.updatePlayer(p, 1 / 60, 1, 0, null, { attack: 0, heavy: 0, dodge: 0.15, spin: 0, javelin: 0 }, [], true, stats);
  return { windup, recovery, damage, iframes: p.iframes, weight: p.weight };
}

test('CombatWeight::test_rows_reach_the_knight', () => {
  const base = probe(null);
  assert.deepEqual(base.weight, W.NEUTRAL_WEIGHT, 'a new knight starts on today\'s numbers');
  const a = probe(W.COMBAT_WEIGHT.A);
  const b = probe(W.COMBAT_WEIGHT.B);
  console.log('player probe (frames at 60 fps):', JSON.stringify({ base, a, b }, (k, v) => (k === 'weight' ? undefined : v)));
  assert.ok(a.windup > base.windup && base.windup > b.windup, `windup frames A ${a.windup} > base ${base.windup} > B ${b.windup}`);
  assert.ok(a.recovery > b.recovery && b.recovery < base.recovery, `recovery frames A ${a.recovery}, base ${base.recovery}, B ${b.recovery}`);
  assert.ok(a.damage > b.damage, `per-hit damage A ${a.damage} > B ${b.damage}`);
  assert.equal(base.damage, 1, 'today\'s light hit is 1');
  assert.ok(a.iframes < base.iframes && base.iframes < b.iframes, `dodge i-frames A ${a.iframes} < base ${base.iframes} < B ${b.iframes}`);
});

test('CombatWeight::test_scripted_encounter_measures_a_and_b', async () => {
  const base = await runEncounter({ query: 'weight=today' });
  const a = await runEncounter({ query: 'weight=a' });
  const b = await runEncounter({ query: 'weight=b' });
  console.log('\n' + formatTable([['A (weighty)', a], ['B (twitchy)', b], ['today (no switch)', base]]) + '\n');
  assert.deepEqual(base.weight, W.NEUTRAL_WEIGHT, '?weight=today: the pre-M4 numbers');
  assert.deepEqual(await runEncounter({ query: 'weight=a' }), a, 'a run is reproducible');
  assert.deepEqual(a.weight, W.COMBAT_WEIGHT.A, '?weight=a selects row A');
  assert.deepEqual(b.weight, W.COMBAT_WEIGHT.B, '?weight=b selects row B');
  assert.deepEqual(a.foes, b.foes, 'same foes');
  for (const r of [a, b]) {
    assert.ok(r.ttk !== null, 'the fight finishes');
    assert.ok(r.latencyMs !== null, 'latency was measured');
  }
  assert.ok(a.latencyMs > b.latencyMs, `input-to-hit latency A ${a.latencyMs}ms > B ${b.latencyMs}ms`);
  assert.ok(a.hitstopPerHit > b.hitstopPerHit, `hit-stop frames per hit A ${a.hitstopPerHit} > B ${b.hitstopPerHit}`);
  assert.notEqual(a.ttk, b.ttk, 'time-to-kill differs');
});

test('CombatWeight::test_table_is_the_only_difference', async () => {
  const b = await runEncounter({ query: 'weight=b' });
  const aAsB = await runEncounter({ query: 'weight=a', rows: { A: { ...W.COMBAT_WEIGHT.B } } });
  assert.deepEqual(aAsB, b, 'variant A with B\'s row plays exactly like variant B');
});

// Hit-stop is checked against the same variant with only its hit-stop multiplier reset to 1,
// because A also hits harder (bigger hits already pick longer freezes).
test('CombatWeight::test_hitstop_row_scales_the_freeze', async () => {
  const a = await runEncounter({ query: 'weight=a' });
  const flat = await runEncounter({ query: 'weight=a', rows: { A: { hitstop: 1 } } });
  assert.ok(a.hitstopPerHit > flat.hitstopPerHit * 1.5, `hit-stop frames per hit: A ${a.hitstopPerHit} vs A with hit-stop x1 ${flat.hitstopPerHit}`);
});
