// Approved tests (card #82 FOE-A, Board Runner): one new foe kind, the first chapter's shared family (Kyle,
// #74 decision 2, 2026-12-02 18:42 ET: a NEW family). Data row + journal entry + design note only:
// no art, no placement, no setpiece use, no retune of existing foes.
//   node --experimental-strip-types --test tests/pk-f82-foe-family.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { BESTIARY } = await import('../src/content/foes.ts');
const C = await import('../src/codex.ts');
const CC = await import('../src/core/contentcheck.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const NOTE = new URL('../docs/pixel-knight/FOE-FAMILY.md', import.meta.url);
const README = new URL('../docs/pixel-knight/README.md', import.meta.url);
const GLOSSARY = new URL('../docs/pixel-knight/GLOSSARY.md', import.meta.url);
const ROW = {
  kind: 'ashbound', name: 'Ashbound Squire', hp: 5, radius: 0.5, poise: 4, teleSeconds: 0.65,
  counter: 'Step off the lunge line, deflect it, or Phase Step through it; then strike the recovery.',
  role: 'striker', tint: 0xc98a5a,
};

test('FoeFamily::test_row_is_exact_and_last', () => {
  assert.equal(BESTIARY.length, 22, 'exactly one new kind');
  assert.deepEqual(BESTIARY[BESTIARY.length - 1], ROW, 'the new row, appended last, with the exact numbers');
  assert.equal(BESTIARY.filter((f) => f.kind === 'ashbound').length, 1);
});

test('FoeFamily::test_counter_uses_first_chapter_verbs_only', () => {
  // first chapter verbs: move, spin, deflect, Phase Step, Rook Climb. No Hook, javelin, heavy or dash-strike.
  assert.match(ROW.counter, /deflect/i);
  assert.match(ROW.counter, /Phase Step/);
  assert.doesNotMatch(ROW.counter, /hook|javelin|heavy|grapple|dash-strike/i);
});

test('FoeFamily::test_journal_entry_and_validator_clean', () => {
  const e = C.JOURNAL.ashbound;
  assert.ok(e, 'Hunter\'s Journal has an ashbound entry');
  assert.equal(e.notes.length, 3);
  for (const n of e.notes) assert.ok(n.length >= 20 && n.length <= 200, 'note length 20..200');
  assert.match(e.notes.join(' '), /lantern/i, 'the notes describe the lantern tell');
  const issues = CC.validateContent(CC.buildContentBundle());
  assert.deepEqual(issues.filter((i) => /ashbound/.test(i)), [], 'no content issue mentions the new kind');
});

test('FoeFamily::test_not_placed_yet', () => {
  for (const sp of SET_PIECES) for (const w of sp.waves) for (const f of w.foes) assert.notEqual(f.kind, 'ashbound', 'not used by a set piece yet');
  const src = fs.readFileSync(new URL('../src/content/areas.ts', import.meta.url), 'utf8') + fs.readFileSync(new URL('../src/rooms.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /ashbound/, 'no room places it yet (#64 does)');
});

test('FoeFamily::test_design_note_is_falsifiable', () => {
  assert.ok(fs.existsSync(NOTE), 'docs/pixel-knight/FOE-FAMILY.md exists');
  const doc = fs.readFileSync(NOTE, 'utf8');
  assert.match(fs.readFileSync(README, 'utf8'), /\(\.\/FOE-FAMILY\.md\)/, 'README links the note');
  for (const s of ['Ashbound Squire', '`ashbound`', '0.65 s', '0.8 s', '3 m', 'Sunlit Courtyard', 'Flooded Cloister', 'Ash Crypt']) assert.ok(doc.includes(s), 'note states ' + s);
  for (const k of ['skeleton', 'wisp', 'hexer']) assert.match(doc, new RegExp('`' + k + '`'), 'note contrasts with ' + k);
  assert.match(doc, /#64/, 'one-line placement recommendation for #64');
  assert.match(doc, /#65/, 'points the art packet at #65');
  assert.match(fs.readFileSync(GLOSSARY, 'utf8'), /\*\*Ashbound Squire/, 'GLOSSARY has the one name for it');
});
