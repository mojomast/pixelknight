// Approved tests (card #81 CH1, Board Runner): docs/pixel-knight/FIRST-CHAPTER.md states the chapter the owners
// decided on 2026-12-02 18:42 ET (#74): Sunlit Courtyard -> Flooded Cloister -> Sunlit Courtyard -> Ash Crypt,
// Lantern Sanctuary REQUIRED, 10-15 minutes for a FIRST-TIME player. Docs only; no route or room change.
//   node --experimental-strip-types --test tests/pk-c81-first-chapter.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const DOC = new URL('../docs/pixel-knight/FIRST-CHAPTER.md', import.meta.url);
const README = new URL('../docs/pixel-knight/README.md', import.meta.url);
const { AREAS } = await import('../src/region.ts');
const read = () => fs.readFileSync(DOC, 'utf8');
const area = (id) => AREAS.find((a) => a.id === id);
const link = (from, to) => area(from).links.find((l) => l.to === to);

test('FirstChapter::test_doc_exists_and_is_indexed', () => {
  assert.ok(fs.existsSync(DOC), 'docs/pixel-knight/FIRST-CHAPTER.md exists');
  assert.match(fs.readFileSync(README, 'utf8'), /\(\.\/FIRST-CHAPTER\.md\)/, 'README.md links to FIRST-CHAPTER.md');
});

test('FirstChapter::test_route_is_the_decided_four_rooms', () => {
  const doc = read();
  assert.match(doc, /Sunlit Courtyard → Flooded Cloister → Sunlit Courtyard → Ash Crypt/, 'the decided route, in order');
  for (const t of ['Sunlit Courtyard', 'Flooded Cloister', 'Ash Crypt', 'Lantern Sanctuary']) {
    assert.ok(AREAS.some((a) => a.title === t), t + ' is a real area title');
    assert.ok(doc.includes(t), t + ' is named in the doc');
  }
});

test('FirstChapter::test_route_edges_match_the_gates_in_areas', () => {
  // the doc's route claims must be true of src/content/areas.ts
  assert.equal(link('courtyard', 'cloister').gate, 'open');
  assert.equal(link('cloister', 'courtyard').gate, 'open');
  assert.equal(link('courtyard', 'sanctuary').gate, 'open');
  assert.equal(link('sanctuary', 'courtyard').gate, 'open');
  assert.equal(link('courtyard', 'crypt').gate, 'phase');
  assert.equal(area('cloister').grant, 'phase');
  assert.equal(area('crypt').grant, 'climb');
  const doc = read();
  assert.match(doc, /\bphase\b/i, 'the doc says the Crypt door is a phase gate');
  assert.match(doc, /Phase Step/);
  assert.match(doc, /Rook Climb/);
});

test('FirstChapter::test_sanctuary_is_required_not_optional', () => {
  const doc = read();
  assert.match(doc, /Lantern Sanctuary[^\n]*\brequired\b|\brequired\b[^\n]*Lantern Sanctuary/i, 'a line says the Sanctuary is required');
  for (const line of doc.split('\n')) {
    if (/Sanctuary/.test(line)) assert.doesNotMatch(line, /\boptional\b/i, 'no line calls the Sanctuary optional: ' + line);
  }
});

test('FirstChapter::test_length_is_first_time_target', () => {
  const doc = read();
  assert.match(doc, /10–15 min[^\n]*first-time|first-time[^\n]*10–15 min/i, '10–15 min is labelled first-time');
  assert.doesNotMatch(doc, /10–15 min[^\n]*returning/i, 'not labelled returning');
  assert.match(doc, /17\.1 s/, 'the measured 17.1 s of fighting over the three combat rooms is quoted');
});

test('FirstChapter::test_no_proposal_language_and_relic_table', () => {
  const doc = read();
  assert.doesNotMatch(doc, /\bProposal\b|\bproposed\b|\bpropose\b/i, 'no proposal language left');
  for (const id of ['cinder_edge', 'aegis_crest', 'vampiric_chalice', 'greed_crown']) assert.ok(doc.includes(id), id + ' in the relic/shop table');
  assert.match(doc, /greed_crown[^\n]*\b90\b/, 'greed_crown costs 90 shards');
  assert.match(doc, /#40/, 'the doc says what happens to draft PR #40');
});
