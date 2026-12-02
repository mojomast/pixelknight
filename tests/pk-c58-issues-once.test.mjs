// Approved test (card #58, Board Runner): validateContent reports each issue exactly once.
// Why: when C1 (`checkText`) and C2 (`checkFoeJournal`) were merged, both rules emitted
// `foe <kind>: no journal entry`, so one authoring mistake was reported twice and every count built from
// `issues` drifted. The older tests only assert the line is PRESENT, so a re-duplication stayed green.
//   node --experimental-strip-types --test tests/pk-c58-issues-once.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const C = await import('../src/core/contentcheck.ts');
const clone = (v) => JSON.parse(JSON.stringify(v));
const base = clone(C.buildContentBundle());
const issuesFor = (mutate) => { const b = clone(base); mutate(b); return C.validateContent(b); };
const count = (issues, line) => issues.filter((i) => i === line).length;
const repeated = (issues) => [...new Set(issues.filter((line, i) => issues.indexOf(line) !== i))];
const assertEachOnce = (issues, label) => assert.deepEqual(repeated(issues), [], label + ': an issue is reported more than once');

test('IssuesOnce::the guard itself catches a doubled line', () => {
  assert.deepEqual(repeated(['a', 'b', 'a', 'a', 'c', 'c']), ['a', 'c']);
  assert.throws(() => assertEachOnce(['foe beetle: no journal entry', 'foe beetle: no journal entry'], 'meta'), /more than once/);
  assertEachOnce(['a', 'b'], 'meta');
});

test('IssuesOnce::the shipped content reports nothing, so nothing twice', () => {
  const issues = C.validateContent(C.buildContentBundle());
  assert.deepEqual(issues, []);
});

test('IssuesOnce::a foe with no journal entry is reported exactly once (the C1 + C2 collision)', () => {
  const issues = issuesFor((b) => { delete b.journal.beetle; });
  assert.equal(count(issues, 'foe beetle: no journal entry'), 1, JSON.stringify(issues));
  assert.equal(issues.length, 1, 'that mutation yields that one issue and nothing else: ' + JSON.stringify(issues));
});

test('IssuesOnce::two rules that could both fire on the same foe each report once', () => {
  const issues = issuesFor((b) => {
    delete b.journal.beetle;
    const foe = b.foes.find((f) => f.kind === 'beetle');
    foe.name = '';
    foe.counter = '  ';
  });
  assert.equal(count(issues, 'foe beetle: no journal entry'), 1, JSON.stringify(issues));
  assert.equal(count(issues, 'foe beetle: empty name'), 1, JSON.stringify(issues));
  assert.equal(count(issues, 'foe beetle: empty counter'), 1, JSON.stringify(issues));
  assertEachOnce(issues, 'beetle with no journal, name or counter');
});

const MUTATIONS = {
  'journal missing for every foe': (b) => { b.journal = {}; },
  'blank area subtitle': (b) => { b.areas[0].subtitle = ''; },
  'bogus area kind': (b) => { b.areas[0].kind = 'dungeon'; },
  'two areas on one map cell': (b) => { b.areas[3].col = b.areas[0].col; b.areas[3].row = b.areas[0].row; },
  'quest speaker unknown': (b) => { b.quests[0].speaker = 'The Herald'; },
  'quest with no scripts': (b) => { b.quests.push({ ...clone(b.quests[1]), id: 'silent-step' }); },
  'stock item with an unknown effect': (b) => { b.stock[0].effect = 'bogus_effect'; },
  'slay quest count 0': (b) => { const q = b.sideQuests.find((s) => s.kind === 'slay'); q.count = 0; },
  'set piece with no waves': (b) => { b.setPieces[0].waves = []; },
  'blank merchant name and greet line': (b) => { b.merchant.name = ''; b.merchant.greet = ['', 'hello']; },
  'lore page on an unknown area': (b) => { b.lore[0].area = 'nowhere'; },
  'journal entry for an unknown foe': (b) => { b.journal.ghost = { notes: ['a', 'b', 'c'] }; },
  'bark for an unknown speaker': (b) => { b.barks.nobody = ['hi']; },
};

for (const [label, mutate] of Object.entries(MUTATIONS)) {
  test('IssuesOnce::no issue line repeats: ' + label, () => {
    const issues = issuesFor(mutate);
    assert.ok(issues.length > 0, 'the mutation must be caught at all: ' + label);
    assertEachOnce(issues, label);
  });
}

test('IssuesOnce::stacking every mutation at once still repeats nothing', () => {
  const issues = issuesFor((b) => { for (const m of Object.values(MUTATIONS)) m(b); });
  assert.ok(issues.length >= Object.keys(MUTATIONS).length);
  assertEachOnce(issues, 'all mutations');
});
