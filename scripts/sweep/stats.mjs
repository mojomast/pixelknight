// Pure statistics helpers for the combat lever sweep. No I/O.

const isFiniteNumber = (x) => typeof x === 'number' && Number.isFinite(x);

const finiteValues = (xs) => xs.filter(isFiniteNumber);

/** Mulberry32 seeded PRNG; returns a function producing floats in [0, 1). */
export function mulberry32(seed) {
  let a = seed | 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Arithmetic mean of finite values, ignoring null/undefined/NaN; null when empty. */
export function mean(xs) {
  const values = finiteValues(xs);
  if (values.length === 0) return null;
  let sum = 0;
  for (const v of values) sum += v;
  return sum / values.length;
}

/** Sample standard deviation (n-1), ignoring missing values; null when empty, 0 when n < 2. */
export function sd(xs) {
  const values = finiteValues(xs);
  const n = values.length;
  if (n === 0) return null;
  if (n < 2) return 0;
  const m = mean(values);
  let sum = 0;
  for (const v of values) {
    const d = v - m;
    sum += d * d;
  }
  return Math.sqrt(sum / (n - 1));
}

/** R type-7 quantile (linear interpolation) of finite values; null when empty. */
export function quantile(xs, q) {
  const values = finiteValues(xs).sort((a, b) => a - b);
  const n = values.length;
  if (n === 0) return null;
  if (n === 1) return values[0];
  const h = (n - 1) * q;
  const lo = Math.floor(h);
  const hi = Math.ceil(h);
  if (lo === hi) return values[lo];
  return values[lo] + (h - lo) * (values[hi] - values[lo]);
}

const T_CRIT_95 = [
  12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228,
  2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086,
  2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042,
];

/** Two-sided 95% Student t critical value; table for df 1..30, else 1.96. */
export function tCrit(df) {
  if (df >= 1 && df <= 30) return T_CRIT_95[df - 1];
  return 1.96;
}

/** Two-sided 95% t confidence interval for the mean; null when n < 2. */
export function tCI(xs) {
  const values = finiteValues(xs);
  const n = values.length;
  if (n < 2) return null;
  const m = mean(values);
  const half = tCrit(n - 1) * sd(values) / Math.sqrt(n);
  return [m - half, m + half];
}

/** Seeded percentile bootstrap CI for a statistic (default mean); null when empty. */
export function bootstrapCI(xs, { stat = mean, iters = 2000, seed = 1, level = 0.95 } = {}) {
  const values = finiteValues(xs);
  const n = values.length;
  if (n === 0) return null;
  const rng = mulberry32(seed);
  const stats = [];
  for (let i = 0; i < iters; i++) {
    const sample = new Array(n);
    for (let j = 0; j < n; j++) sample[j] = values[Math.floor(rng() * n)];
    stats.push(stat(sample));
  }
  const tail = (1 - level) / 2;
  return [quantile(stats, tail), quantile(stats, 1 - tail)];
}

/** Summary of finite values: count, missing count, moments, range, and t CI. */
export function summarize(xs) {
  const values = finiteValues(xs);
  const n = values.length;
  let min = null;
  let max = null;
  for (const v of values) {
    if (min === null || v < min) min = v;
    if (max === null || v > max) max = v;
  }
  return {
    n,
    nMissing: xs.length - n,
    mean: mean(values),
    sd: sd(values),
    min,
    max,
    ci: tCI(values),
  };
}

/** Two-level factorial main effects and pairwise interaction contrasts. */
export function factorialEffects(rows, factors) {
  const usable = rows.filter((row) => row && isFiniteNumber(row.y));
  const main = {};
  for (const factor of factors) {
    let sumPos = 0;
    let nPos = 0;
    let sumNeg = 0;
    let nNeg = 0;
    for (const row of usable) {
      const level = row.levels ? row.levels[factor] : undefined;
      if (level === 1) {
        sumPos += row.y;
        nPos += 1;
      } else if (level === -1) {
        sumNeg += row.y;
        nNeg += 1;
      }
    }
    main[factor] = nPos && nNeg ? sumPos / nPos - sumNeg / nNeg : null;
  }
  const interaction = {};
  for (let i = 0; i < factors.length; i++) {
    for (let j = i + 1; j < factors.length; j++) {
      const f = factors[i];
      const g = factors[j];
      let sumPos = 0;
      let nPos = 0;
      let sumNeg = 0;
      let nNeg = 0;
      for (const row of usable) {
        const lf = row.levels ? row.levels[f] : undefined;
        const lg = row.levels ? row.levels[g] : undefined;
        if (lf === undefined || lg === undefined) continue;
        const product = lf * lg;
        if (product === 1) {
          sumPos += row.y;
          nPos += 1;
        } else if (product === -1) {
          sumNeg += row.y;
          nNeg += 1;
        }
      }
      interaction[`${f}×${g}`] = nPos && nNeg ? sumPos / nPos - sumNeg / nNeg : null;
    }
  }
  return { main, interaction };
}

/** Bootstrap-over-seeds CIs for factorial effects, pooled per resample. */
export function effectCI(groups, factors, { iters = 1000, seed = 1 } = {}) {
  const seeds = Object.keys(groups);
  const k = seeds.length;
  const allRows = [];
  for (const s of seeds) allRows.push(...groups[s]);
  const pooled = factorialEffects(allRows, factors);
  const rng = mulberry32(seed);
  const mainStats = {};
  for (const factor of factors) mainStats[factor] = [];
  const interactionStats = {};
  for (const key of Object.keys(pooled.interaction)) interactionStats[key] = [];

  for (let i = 0; i < iters; i++) {
    const sampled = [];
    for (let j = 0; j < k; j++) {
      const s = seeds[Math.floor(rng() * k)];
      sampled.push(...groups[s]);
    }
    const fx = factorialEffects(sampled, factors);
    for (const factor of factors) mainStats[factor].push(fx.main[factor]);
    for (const key of Object.keys(interactionStats)) {
      interactionStats[key].push(fx.interaction[key]);
    }
  }

  const summary = (effect, stats) => {
    const lo = quantile(stats, 0.025);
    const hi = quantile(stats, 0.975);
    const significant = (lo !== null && lo > 1e-9) || (hi !== null && hi < -1e-9);
    return { effect, lo, hi, significant };
  };

  const main = {};
  for (const factor of factors) {
    main[factor] = summary(pooled.main[factor], mainStats[factor]);
  }
  const interaction = {};
  for (const key of Object.keys(interactionStats)) {
    interaction[key] = summary(pooled.interaction[key], interactionStats[key]);
  }
  return { main, interaction };
}

/** Rank main effects by absolute size descending; ties keep input order. */
export function rankEffects(mainCI) {
  return Object.keys(mainCI)
    .map((factor) => {
      const entry = mainCI[factor];
      return {
        factor,
        effect: entry.effect,
        lo: entry.lo,
        hi: entry.hi,
        significant: entry.significant,
      };
    })
    .sort((a, b) => {
      const ea = Number.isFinite(a.effect) ? Math.abs(a.effect) : 0;
      const eb = Number.isFinite(b.effect) ? Math.abs(b.effect) : 0;
      return eb - ea;
    });
}
