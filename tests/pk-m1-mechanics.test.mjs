// Tests for M1 (#24): docs/pixel-knight/MECHANICS.md answers the seven required questions.
// Written first (red: the file does not exist), then the doc (green). Documentation only, no src/ change.
// Run: node --experimental-strip-types --test tests/pk-m1-mechanics.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const DOC = new URL('../docs/pixel-knight/MECHANICS.md', import.meta.url);
const text = () => readFileSync(DOC, 'utf8');
const SECTIONS = ['1. Verb set', '2. Feel targets', '3. Damage model', '4. Encounter shape', '5. The loop between fights', '6. What "built for replay" means', '7. Progression'];

/** The body of a "## n. ..." section, up to the next "## ". */
function section(md, title) {
  const start = md.indexOf('\n## ' + title);
  assert.ok(start >= 0, 'section present: ' + title);
  const rest = md.slice(start + 4);
  const end = rest.indexOf('\n## ');
  return end < 0 ? rest : rest.slice(0, end);
}

test('Mechanics::test_doc_exists_and_is_linked_from_spec', () => {
  assert.ok(existsSync(DOC), 'docs/pixel-knight/MECHANICS.md exists');
  const spec = readFileSync(new URL('../SPEC.md', import.meta.url), 'utf8');
  assert.match(spec, /docs\/pixel-knight\/MECHANICS\.md/, 'SPEC.md links to it');
});

test('Mechanics::test_every_question_has_a_decision_and_a_rejected_option', () => {
  const md = text();
  for (const title of SECTIONS) {
    const body = section(md, title);
    assert.match(body, /\*\*(Decision|Decided)[^*]*\*\*/, title + ': has a decision (or the owners\' recorded decision)');
    assert.match(body, /\*\*Rejected[^*]*\*\*/, title + ': names a rejected competitor option');
    assert.match(body, /\*\*Why[^*]*\*\*/, title + ': gives the reason');
  }
});

test('Mechanics::test_every_feel_number_has_a_source', () => {
  const body = section(text(), '2. Feel targets');
  const rows = body.split('\n').filter((l) => /^\|/.test(l) && !/^\|[-| ]+\|$/.test(l)).slice(1);
  assert.ok(rows.length >= 8, 'a feel table with at least 8 targets');
  for (const row of rows) {
    const cells = row.split('|').slice(1, -1).map((c) => c.trim());
    assert.ok(cells.length >= 5, 'row has name, today, target, unit/frames and source: ' + row.slice(0, 60));
    assert.ok(/[0-9]/.test(cells[2]), 'target holds a number: ' + cells[0]);
    assert.ok(cells[cells.length - 1].length > 10, 'source is not empty: ' + cells[0]);
  }
});

test('Mechanics::test_lists_the_cards_it_unblocks_and_open_owner_decisions', () => {
  const md = text();
  assert.match(md, /\n## Cards this unblocks/, 'has a cards-it-unblocks list');
  for (const id of ['R3', 'R4']) assert.ok(md.includes(id), 'mentions ' + id);
  assert.match(md, /\n## Decisions for the owners/, 'has an owner decision list');
});

test('Mechanics::test_does_not_touch_the_game', async () => {
  // Docs only: the tuning table the doc cites is unchanged by this card.
  const { TUNE } = await import('../src/content/tune.ts');
  assert.equal(TUNE.playerHp, 6);
  assert.equal(TUNE.dodgeIFrame, 0.22);
  assert.equal(TUNE.buffer, 0.15);
});
