// Approved tests for M5 (#35): scripts/sweep/report.mjs, the sweep's markdown report (pure; uses
// scripts/sweep/stats.mjs and scripts/sweep/design.mjs). Bees must not edit this file.
// Run: node --experimental-strip-types --test tests/pk-m5-report.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const Rep = await import('../scripts/sweep/report.mjs');
const D = await import('../scripts/sweep/design.mjs');
const S = await import('../scripts/sweep/stats.mjs');

// A synthetic sweep: ttk depends strongly on damage (down) and windup (up), not at all on dodgeIFrame;
// hitsTaken depends on dodgeIFrame for the dodger pilot only. Noise is a small deterministic offset
// per seed (the same for every cell of that seed), so factorial contrasts are exact.
function synth() {
  const rnd = S.mulberry32(11);
  const cells = D.battery({ encounters: ['trio-cloister', 'boss-sanctum'], seeds: D.seedList(4) });
  const offset = Object.fromEntries(D.seedList(4).map((s) => [s, (rnd() - 0.5) * 0.2]));
  return cells.map((c) => {
    const w = c.weight;
    const noise = offset[c.seed];
    const ttk = 10 * w.windup / w.damage + (c.encounter === 'boss-sanctum' ? 20 : 0) + noise;
    const hits = c.pilot === 'dodger' ? Math.max(0, Math.round(4 / w.dodgeIFrame + noise)) : 4;
    const result = { ttk, duration: ttk, hitsTaken: hits, damageTaken: hits, survived: true, hpLeft: 0.5, latencyMs: 80 * w.windup, maxHurtChainS: 0.3 * w.hitstop, timeToDie: null };
    if (c.id === 'baseline|trio-cloister|press|s1') return { ...c, result: null, error: 'crashed' };
    return { ...c, result };
  });
}

// formatSummary(summary, digits = 2) → 'mean ± sd [lo, hi]' with toFixed(digits) numbers, '[lo, hi]'
// omitted when ci is null; '—' when n is 0; ' (k missing)' appended when nMissing > 0.
test('M5Report::test_format_summary', () => {
  assert.equal(Rep.formatSummary(S.summarize([1, 2, 3])), `2.00 ± 1.00 [${S.tCI([1, 2, 3])[0].toFixed(2)}, ${S.tCI([1, 2, 3])[1].toFixed(2)}]`);
  assert.equal(Rep.formatSummary(S.summarize([4]), 1), '4.0 ± 0.0');
  assert.equal(Rep.formatSummary(S.summarize([null])), '— (1 missing)');
  assert.match(Rep.formatSummary(S.summarize([1, 2, null])), /\(1 missing\)$/);
});

// leverTable(records, lever, { metrics, encounter?, pilot? }): markdown table, one row per value of
// D.LEVERS[lever] in order (the 1 row comes from 'baseline' records, the others from that lever's
// 'oat' records), filtered by encounter/pilot when given. Header:
// '| <lever> | n | <metric> | ... |' then a '|---|...' line; each row: value, n (records with a
// result), then formatSummary of that metric over the matching records.
test('M5Report::test_lever_table', () => {
  const recs = synth();
  const t = Rep.leverTable(recs, 'damage', { metrics: ['ttk', 'hitsTaken'], encounter: 'trio-cloister', pilot: 'press' });
  const rows = t.trim().split('\n');
  assert.equal(rows[0], '| damage | n | ttk | hitsTaken |');
  assert.match(rows[1], /^\|(-+\|)+$/);
  assert.equal(rows.length, 2 + 5);
  assert.match(rows[2], /^\| 0\.5 \| 4 \| (19\.9\d|20\.\d\d) ± /);
  assert.match(rows[4], /^\| 1 \| 3 \| (9\.9\d|10\.\d\d) ± .* \(1 missing\) \|/, 'baseline row; the crashed record counts as missing');
  assert.match(rows[6], /^\| 2 \| 4 \| (4\.9\d|5\.\d\d) ± /);
  // Values are summarised as they are, not rounded (hpLeft is 0.5 in every synthetic cell).
  const hp = Rep.leverTable(recs, 'damage', { metrics: ['hpLeft'], encounter: 'trio-cloister', pilot: 'press' }).trim().split('\n');
  assert.match(hp[2], /^\| 0\.5 \| 4 \| 0\.50 ± 0\.00 /, 'fractional metrics keep their value');
});

// rankLevers(records, metric, { encounter?, pilot?, iters = 1000, seed = 1 }): main effects of the
// 2^5 factorial arms (B level → A level) on `metric`, with S.effectCI over seeds, ranked with
// S.rankEffects. Returns { ranking, interactions } where interactions is an array of
// { pair, effect, lo, hi, significant } sorted by |effect| descending.
test('M5Report::test_rank_levers', () => {
  const recs = synth();
  const { ranking, interactions } = Rep.rankLevers(recs, 'ttk', { encounter: 'trio-cloister', pilot: 'press', iters: 300, seed: 3 });
  assert.deepEqual(ranking.slice(0, 2).map((r) => r.factor).sort(), ['damage', 'windup']);
  const dodge = ranking.find((r) => r.factor === 'dodgeIFrame');
  assert.equal(dodge.significant, false, 'dodge i-frames do not move ttk');
  assert.ok(ranking.find((r) => r.factor === 'damage').effect < 0, 'more damage, shorter fights');
  assert.equal(interactions.length, 10);
  assert.ok(Math.abs(interactions[0].effect) >= Math.abs(interactions[9].effect));
  assert.ok(interactions.some((i) => i.pair === 'windup×damage' && i.significant), 'windup/damage is non-additive');
});

// renderReport(records, { metrics, iters, seed }) → the full markdown report with these sections,
// in this order: '## Lever tables' (a '### <lever>' per lever, one table per encounter × pilot under
// it, each preceded by a '#### <encounter> · <pilot>' line), '## Lever ranking', '## Interactions',
// '## Boss', '## No significant effect', '## Errors'. '## No significant effect' lists every
// lever × metric × encounter × pilot whose ranking entry is not significant (one '- ' line each).
// '## Errors' lists errored cell ids or says 'None.'.
test('M5Report::test_render_report_sections', () => {
  const md = Rep.renderReport(synth(), { metrics: ['ttk', 'hitsTaken'], iters: 200, seed: 5 });
  const heads = md.split('\n').filter((l) => /^## /.test(l));
  assert.deepEqual(heads, ['## Lever tables', '## Lever ranking', '## Interactions', '## Boss', '## No significant effect', '## Errors']);
  for (const k of Object.keys(D.LEVERS)) assert.ok(md.includes('\n### ' + k + '\n'), 'section for ' + k);
  assert.ok(md.includes('#### boss-sanctum · dodger'));
  const none = md.split('## No significant effect')[1].split('## Errors')[0];
  assert.ok(/- dodgeIFrame .*ttk/.test(none), 'dodge i-frames listed as no effect on ttk');
  assert.ok(md.split('## Errors')[1].includes('baseline|trio-cloister|press|s1'));
  assert.ok(md.split('## Boss')[1].split('## No significant effect')[0].includes('boss-sanctum'));
});
