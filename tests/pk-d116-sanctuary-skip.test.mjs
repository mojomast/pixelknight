// Card #116 CH1-A: docs say Lantern Sanctuary is required by the chapter plan but can be skipped in practice,
// and playtesters record a skip as data, not as a defect. Docs only; no game code, route or room change.
//   node --experimental-strip-types --test tests/pk-d116-sanctuary-skip.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (rel) => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const FIRST_CHAPTER = 'docs/pixel-knight/FIRST-CHAPTER.md';
const PLAYTEST = 'docs/pixel-knight/PLAYTEST.md';
const sanctuaryLines = (text) => text.split('\n').filter((line) => /Sanctuary/.test(line));

test('SanctuarySkip::test_first_chapter_says_skippable_and_recorded', () => {
  const doc = read(FIRST_CHAPTER);
  assert.match(doc, /Lantern Sanctuary[^\n]*\brequired\b|\brequired\b[^\n]*Lantern Sanctuary/i, 'a line says the Sanctuary is required');
  assert.ok(
    sanctuaryLines(doc).some((line) => /\bskip\b|\bskipped\b|\bskippable\b/i.test(line)),
    'a line mentions the Sanctuary and that it can be skipped',
  );
  assert.match(doc, /record[^\n]*(?:skip|skipped|skippable)/i, 'the doc says skips are recorded');
  assert.doesNotMatch(doc, /enforc\w*[^\n]*follow-up/i, 'enforcement is no longer framed as a follow-up card');
  for (const line of sanctuaryLines(doc)) {
    assert.doesNotMatch(line, /\boptional\b/i, 'no line calls the Sanctuary optional: ' + line);
  }
});

test('SanctuarySkip::test_playtest_records_skips', () => {
  const doc = read(PLAYTEST);
  assert.match(doc, /Lantern Sanctuary[^.\n]*required/i, 'the route still says the Sanctuary is required');
  assert.ok(
    sanctuaryLines(doc).some((line) => /\bskip\b|\bskipped\b|\bskippable\b/i.test(line)),
    'a line mentions the Sanctuary can be skipped',
  );
  assert.match(doc, /record[^\n]*(?:skip|skipped|skippable)/i, 'the doc says a skip is recorded');
  for (const line of sanctuaryLines(doc)) {
    assert.doesNotMatch(line, /\boptional\b/i, 'no line calls the Sanctuary optional: ' + line);
  }
});
