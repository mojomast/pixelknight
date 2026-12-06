// Approved tests (card #87 BAND-TARGETS, Board Runner). Kyle, 2026-12-02 18:42 ET (#74 decisions 6-8, P1): bands are
// TARGETS for all rooms. standard 12-25 s, named elite 25-45 s, wave arena 60-120 s, boss 60-90 s, puzzle 5-15 s.
// A wave arena is an `elite` room with a set piece (SET_PIECES); an `elite` room without one is a named elite.
// No retune, no HP change, no new measurement: the tables are re-rendered from the committed results.jsonl.
//   node --experimental-strip-types --test tests/pk-b87-band-targets.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const FL = await import('../scripts/fight-length.mjs');
const { AREAS } = await import('../src/region.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const RESULTS = new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url);
const DOC = new URL('../docs/pixel-knight/FIGHT-LENGTH.md', import.meta.url);
const MECH = new URL('../docs/pixel-knight/MECHANICS.md', import.meta.url);
const readCells = () => fs.readFileSync(RESULTS, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const area = (id) => AREAS.find((a) => a.id === id);

test('BandTargets::test_band_table_is_the_decided_targets', () => {
  assert.deepEqual(FL.BANDS, { standard: [12, 25], puzzle: [5, 15], elite: [25, 45], arena: [60, 120], boss: [60, 90] });
});

// Kyle 2026-12-04 19:36 ET (card #124): "Add one swooper wave and move gale-aerie to the 25-45 s
// named-elite band". This withdraws his 11:16 ET 15-25 s override, so gale-aerie has no own band.
// Kyle 2026-12-05 09:51 ET (card #163): the opening ramp keeps courtyard and cloister at 3-11 s;
// those two are now the only AREA_BANDS overrides (floor 2.5, see scripts/fight-length.mjs).
test('BandTargets::test_gale_aerie_band_is_kyles_dec4_decision', () => {
  assert.deepEqual(FL.AREA_BANDS, { courtyard: 'opening', cloister: 'opening' });
  assert.deepEqual(FL.bandRange('courtyard', 'standard'), [2.5, 11], 'courtyard is the opening ramp (card #163)');
  assert.deepEqual(FL.bandRange('cloister', 'standard'), [2.5, 11], 'cloister is the opening ramp (card #163)');
  assert.deepEqual(FL.bandRange('gale-aerie', 'elite'), [25, 45]);
  assert.deepEqual(FL.bandRange('rookery', 'elite'), [25, 45], 'other named elites keep 25-45 s');
  const c = (a, fightS) => ({ area: a, foeCount: 11, fightS, ttk: fightS, engageS: 1, hitsTaken: 0, survived: true, capped: false });
  const by = Object.fromEntries(FL.summarize([c('gale-aerie', 20)], AREAS).map((r) => [r.area, r]));
  assert.equal(by['gale-aerie'].band, 'elite', 'still classed a named elite');
  assert.ok(by['gale-aerie'].outside < 0, '20 s is now under gale-aerie\'s 25-45 s band');
  const by30 = Object.fromEntries(FL.summarize([c('gale-aerie', 30)], AREAS).map((r) => [r.area, r]));
  assert.equal(by30['gale-aerie'].outside, 0, '30 s is inside the 25-45 s named-elite band');
});

test('BandTargets::test_bandFor_splits_named_elites_from_wave_arenas', () => {
  const arenaIds = new Set(SET_PIECES.map((s) => s.area));
  for (const a of AREAS.filter((x) => x.kind === 'elite')) {
    assert.equal(FL.bandFor(a, 3), arenaIds.has(a.id) ? 'arena' : 'elite', a.id);
  }
  assert.equal(FL.bandFor(area('gale-aerie'), 4), 'elite', 'Gale Aerie (Harrier, no set piece) is a named elite');
  for (const id of ['belfry', 'bell-spire', 'gauntlet', 'rookery']) assert.equal(FL.bandFor(area(id), 1), 'arena', id);
  assert.equal(FL.bandFor(area('rookery'), 0), 'none', 'no foes, no band');
  assert.equal(FL.bandFor(area('sanctum'), 1), 'boss');
  assert.equal(FL.bandFor(area('courtyard'), 6), 'standard');
  assert.equal(FL.bandFor(area('vault'), 3), 'puzzle');
});

test('BandTargets::test_outside_uses_the_new_numbers', () => {
  const c = (a, fightS) => ({ area: a, foeCount: 3, fightS, ttk: fightS, engageS: 1, hitsTaken: 0, survived: true, capped: false });
  const by = Object.fromEntries(FL.summarize([c('courtyard', 11), c('forge', 26), c('gale-aerie', 50), c('sanctum', 100), c('belfry', 59)], AREAS).map((r) => [r.area, r]));
  assert.equal(by.courtyard.outside, 0, '11 s is inside the opening ramp band (2.5-11 s, card #163)');
  assert.equal(by.forge.outside, 1, '26 s is 1 s over the 25 s standard ceiling');
  assert.equal(by['gale-aerie'].outside, 5, '50 s is 5 s over the 45 s named-elite ceiling (gale-aerie, Kyle 2026-12-04 19:36 ET, card #124)');
  assert.equal(by.sanctum.outside, 10, '100 s is 10 s over the 90 s boss ceiling');
  assert.equal(by.belfry.outside, -1, '59 s is 1 s under the 60 s arena floor');
});

test('BandTargets::test_committed_doc_is_exactly_what_the_committed_results_render', () => {
  assert.equal(typeof FL.regenerateDoc, 'function', 'scripts/fight-length.mjs exports regenerateDoc(md, cells)');
  const doc = fs.readFileSync(DOC, 'utf8');
  assert.equal(FL.regenerateDoc(doc, readCells()), doc, 'all three generated blocks match results.jsonl (render-only, no re-measure)');
});

test('BandTargets::test_fight_length_doc_states_five_bands_once', () => {
  const doc = fs.readFileSync(DOC, 'utf8');
  const bandLines = doc.split('\n').filter((l) => /^Bands\b/.test(l));
  assert.equal(bandLines.length, 1, 'one Bands line');
  const line = bandLines[0];
  for (const s of ['standard 12-25 s', 'named elite 25-45 s', 'wave arena 60-120 s', 'boss 60-90 s', 'puzzle 5-15 s']) assert.ok(line.includes(s), 'Bands line has ' + s);
  assert.match(line, /DECISION-PACK\.md/, 'cites the decision');
  assert.doesNotMatch(doc, /120[-–]180/, 'the old boss band is gone');
  assert.match(doc, /\| gale-aerie \| elite \| elite \|/, 'gale-aerie row is a named elite');
  assert.match(doc, /\| belfry \| elite \| arena \|/, 'belfry row is a wave arena');
});

test('BandTargets::test_mechanics_agrees_with_fight_length', () => {
  const md = fs.readFileSync(MECH, 'utf8');
  assert.match(md, /12–25 s/, 'MECHANICS states the standard target');
  assert.match(md, /25–45 s/);
  assert.match(md, /60–90 s/);
  assert.doesNotMatch(md, /15–30 s|120–180 s/, 'no stale band numbers left in MECHANICS.md');
  assert.match(md, /FIGHT-LENGTH\.md/, 'points at the one band table');
});
