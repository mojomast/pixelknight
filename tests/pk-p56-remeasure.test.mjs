// Approved tests (card #56, Board Runner): belfry and bell-spire re-measured with the survivor pilot.
//   node --experimental-strip-types --test tests/pk-p56-remeasure.test.mjs
// #47's press pilot clears a set-piece room when the live-foe list empties between arena waves, so its belfry and
// bell-spire rows can stop after wave one. This card re-measures both with the arena-aware survivor pilot, adds them
// to the #54 follow-up table, and says in the doc by how much the #47 rows were short. Measurement only: no
// tuning, no band change, and the #47 press rows and the #54 rows stay byte-identical.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { runCell } from './harness/sweep-encounter.mjs';

const FL = await import('../scripts/fight-length.mjs');
const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const RESULTS = new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url);
const DOC = new URL('../docs/pixel-knight/FIGHT-LENGTH.md', import.meta.url);
const readCells = () => fs.readFileSync(RESULTS, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const sha = (lines) => createHash('sha256').update(lines.join('\n') + '\n').digest('hex');
const NEW = ['belfry', 'bell-spire'];

test('Remeasure::the follow-up covers belfry and bell-spire with 24 seeds each, the old areas keep 6', () => {
  assert.deepEqual(FL.FOLLOW_UP.areas, ['vault', 'gauntlet', 'rookery', 'belfry', 'bell-spire', 'gale-aerie', 'sanctum', 'saltglass-cache']);
  assert.equal(FL.FOLLOW_UP.pilot, 'survivor');
  assert.equal(FL.seedsFor('vault'), 6);
  assert.equal(FL.seedsFor('gauntlet'), 6);
  assert.equal(FL.seedsFor('rookery'), 6);
  assert.equal(FL.seedsFor('belfry'), 24);
  assert.equal(FL.seedsFor('bell-spire'), 24);
  assert.deepEqual(FL.WAVE_ONE_AREAS, NEW);
});

test('Remeasure::the #47 press cells and the #54 survivor cells are byte-identical to main', () => {
  const lines = fs.readFileSync(RESULTS, 'utf8').trim().split('\n');
  const press = lines.filter((l) => JSON.parse(l).pilot === 'press');
  assert.equal(press.length, 78);
  // Card #88: the Chain Seneschal gained a phase 2, so every room that holds one (belfry, bell-spire,
  // gauntlet, rookery) re-measured; these hashes are the regenerated results, not the #47/#54 originals.
  // Card #124: gale-aerie shrank to normal and re-measured. A re-measure of plain main 3079459 also moves the
  // sanctum, cinder-foundry and sunken-undercroft press rows (main's committed rows were stale), so this hash is the #124 re-measure.
  // Card #124 (Kyle 2026-12-04): gale-aerie's 7-elite second wave re-measured its 3 press rows (8.1-9.4 s -> 17.8-19.2 s);
  // no other press row changed.
  // Card #93 (Kyle 2026-12-04): the forge press rows re-measured with +2 fodder and the
  // saltglass-cache press rows with its 5-foe lineup; no other press row changed.
  // Card #152: a full measure:fights on main 01ff86b replaced stale committed rows: crypt FL-2 press and
  // sanctum FL-1/FL-3 press (the #140 phases), so this hash is the #152 regeneration.
  // Card #124 (Kyle 2026-12-04 19:36 ET): gale-aerie's third 7-elite swooper wave re-measured its 3 press rows
  // (17.8-19.2 s -> FL-1 27.62 s; FL-2/FL-3 die at about 26-28 s, as the press pilot gets no health refill); no other press row changed.
  // Card #173: a full measure:fights on main bce09b9 (after #126's phase-1 seneschal hold) replaced stale rows: belfry and
  // bell-spire press moved with #126; courtyard, forge, crypt, cinder-foundry, cinder-cache and the ossuary rooms had
  // already moved on main 5977f74 (merges since #124). A re-run reproduces every row, so this hash is the #173 regeneration.
  assert.equal(sha(press), '1039ab87ccc4307c6d0d8e79c50fb12adfbbed38a204613c22ace22b28103611', 'the press rows are the card #173 regeneration');
  const old = lines.filter((l) => { const c = JSON.parse(l); return c.pilot === 'survivor' && !NEW.includes(c.area) && c.area !== 'gale-aerie' && c.area !== 'sanctum' && c.area !== 'saltglass-cache'; }); // card #89: sanctum cells are new, not part of this hash; card #152: saltglass-cache cells are new too
  assert.equal(old.length, 18);
  // Card #152: the regeneration also replaced four stale vault survivor rows (FL-2, FL-4, FL-5, FL-6).
  // Card #173: the bce09b9 regeneration moved the gauntlet and rookery survivor rows (both hold a Chain Seneschal; #126).
  // Card #174: the gauntlet survivor rows re-measured with the pilot's sidestep (FOLLOW_UP_SIDESTEP); vault and rookery rows are unchanged.
  assert.equal(sha(old), '736b2c7c9bdcf00a31d0699477a621c7e50c0980799e4af00c7c7836f9965a0f', 'the vault, gauntlet and rookery rows are the card #174 regeneration');
});

test('Remeasure::each new area has 24 survivor cells, at least 3 cleared, and the clears span the arena waves', () => {
  const cells = readCells().filter((c) => c.pilot === 'survivor');
  for (const area of NEW) {
    const mine = cells.filter((c) => c.area === area);
    assert.equal(mine.length, 24, area + ' has one cell per seed');
    assert.deepEqual(mine.map((c) => c.seed), Array.from({ length: 24 }, (_, i) => 'FL-' + (i + 1)));
    const cleared = mine.filter((c) => c.fightS !== null);
    assert.ok(cleared.length >= 3, area + ' clears on at least 3 seeds, got ' + cleared.length);
    for (const c of cleared) {
      assert.equal(c.arenaCleared, true, area + ' ' + c.seed + ': a clear is the arena clear');
      assert.ok(c.setPiece, area + ' has a set piece');
      assert.ok(c.foesSeen >= 15, area + ' ' + c.seed + ': every wave fought, saw ' + c.foesSeen);
      assert.ok(c.fightS > 30, area + ' ' + c.seed + ': a multi-wave fight is far longer than the #47 wave-one row');
    }
    for (const c of mine.filter((x) => x.fightS === null)) assert.equal(c.capped, true, 'a run without a time is a capped stall: ' + c.seed);
  }
});

test('Remeasure::two pinned cells reproduce exactly, same seed same number', async () => {
  const a = await runCell({ encounter: 'area:belfry', seed: 'FL-1', weight: DEFAULT_WEIGHT, pilot: 'survivor' });
  // Card #126: the phase-1 seneschal keeps its own idle loop above half health instead of falling through to the
  // beetle charge, so both pinned cells move. These are the post-fix values on the merged tree; the 24-seed mean in
  // FIGHT-LENGTH.md (60.1 s belfry, 71.4 s bell-spire) is still the pre-fix baseline and is owed a re-measure if the
  // owners accept the fix. 50.77 was the pre-#126 value (51.07 before card #88).
  // The close is not line-of-sight gated: in the rookery arena the knight and the seneschal sit 3.5 m apart on
  // opposite sides of cover, so an LOS-gated close left the last foe unreached and the arena never cleared.
  // Pins below are the measured values with that change in place (rookery FL-1 clears at 92.02 s, 3 revives).
  assert.equal(a.fightS, 50.55); // -0.22 s vs main's 50.77 (51.18 with the LOS-gated close)
  assert.equal(a.foesSeen, 18);
  assert.equal(a.setPiece, 'belfry-carillon-lockdown');
  assert.equal(a.arenaCleared, true);
  const b = await runCell({ encounter: 'area:bell-spire', seed: 'FL-3', weight: DEFAULT_WEIGHT, pilot: 'survivor' });
  assert.equal(b.fightS, 49.05); // -9.20 s vs main's 58.25; under the doc's pre-fix minimum, see the note above
  assert.equal(b.foesSeen, 17);
  assert.equal(b.setPiece, 'bell-spire-last-watch');
  assert.equal(b.arenaCleared, true);
});

const press = (area, seed, fightS, foeCount = 1) => ({ area, seed, pilot: 'press', foeCount, fightS });
const surv = (area, seed, fightS, foesSeen = 18) => ({ area, seed, pilot: 'survivor', foesSeen, fightS, foeCount: 1 });

test('Remeasure::waveOneComparison sets the #47 press mean against the survivor mean', () => {
  const pressCells = [press('belfry', 'FL-1', 10), press('belfry', 'FL-2', null), press('belfry', 'FL-3', 20), press('bell-spire', 'FL-1', 15), press('vault', 'FL-1', 5)];
  const survivorCells = [surv('belfry', 'FL-1', 50), surv('belfry', 'FL-2', null, 6), surv('belfry', 'FL-3', 70), surv('bell-spire', 'FL-3', 60, 17), surv('vault', 'FL-1', 5, 3)];
  const rows = FL.waveOneComparison(pressCells, survivorCells);
  assert.deepEqual(rows.map((r) => r.area), ['belfry', 'bell-spire'], 'only the two re-measured rooms, in order');
  const [b, s] = rows;
  assert.equal(b.pressMean, 15);
  assert.equal(b.pressFoes, 1);
  assert.equal(b.survivorMean, 60);
  assert.equal(b.survivorCleared, 2);
  assert.equal(b.survivorRuns, 3);
  assert.equal(b.survivorFoesSeen, 18);
  assert.equal(b.ratio, 4);
  assert.equal(s.pressMean, 15);
  assert.equal(s.survivorMean, 60);
  assert.equal(s.survivorFoesSeen, 17);
  assert.equal(s.ratio, 4);
  const empty = FL.waveOneComparison([], [])[0];
  assert.equal(empty.pressMean, null);
  assert.equal(empty.survivorMean, null);
  assert.equal(empty.ratio, null);
});

test('Remeasure::renderWaveOneTable has one row per room and the ratio', () => {
  const rows = FL.waveOneComparison(
    [press('belfry', 'FL-1', 10), press('belfry', 'FL-3', 20), press('bell-spire', 'FL-1', 15)],
    [surv('belfry', 'FL-1', 50), surv('belfry', 'FL-3', 70), surv('bell-spire', 'FL-3', 60, 17)],
  );
  const md = FL.renderWaveOneTable(rows);
  assert.match(md, /\| area \| band \| #47 press foes \| #47 press mean s \| survivor foes seen \| survivor cleared\/runs \| survivor mean s \| survivor \/ press \|/);
  assert.match(md, /\| belfry \| arena \| 1 \| 15 \| 18 \| 2\/2 \| 60 \| 4x \|/);
  assert.match(md, /\| bell-spire \| arena \| 1 \| 15 \| 17 \| 1\/1 \| 60 \| 4x \|/);
});

test('Remeasure::the doc carries the generated tables and says plainly that #47 stopped after the first wave', () => {
  const cells = readCells();
  const doc = fs.readFileSync(DOC, 'utf8');
  const block = (name) => {
    const a = doc.indexOf(`<!-- ${name}:start -->`);
    const b = doc.indexOf(`<!-- ${name}:end -->`);
    assert.ok(a !== -1 && b > a, name + ' markers present');
    return doc.slice(a, b);
  };
  const survivorCells = cells.filter((c) => c.pilot === 'survivor');
  const waveOne = FL.renderWaveOneTable(FL.waveOneComparison(cells.filter((c) => c.pilot === 'press'), survivorCells));
  assert.ok(block('waveone').includes(waveOne), 'the wave-one table is exactly what the committed results render');
  for (const a of NEW) assert.match(block('followup'), new RegExp('\\| ' + a + ' \\|'), a + ' is a follow-up row');
  assert.match(doc, /## Re-measured: belfry and bell-spire \(card #56\)/);
  assert.match(doc, /wave one/i);
  assert.match(doc, /lower bound/i);
  assert.match(doc, /24 seeds/);
  assert.match(doc, /stall/i, 'the capped runs are explained, not hidden');
});
