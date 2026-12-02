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

// frank-bot review pass on PR #20 (2026-12-02).
test('review: one word for a playthrough, one currency word, honest fight times, a countable verb table, S36 not on main', () => {
  const md = readFileSync(new URL('../docs/pixel-knight/MECHANICS.md', import.meta.url), 'utf8');
  const spec = readFileSync(new URL('../SPEC.md', import.meta.url), 'utf8');
  // (1) playthrough rule
  assert.match(md, /\*\*adventure\*\* is player-facing, `run` survives only inside the save key/);
  assert.match(md, /\*\*playthrough\*\* is prose in docs only/);
  assert.ok(!/second run/.test(spec), 'SPEC.md must not say "a second run"');
  // (2) currency (owner answers 2026-12-02, Kyle 2:38 AM ET): two separate currencies. A shard is the
  // adventure currency the merchant prices in; a skill point is the banked profile currency that buys
  // skills and pays the respec fee. Both carry over between adventures; respec only at a shrine.
  const vocab = md.slice(md.indexOf('### The build vocabulary'));
  const row = (w) => vocab.split('\n').find((l) => l.startsWith(`| **${w}**`)) ?? '';
  assert.match(row('Shard'), /the adventure currency/);
  assert.match(row('Shard'), /merchant prices in shards/);
  assert.match(row('Shard'), /"Meta shard" is retired/);
  assert.match(row('Shard'), /banked as skill points/);
  assert.match(row('Skill point'), /the banked profile currency that buys skills and pays the respec fee/);
  assert.match(row('Skill point'), /separate from shards/);
  assert.match(row('Respec'), /only at a shrine/);
  assert.match(row('Archetype'), /between adventures/);
  assert.ok(!/the one currency, and the balance/.test(md), 'the one-balance wording is gone');
  assert.ok(!/respec any time at a sanctuary/.test(md), 'respec is at a shrine only');
  assert.ok((md.match(/\*\*Decided 2026-12-02 \(Kyle, 2:38 AM ET\)/g) ?? []).length >= 3, 'the owner answers are recorded in the decisions list');
  // (3) fight times
  const s2 = md.slice(md.indexOf('## 2.'), md.indexOf('## 3.'));
  assert.match(s2, /3\.5–8\.9 s \(mean 6\.9 s/);
  assert.match(s2, /single-belfry\) takes 14\.6 s and the boss 7\.4 s/);
  assert.ok(!/3\.5–15 s/.test(md) && !/7\.8 s/.test(md));
  // (4) the verb table has as many rows as the doc says
  const s1 = md.slice(md.indexOf('## 1.'), md.indexOf('## 2.'));
  const rows = s1.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Verb') && !l.startsWith('|---')).length;
  assert.equal(rows, 12);
  assert.match(s1, /twelve-verb set above/);
  assert.ok(!/eleven/.test(md));
  // (5) S36 is on main (frank-bot, PR #26 review 2026-12-02 3:43 AM)
  assert.match(md, /S36 \(#36\) is on `main`: the key is `pixel-knight-neon-run-v1`/);
  assert.ok(!/not on `main` yet/.test(md), 'no stale "not on main" claim');
});

// frank-bot review pass on PR #26 (2026-12-02 3:43 AM): four stale lines.
test('review #26: tree size decided, secrets renamed, respec never changes the archetype', () => {
  const rd = (f) => readFileSync(new URL('../docs/pixel-knight/' + f, import.meta.url), 'utf8');
  const md = rd('MECHANICS.md'), bs = rd('BUILD-SYSTEM.md'), gl = rd('GLOSSARY.md');
  assert.ok(!/Size is a decision, not a default/.test(bs), 'BUILD-SYSTEM no longer calls the tree size undecided');
  assert.match(bs, /Size is \*\*decided\*\*[^\n]*24 nodes/);
  assert.ok(!/health and stamina shards/.test(md), 'MECHANICS says Heartstone and Windstone, not health and stamina shards');
  assert.match(md, /Heartstone and Windstone/);
  assert.ok(!/does not touch the archetype/.test(gl), 'GLOSSARY does not claim code behaviour it lacks');
  assert.match(gl, /only between adventures/);
  assert.match(gl, /never changes it/);
});
