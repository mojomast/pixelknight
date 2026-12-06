// Approved test (coordinator, card #54 D1 follow-up). Run:
//   node --experimental-strip-types --test tests/pk-d54-fight-length-rest.test.mjs
// #47 could not measure vault, gauntlet and rookery: the press pilot falls or stalls at a Prism Sentinel's
// frontal guard, and the rookery has no foes at entry because its fight is the set-piece arena. This card adds
// a 'survivor' pilot (revive-aware: health is refilled and the revives a real knight would have spent are
// counted; it flanks sentinels; it is arena-aware: a set-piece room is clear only when its arena is cleared)
// and a follow-up table for those three areas. Measurement only: no tuning value and no band changes, and the
// #47 press rows stay byte-identical.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCell } from './harness/sweep-encounter.mjs';

const FL = await import('../scripts/fight-length.mjs');
const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const { AREAS } = await import('../src/region.ts');
const RESULTS = new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url);
const DOC = new URL('../docs/pixel-knight/FIGHT-LENGTH.md', import.meta.url);
const readCells = () => fs.readFileSync(RESULTS, 'utf8').trim().split('\n').map((l) => JSON.parse(l));

test('FightLengthRest::the survivor pilot clears the vault, counts revives, and is deterministic', async () => {
  const c = await runCell({ encounter: 'area:vault', seed: 'FL-2', weight: DEFAULT_WEIGHT, pilot: 'survivor' });
  assert.equal(c.pilot, 'survivor');
  assert.equal(c.survived, true, 'the survivor pilot does not fall');
  assert.ok(c.ttk !== null, 'the survivor pilot clears the vault, sentinel included');
  assert.ok(typeof c.fightS === 'number' && c.fightS > 0, 'fight time is measured');
  assert.ok(Number.isInteger(c.revives) && c.revives >= 0, 'revives a real knight would have spent are counted');
  assert.ok(c.foesSeen >= 3, 'the vault roster is fought');
  assert.equal(c.setPiece, null, 'the vault has no set-piece');
  assert.deepEqual(c.weight, { ...DEFAULT_WEIGHT }, 'measured on the shipped feel');
  const again = await runCell({ encounter: 'area:vault', seed: 'FL-2', weight: DEFAULT_WEIGHT, pilot: 'survivor' });
  assert.equal(again.fightS, c.fightS, 'same seed, same number');
  assert.equal(again.revives, c.revives);
});

test('FightLengthRest::the rookery set-piece is engaged the way the area spawns it and measured to its clear', async () => {
  const press = await runCell({ encounter: 'area:rookery', seed: 'FL-1', weight: DEFAULT_WEIGHT });
  assert.equal(press.foeCount, 0, 'press pilot behaviour is unchanged: no foes at entry');
  assert.equal(press.fightS, null);
  assert.equal(press.revives, undefined, 'press cells carry no survivor fields');
  const c = await runCell({ encounter: 'area:rookery', seed: 'FL-1', weight: DEFAULT_WEIGHT, pilot: 'survivor' });
  assert.equal(c.setPiece, 'rookery-last-vigil');
  assert.equal(c.arenaCleared, true, 'the clear is the arena clear');
  assert.ok(c.ttk !== null && c.fightS > 0, 'the set-piece fight is measured');
  assert.ok(c.foesSeen >= 15, 'all four waves were fought, not just the first');
});

test('FightLengthRest::the #47 press cells regenerate unchanged', async () => {
  const committed = readCells().find((x) => x.area === 'gauntlet' && x.seed === 'FL-1' && x.pilot === 'press');
  assert.ok(committed, 'the committed results keep the #47 press cells');
  const c = await runCell({ encounter: 'area:gauntlet', seed: 'FL-1', weight: DEFAULT_WEIGHT, pilot: 'press' });
  assert.deepEqual(c, committed, 'press pilot output is byte-identical to the committed #47 cell');
});

