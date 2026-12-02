// Approved tests for M5 (#35): scripts/sweep/stats.mjs, the sweep's statistics (pure, no game).
// Bees must not edit this file. Run: node --experimental-strip-types --test tests/pk-m5-stats.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const S = await import('../scripts/sweep/stats.mjs');
const near = (a, b, eps = 1e-9, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg ?? ''} ${a} ≈ ${b}`);

// mulberry32(seed) returns a function giving floats in [0, 1); same seed, same stream.
test('M5Stats::test_mulberry32_is_seeded', () => {
  const a = S.mulberry32(42); const b = S.mulberry32(42); const c = S.mulberry32(43);
  const xa = Array.from({ length: 5 }, a); const xb = Array.from({ length: 5 }, b); const xc = Array.from({ length: 5 }, c);
  assert.deepEqual(xa, xb);
  assert.notDeepEqual(xa, xc);
  for (const x of xa) assert.ok(x >= 0 && x < 1);
});

// mean, sample sd (n-1; 0 when n < 2), quantile (linear interpolation between order statistics,
// R type 7: h = (n-1)q). All of them ignore null, undefined and NaN. Empty input gives null.
test('M5Stats::test_basic_moments', () => {
  near(S.mean([1, 2, 3, 4]), 2.5);
  near(S.sd([2, 4, 4, 4, 5, 5, 7, 9]), 2.138089935299395, 1e-12);
  assert.equal(S.sd([5]), 0);
  near(S.mean([1, null, 3, NaN, undefined]), 2);
  assert.equal(S.mean([]), null);
  assert.equal(S.mean([null]), null);
  near(S.quantile([1, 2, 3, 4], 0.5), 2.5);
  near(S.quantile([1, 2, 3, 4], 0.25), 1.75);
  near(S.quantile([4, 1, 3, 2], 1), 4);
  near(S.quantile([7], 0.9), 7);
  assert.equal(S.quantile([], 0.5), null);
});

// tCrit(df): two-sided 95% Student t critical value. Exact table values for df 1..30
// (at least these: 1 → 12.706, 2 → 4.303, 4 → 2.776, 9 → 2.262, 30 → 2.042, 3 decimals), and
// 1.96 above 30. tCI(xs) = mean ± tCrit(n-1)·sd/√n, as [lo, hi]; null when n < 2.
test('M5Stats::test_t_interval', () => {
  near(S.tCrit(1), 12.706, 5e-4); near(S.tCrit(2), 4.303, 5e-4); near(S.tCrit(4), 2.776, 5e-4);
  near(S.tCrit(9), 2.262, 5e-4); near(S.tCrit(30), 2.042, 5e-4); near(S.tCrit(200), 1.96, 1e-9);
  const [lo, hi] = S.tCI([10, 12, 14, 16, 18]);
  const half = 2.776 * S.sd([10, 12, 14, 16, 18]) / Math.sqrt(5);
  near(lo, 14 - half, 2e-3); near(hi, 14 + half, 2e-3);
  assert.equal(S.tCI([3]), null);
});

// bootstrapCI(xs, { stat = mean, iters = 2000, seed = 1, level = 0.95 }): percentile bootstrap,
// resampling with mulberry32(seed). Deterministic for a seed; brackets the statistic; a constant
// sample gives [c, c]; null on empty input.
test('M5Stats::test_bootstrap_ci', () => {
  const xs = [3, 5, 4, 6, 8, 7, 5, 4, 6, 5];
  const a = S.bootstrapCI(xs, { seed: 7 });
  const b = S.bootstrapCI(xs, { seed: 7 });
  assert.deepEqual(a, b, 'deterministic for a seed');
  assert.ok(a[0] < S.mean(xs) && S.mean(xs) < a[1], 'brackets the mean');
  assert.ok(a[1] - a[0] < 3, 'not absurdly wide');
  assert.deepEqual(S.bootstrapCI([2, 2, 2], { seed: 1 }), [2, 2]);
  assert.equal(S.bootstrapCI([], {}), null);
  const med = S.bootstrapCI(xs, { seed: 7, stat: (v) => S.quantile(v, 0.5) });
  assert.ok(med[0] <= 5 && 5 <= med[1]);
});

// summarize(xs) → { n, nMissing, mean, sd, min, max, ci: tCI or null }. n counts finite numbers only.
test('M5Stats::test_summarize', () => {
  const s = S.summarize([1, 2, 3, null, 4]);
  assert.equal(s.n, 4); assert.equal(s.nMissing, 1);
  near(s.mean, 2.5); near(s.sd, S.sd([1, 2, 3, 4])); assert.equal(s.min, 1); assert.equal(s.max, 4);
  assert.deepEqual(s.ci, S.tCI([1, 2, 3, 4]));
  const e = S.summarize([null, null]);
  assert.equal(e.n, 0); assert.equal(e.nMissing, 2); assert.equal(e.mean, null); assert.equal(e.ci, null);
});

// factorialEffects(rows, factors): two-level factorial contrasts. Each row is
// { levels: { f: -1 | 1, ... }, y: number | null }; rows with a null y are skipped.
// main[f] = mean(y | f = +1) − mean(y | f = −1);
// interaction['f×g'] (factor order as given) = mean(y | f·g = +1) − mean(y | f·g = −1).
test('M5Stats::test_factorial_effects', () => {
  // y = 10 + 3a − 2b + 1.5ab (coded units) → main a = 6, b = −4, a×b = 3, c = 0.
  const rows = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) rows.push({ levels: { a, b, c }, y: 10 + 3 * a - 2 * b + 1.5 * a * b });
  rows.push({ levels: { a: 1, b: 1, c: 1 }, y: null });
  const fx = S.factorialEffects(rows, ['a', 'b', 'c']);
  near(fx.main.a, 6); near(fx.main.b, -4); near(fx.main.c, 0);
  near(fx.interaction['a×b'], 3); near(fx.interaction['a×c'], 0); near(fx.interaction['b×c'], 0);
  assert.deepEqual(Object.keys(fx.interaction), ['a×b', 'a×c', 'b×c']);
});

// effectCI(groups, factors, { iters, seed }): bootstrap over seeds. `groups` maps a seed to its
// rows (same shape as factorialEffects). Each iteration resamples seeds with replacement
// (mulberry32(seed)), pools their rows and recomputes the effects. Returns, for every main effect
// and interaction, { effect (on all rows), lo, hi, significant: lo > 1e-9 || hi < -1e-9 } (the 1e-9
// tolerance keeps float rounding of an exactly-zero contrast from counting as an effect).
test('M5Stats::test_effect_ci_over_seeds', () => {
  const groups = {};
  const rnd = S.mulberry32(3);
  for (const seed of ['s1', 's2', 's3', 's4', 's5', 's6']) {
    groups[seed] = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) groups[seed].push({ levels: { a, b }, y: 5 + 2 * a + (rnd() - 0.5) * 0.4 });
  }
  const ci = S.effectCI(groups, ['a', 'b'], { iters: 400, seed: 9 });
  assert.deepEqual(ci, S.effectCI(groups, ['a', 'b'], { iters: 400, seed: 9 }), 'deterministic');
  assert.ok(ci.main.a.significant && ci.main.a.lo > 3 && ci.main.a.hi < 5, 'strong effect found');
  assert.ok(!ci.main.b.significant, 'no effect is not significant');
  assert.ok('a×b' in ci.interaction);
});

// rankEffects(mainCI) → array of { factor, effect, lo, hi, significant } sorted by |effect|
// descending (ties keep input order).
test('M5Stats::test_rank_effects', () => {
  const r = S.rankEffects({ x: { effect: -5, lo: -6, hi: -4, significant: true }, y: { effect: 1, lo: -1, hi: 3, significant: false }, z: { effect: 7, lo: 6, hi: 8, significant: true } });
  assert.deepEqual(r.map((e) => e.factor), ['z', 'x', 'y']);
  assert.equal(r[2].significant, false);
});
