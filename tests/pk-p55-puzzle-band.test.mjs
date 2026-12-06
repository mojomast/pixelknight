// Approved tests (card #55, Board Runner): the Plate Vault is a puzzle room with an incidental guard fight.
//   node --experimental-strip-types --test tests/pk-p55-puzzle-band.test.mjs
// #54 measured the vault at 5.9 s against the standard 15-30 s band (-9.1 s). The owners chose to reclassify it,
// not retune it: a `puzzle` room with foes is a puzzle with an incidental guard fight, banded 5-15 s. No HP, foe,
// weight or room change; the other bands and every other room's classification stay as they were.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const FL = await import('../scripts/fight-length.mjs');
const { AREAS } = await import('../src/region.ts');
const RESULTS = new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url);
const DOC = new URL('../docs/pixel-knight/FIGHT-LENGTH.md', import.meta.url);
const readCells = () => fs.readFileSync(RESULTS, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const area = (id) => AREAS.find((a) => a.id === id);

test('PuzzleBand::the band table gains a puzzle band of 5-15 s and keeps the other three', () => {
  assert.deepEqual(FL.BANDS, { standard: [12, 25], puzzle: [5, 15], elite: [25, 45], arena: [60, 120], boss: [60, 90] }); // card #87 targets; puzzle unchanged
});

test('PuzzleBand::bandFor sends puzzle rooms with foes to the puzzle band, and nothing else moves', () => {
  assert.equal(FL.bandFor(area('vault'), 3), 'puzzle');
  assert.equal(FL.bandFor(area('vault'), 0), 'none');
  assert.equal(FL.bandFor(area('cinder-cooling'), 0), 'none', 'a foe-less puzzle room is still unbanded');
  assert.equal(FL.bandFor(area('cloister'), 4), 'standard');
  assert.equal(FL.bandFor(area('forge'), 8), 'standard');
  assert.equal(FL.bandFor(area('belfry'), 1), 'arena'); // card #87: set-piece elite rooms are wave arenas
  assert.equal(FL.bandFor(area('sanctum'), 5), 'boss');
  const kinds = new Map();
  for (const a of AREAS) kinds.set(a.id, FL.bandFor(a, 2));
  const puzzleRooms = AREAS.filter((a) => a.kind === 'puzzle').map((a) => a.id);
  for (const [id, band] of kinds) assert.equal(band === 'puzzle', puzzleRooms.includes(id), id + ' puzzle band iff puzzle kind');
});

test('PuzzleBand::a puzzle room is judged against 5-15 s in both tables', () => {
  const cell = (seed, fightS) => ({ area: 'vault', seed, pilot: 'survivor', foeCount: 3, foesSeen: 3, fightS, ttk: fightS, hitsTaken: 1, revives: 0, survived: true, capped: false });
  const inside = FL.summarizeFollowUp([cell('A', 5.4), cell('B', 6.5)], AREAS).find((r) => r.area === 'vault');
  assert.equal(inside.band, 'puzzle');
  assert.equal(inside.outside, 0, '5.9 s is inside 5-15 s');
  const slow = FL.summarizeFollowUp([cell('A', 20), cell('B', 22)], AREAS).find((r) => r.area === 'vault');
  assert.equal(slow.outside, 6, '21 s is 6 s over the 15 s top of the puzzle band');
  const quick = FL.summarizeFollowUp([cell('A', 2), cell('B', 4)], AREAS).find((r) => r.area === 'vault');
  assert.equal(quick.outside, -2, '3 s is 2 s under the 5 s floor');
  const press = FL.summarize([{ ...cell('A', 10), pilot: 'press', foeCount: 3 }], AREAS).find((r) => r.area === 'vault');
  assert.equal(press.band, 'puzzle');
  assert.equal(press.outside, 0);
});

test('PuzzleBand::the committed vault row is a puzzle row inside its band, and no other row changed band', () => {
  const rows = FL.summarizeFollowUp(readCells().filter((c) => c.pilot === 'survivor'), AREAS);
  const vault = rows.find((r) => r.area === 'vault');
  assert.equal(vault.band, 'puzzle');
  assert.ok(vault.cleared >= 3 && vault.mean >= 5 && vault.mean <= 15, 'the measured vault mean sits in 5-15 s');
  assert.equal(vault.outside, 0);
  // gale-aerie (card #88) is the one named elite in the follow-up, so it keeps the 'elite' band.
  // sanctum joined the follow-up in card #89 with the boss band.
  // saltglass-cache joined the follow-up in card #152 as a standard room (its #93 survivor cells).
  for (const r of rows.filter((x) => x.area !== 'vault' && x.area !== 'gale-aerie' && x.area !== 'sanctum' && x.area !== 'saltglass-cache')) assert.equal(r.band, 'arena', r.area + ' is a wave arena (card #87)');
  assert.equal(rows.find((x) => x.area === 'saltglass-cache').band, 'standard', 'saltglass-cache is a standard room (card #152)');
  assert.equal(rows.find((x) => x.area === 'gale-aerie').band, 'elite', 'gale-aerie is a named elite (card #87)');
  assert.equal(rows.find((x) => x.area === 'sanctum').band, 'boss', 'sanctum is the boss room (card #89)');
});

test('PuzzleBand::the doc states the reclassification and its reason, and the regenerated tables carry it', () => {
  const doc = fs.readFileSync(DOC, 'utf8');
  assert.match(doc, /puzzle 5-15 s/, 'the bands line lists the puzzle band');
  assert.match(doc, /## Plate Vault: a puzzle room, not a combat room \(card #55\)/);
  assert.match(doc, /incidental guard fight/);
  assert.match(doc, /no HP|not retuned|no retun/i, 'says nothing was retuned');
  assert.match(doc, /\| vault \| puzzle \| puzzle \|/, 'vault is a puzzle-band row in the generated tables');
  assert.doesNotMatch(doc, /^- vault: -9\.1 s$/m, 'the vault is no longer outside its band');
  assert.doesNotMatch(doc, /\| vault \| puzzle \| standard \|/);
});
