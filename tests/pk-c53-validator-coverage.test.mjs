// Approved test (coordinator, card #53 C2). Run:
//   node --experimental-strip-types --test tests/pk-c53-validator-coverage.test.mjs
// validateContent caught broken cross-references but missed the authoring mistakes that fail silently at
// runtime. One case per mutation: the mutation is applied to a copy of the shipped bundle and must produce the
// named issue; the shipped content must still validate with zero issues.
// Reachability (frank-bot review on PR #36): every mutation edits a table the bundle holds by reference
// (STOCK, SIDE_QUESTS, SET_PIECES, BESTIARY, QUESTS, RELICS, AREAS), so editing the copy is the same as editing
// that row in src/content/. Tables derived from AREAS at load time (AREA_CARDS, INTENSITY) cannot drift from
// it, so they have no rule and no test here.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const C = await import('../src/core/contentcheck.ts');
const clone = (v) => JSON.parse(JSON.stringify(v));
const base = clone(C.buildContentBundle());
const issuesFor = (mutate) => { const b = clone(base); mutate(b); return C.validateContent(b); };
const expectIssue = (mutate, want, label) => {
  const issues = issuesFor(mutate);
  assert.ok(issues.some((i) => want.test(i)), label + ': expected ' + want + ' in ' + JSON.stringify(issues));
};

test('Coverage::the shipped content still validates with zero issues', () => {
  assert.deepEqual(C.validateContent(C.buildContentBundle()), []);
});

test('Coverage::an area with a bogus kind is rejected', () => {
  expectIssue((b) => { b.areas[0].kind = 'dungeon'; }, /area courtyard kind dungeon: unknown kind/, 'bogus kind');
});

test('Coverage::two areas on the same map cell are rejected (already caught on main; guard)', () => {
  expectIssue((b) => { b.areas[3].col = b.areas[0].col; b.areas[3].row = b.areas[0].row; }, /duplicate map cell/, 'same cell');
});

test('Coverage::a quest speaker that is not a SPEAKERS key is rejected', () => {
  expectIssue((b) => { b.quests[0].speaker = 'The Herald'; }, /quest drowned-bell speaker The Herald: unknown speaker/, 'quest speaker');
});

test('Coverage::a quest with no SCRIPTS entry is rejected', () => {
  expectIssue((b) => { b.quests.push({ ...clone(b.quests[1]), id: 'silent-step' }); }, /quest silent-step: no SCRIPTS entry silent-step:start/, 'no start script');
  expectIssue((b) => { b.quests.push({ ...clone(b.quests[1]), id: 'silent-step' }); }, /quest silent-step: no SCRIPTS entry silent-step:done/, 'no done script');
});

test('Coverage::a relic with no branch in computeBuildStats is rejected', () => {
  expectIssue((b) => { b.relics.push({ ...clone(b.relics[0]), id: 'hollow_charm' }); }, /relic hollow_charm: no effect in computeBuildStats/, 'inert relic');
});

test('Coverage::every rule names only the mutated thing (no false positives on unrelated rows)', () => {
  const issues = issuesFor((b) => { b.areas[0].kind = 'dungeon'; });
  assert.ok(issues.every((i) => i.includes('courtyard')), 'a bogus kind on courtyard reports only courtyard: ' + JSON.stringify(issues));
  const relic = issuesFor((b) => { b.relics.push({ ...clone(b.relics[0]), id: 'hollow_charm' }); });
  assert.ok(relic.every((i) => i.includes('hollow_charm')), 'an added relic reports only that relic: ' + JSON.stringify(relic));
});

// frank-bot review on PR #36 (comment 331 list): the six mutations validateContent still returned [] for.
test('Coverage::a stock item with an unknown effect is rejected', () => {
  expectIssue((b) => { b.stock[0].effect = 'heal2'; }, new RegExp('stock ' + base.stock[0].id + ' effect heal2: unknown effect'), 'unknown effect');
});

test('Coverage::a slay side quest with count 0 or a non-integer count is rejected', () => {
  const slay = base.sideQuests.findIndex((q) => q.kind === 'slay');
  assert.ok(slay >= 0, 'shipped content has a slay side quest');
  const id = base.sideQuests[slay].id;
  expectIssue((b) => { b.sideQuests[slay].count = 0; }, new RegExp('side quest ' + id + ' count 0: slay count must be a whole number of at least 1'), 'slay count 0');
  expectIssue((b) => { b.sideQuests[slay].count = 2.5; }, new RegExp('side quest ' + id + ' count 2\\.5: slay count must be a whole number of at least 1'), 'slay count 2.5');
});

test('Coverage::two side quests rewarding the same lore id are rejected', () => {
  const lore = base.sideQuests[0].reward.lore;
  assert.equal(typeof lore, 'string', 'first side quest rewards a lore page');
  expectIssue((b) => { b.sideQuests[1].reward.lore = lore; }, new RegExp('duplicate side quest lore ' + lore), 'duplicate lore reward');
});

test('Coverage::a set piece with zero waves is rejected', () => {
  const id = base.setPieces[0].id;
  expectIssue((b) => { b.setPieces[0].waves = []; }, new RegExp('set piece ' + id + ': no waves'), 'zero waves');
});

test('Coverage::a foe with no JOURNAL entry is rejected', () => {
  expectIssue((b) => { b.foes.push({ ...clone(b.foes[1]), kind: 'drifter', name: 'Drifter' }); }, /foe drifter: no journal entry/, 'no journal entry');
});

test('Coverage::a set-piece reward item that is not a relic is rejected directly', () => {
  const id = base.setPieces[0].id;
  expectIssue((b) => { b.setPieces[0].reward.item = 'brass_key'; }, new RegExp('set piece ' + id + ' reward item brass_key: not a relic'), 'non-relic arena reward');
});

test('Coverage::the six review rules name only the mutated row', () => {
  const effect = issuesFor((b) => { b.stock[0].effect = 'heal2'; });
  assert.ok(effect.length > 0 && effect.every((i) => i.includes(base.stock[0].id)), 'unknown effect names only that item: ' + JSON.stringify(effect));
  const waves = issuesFor((b) => { b.setPieces[0].waves = []; });
  assert.ok(waves.length > 0 && waves.every((i) => i.includes(base.setPieces[0].id)), 'zero waves names only that set piece: ' + JSON.stringify(waves));
  const foe = issuesFor((b) => { b.foes.push({ ...clone(b.foes[1]), kind: 'drifter', name: 'Drifter' }); });
  assert.ok(foe.length > 0 && foe.every((i) => i.includes('drifter')), 'a new foe reports only that foe: ' + JSON.stringify(foe));
});