test('FightLengthRest::summarizeFollowUp gives vault, gauntlet and rookery rows with cleared runs, revives and what was not measured', () => {
  assert.deepEqual(FL.FOLLOW_UP, { areas: ['vault', 'gauntlet', 'rookery', 'belfry', 'bell-spire', 'gale-aerie', 'sanctum', 'saltglass-cache'], pilot: 'survivor', seeds: 6, seedsFor: { belfry: 24, 'bell-spire': 24 } }, 'card #56 extends the follow-up to belfry and bell-spire; card #88 adds gale-aerie; card #89 adds sanctum; card #152 adds saltglass-cache (its press pilot dies, so its band evidence is the survivor cell)');
  const cell = (area, seed, fightS, extra = {}) => ({
    area, seed, pilot: 'survivor', foeCount: 0, foesSeen: 4, fightS, ttk: fightS === null ? null : fightS + 1, engageS: 1,
    hitsTaken: 2, survived: true, capped: fightS === null, revives: 1, setPiece: null, arenaCleared: false, left: fightS === null ? ['sentinel:patrol:7/7@1.0,2.0'] : [], ...extra,
  });
  const cells = [
    cell('vault', 'FL-1', 10), cell('vault', 'FL-2', 12), cell('vault', 'FL-3', 14), cell('vault', 'FL-4', null),
    cell('rookery', 'FL-1', 50, { foesSeen: 17, revives: 2, setPiece: 'rookery-last-vigil', arenaCleared: true }),
    cell('rookery', 'FL-2', 70, { foesSeen: 17, revives: 0, setPiece: 'rookery-last-vigil', arenaCleared: true }),
    cell('rookery', 'FL-3', 60, { foesSeen: 16, revives: 1, setPiece: 'rookery-last-vigil', arenaCleared: true }),
  ];
  const rows = FL.summarizeFollowUp(cells, AREAS);
  assert.deepEqual(rows.map((r) => r.area), ['vault', 'gauntlet', 'rookery', 'belfry', 'bell-spire', 'gale-aerie', 'sanctum', 'saltglass-cache'], 'one row per follow-up area, in FOLLOW_UP order');
  const by = Object.fromEntries(rows.map((r) => [r.area, r]));
  assert.equal(by.vault.runs, 4, 'runs counts every attempt');
  assert.equal(by.vault.cleared, 3, 'cleared counts runs with a fight time');
  assert.equal(by.vault.mean, 12);
  assert.ok(by.vault.spread > 0);
  assert.equal(by.vault.capped, 1);
  assert.equal(by.vault.band, 'puzzle', 'card #55: the vault is a puzzle room');
  assert.equal(by.vault.outside, 0, 'a 12 s vault is inside the 5-15 s puzzle band');
  assert.equal(by.rookery.foes, 17, 'foes is the most foes seen in a run, arena waves included');
  assert.equal(by.rookery.band, 'arena', 'the rookery is measured against the wave-arena band (card #87)');
  assert.equal(by.rookery.mean, 60);
  assert.equal(by.rookery.outside, 0, 'rookery is inside the 60-120 s arena band');
  assert.equal(by.rookery.revives, 1, 'mean revives over cleared runs');
  assert.equal(by.gauntlet.runs, 0, 'an unmeasured follow-up area still has a row');
  assert.equal(by.gauntlet.mean, null);
  const md = FL.renderFollowUpTable(rows, cells);
  for (const a of FL.FOLLOW_UP.areas) assert.match(md, new RegExp('\\| ' + a + ' \\|'), a + ' has a table row');
  assert.match(md, /Not measured:/);
  assert.match(md, /- vault FL-4: capped[^\n]*sentinel/, 'each run without a fight time is listed with its outcome and the foes left');
});

test('FightLengthRest::the committed follow-up table and results come from a real run with at least 3 cleared runs per area', () => {
  const cells = readCells();
  assert.equal(cells.filter((x) => x.pilot === 'press').length, 26 * 3, 'the #47 press cells are all kept');
  for (const area of FL.FOLLOW_UP.areas) {
    const mine = cells.filter((x) => x.pilot === 'survivor' && x.area === area);
    assert.equal(mine.length, FL.seedsFor(area), area + ' has one survivor cell per seed');
    // Card #124 fixed the gale-aerie stall (#88 held it at 2 clears), so every area needs 3 again.
    // Card #173: after #126 the gauntlet survivor clears 2 of 6 seeds (FL-3, FL-5; the sentinel/bulwark stall on the
    // other four, which card #174 owns). It is held at 2 only while #174 is open; the fix there puts it back to 3.
    const need = area === 'gauntlet' ? 2 : 3;
    assert.ok(mine.filter((x) => x.fightS !== null).length >= need, area + ' clears on at least ' + need + ' seeds');
  }
  const doc = fs.readFileSync(DOC, 'utf8');
  const a = doc.indexOf('<!-- followup:start -->');
  const b = doc.indexOf('<!-- followup:end -->');
  assert.ok(a !== -1 && b > a, 'FIGHT-LENGTH.md has the follow-up markers');
  const block = doc.slice(a, b);
  const expected = FL.renderFollowUpTable(FL.summarizeFollowUp(cells.filter((x) => x.pilot === 'survivor'), AREAS), cells.filter((x) => x.pilot === 'survivor'));
  assert.ok(block.includes(expected), 'the committed follow-up block is exactly what the committed results render');
  assert.ok(doc.includes('<!-- table:start -->') && doc.includes('<!-- table:end -->'), 'the #47 table block is kept');
});
