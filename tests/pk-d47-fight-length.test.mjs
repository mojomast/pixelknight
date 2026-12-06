// Approved test (coordinator, card #47 D1-instrumentation). Run:
//   node --experimental-strip-types --test tests/pk-d47-fight-length.test.mjs
// Fight length over every area: the M5 sweep harness learns 'area:<id>' encounters (each area's own roster,
// the shipped DEFAULT_WEIGHT feel), measures from the first exchange of damage to the clear, and a summary
// classifies each area against the decided band targets (card #87, Kyle 2026-12-02 18:42 ET: standard 12-25 s, named elite 25-45 s,
// wave arena 60-120 s, boss 60-90 s, puzzle 5-15 s).
// Measurement only: no tuning values change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell, ENCOUNTERS, areaEncounter } from './harness/sweep-encounter.mjs';

const FL = await import('../scripts/fight-length.mjs');
const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const { AREAS } = await import('../src/region.ts');

test('FightLength::the M5 encounters are unchanged and every area has an area encounter', () => {
  assert.deepEqual(Object.keys(ENCOUNTERS), ['single-belfry', 'trio-cloister', 'trio-saltglass', 'crowd-courtyard', 'crowd-forge', 'boss-sanctum']);
  assert.equal(AREAS.length, 26);
  for (const a of AREAS) {
    const e = areaEncounter(a.id);
    assert.equal(e.area, a.id);
    assert.equal(e.kind, 'area');
    assert.ok(Number.isFinite(e.start.x) && Number.isFinite(e.start.z));
    assert.ok(e.capSeconds >= (a.boss ? 240 : 150), a.id + ' cap leaves room above the top of its band');
  }
  assert.throws(() => areaEncounter('atlantis'), /unknown area/);
  assert.deepEqual(FL.BANDS, { standard: [12, 25], puzzle: [5, 15], elite: [25, 45], arena: [60, 120], boss: [60, 90] });
});

test('FightLength::an area cell reports foe count, engage time and fight time; an empty room reports no fight', async () => {
  const c = await runCell({ encounter: 'area:cloister', seed: 'D47', weight: DEFAULT_WEIGHT });
  assert.equal(c.area, 'cloister');
  assert.ok(c.foeCount > 0, 'the cloister has foes');
  assert.ok(c.ttk !== null, 'the press pilot clears the cloister');
  assert.ok(typeof c.engageS === 'number' && c.engageS >= 0 && c.engageS <= c.ttk, 'engage time is inside the encounter');
  assert.ok(Math.abs(c.fightS - (c.ttk - c.engageS)) < 0.02, 'fight time runs from the first exchange to the clear');
  assert.deepEqual(c.weight, { ...DEFAULT_WEIGHT }, 'measured on the shipped feel');
  const again = await runCell({ encounter: 'area:cloister', seed: 'D47', weight: DEFAULT_WEIGHT });
  assert.equal(again.fightS, c.fightS, 'same seed, same number');
  const empty = await runCell({ encounter: 'area:sanctuary', seed: 'D47', weight: DEFAULT_WEIGHT });
  assert.equal(empty.foeCount, 0);
  assert.equal(empty.fightS, null);
  await assert.rejects(() => runCell({ encounter: 'nowhere', seed: '1' }), /unknown encounter/);
});

test('FightLength::summarize gives every area a row with mean and spread, and names rooms outside their band', () => {
  const cell = (area, fightS, extra = {}) => ({ area, foeCount: 3, fightS, ttk: fightS === null ? null : fightS + 1, engageS: 1, hitsTaken: 2, survived: true, capped: false, ...extra });
  const cells = [
    cell('cloister', 10), cell('cloister', 12), cell('cloister', 14),
    cell('belfry', 125), cell('belfry', 135),
    cell('sanctum', 150), cell('sanctum', 160),
    cell('sanctuary', null, { foeCount: 0, ttk: 0, engageS: null }),
    cell('forge', 20), cell('forge', null, { survived: false, ttk: null }),
  ];
  const rows = FL.summarize(cells, AREAS);
  assert.equal(rows.length, 26, 'one row per area, measured or not');
  const by = Object.fromEntries(rows.map((r) => [r.area, r]));
  assert.equal(by.cloister.band, 'opening', 'cloister is the opening ramp (Kyle 2026-12-05 09:51 ET, card #163)');
  assert.equal(by.cloister.runs, 3);
  assert.equal(by.cloister.mean, 12);
  assert.ok(by.cloister.spread > 0, 'spread is reported');
  assert.equal(by.cloister.outside, 1, 'a 12 s cloister is 1 s over the 11 s opening-ramp ceiling (card #163)');
  assert.equal(by.belfry.band, 'arena', 'belfry is a wave arena (it has a set piece)');
  assert.equal(by.belfry.outside, 10, 'belfry is 10 s above the arena band (130 vs 120)');
  assert.equal(by.sanctum.band, 'boss');
  assert.equal(by.sanctum.outside, 65, 'a 155 s sanctum is 65 s over the 90 s boss ceiling (card #87)');
  assert.equal(by.sanctuary.band, 'none', 'a room with no foes has no band');
  assert.equal(by.forge.falls, 1, 'a fall is counted');
  assert.equal(by.forge.runs, 2);
  assert.equal(by.forge.mean, 20, 'the mean uses cleared runs only');
  assert.equal(by.vault.runs, 0, 'an unmeasured area still has a row');
  const md = FL.renderTable(rows);
  for (const a of AREAS) assert.match(md, new RegExp('\\| ' + a.id + ' \\|'), a.id + ' has a table row');
  assert.match(md, /belfry[^\n]*\+10/, 'the table shows how far outside');
});
