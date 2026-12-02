// Approved test (coordinator, card #53 C2). Run:
//   node --experimental-strip-types --test tests/pk-c53-validator-coverage.test.mjs
// validateContent caught broken cross-references but missed the authoring mistakes that fail silently at
// runtime. One case per mutation: the mutation is applied to a copy of the shipped bundle and must produce the
// named issue; the shipped content must still validate with zero issues.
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
const newArea = (b) => ({ ...clone(b.areas[0]), id: 'tidal-annex', title: 'Tidal Annex', col: 90, row: 90, links: [] });

test('Coverage::the shipped content still validates with zero issues', () => {
  assert.deepEqual(C.validateContent(C.buildContentBundle()), []);
});

test('Coverage::an area with a bogus kind is rejected', () => {
  expectIssue((b) => { b.areas[0].kind = 'dungeon'; }, /area courtyard kind dungeon: unknown kind/, 'bogus kind');
});

test('Coverage::two areas on the same map cell are rejected (already caught on main; guard)', () => {
  expectIssue((b) => { b.areas[3].col = b.areas[0].col; b.areas[3].row = b.areas[0].row; }, /duplicate map cell/, 'same cell');
});

test('Coverage::an area title that disagrees with AREA_CARDS is rejected', () => {
  expectIssue((b) => { b.areas[0].title = 'The Wrong Yard'; }, /area courtyard title The Wrong Yard: AREA_CARDS says /, 'title drift');
});

test('Coverage::a new area missing from AREA_CARDS is rejected', () => {
  expectIssue((b) => { b.areas.push(newArea(b)); }, /area tidal-annex: missing from AREA_CARDS/, 'no card');
});

test('Coverage::a new area missing from INTENSITY is rejected', () => {
  expectIssue((b) => { b.areas.push(newArea(b)); }, /area tidal-annex: missing from INTENSITY/, 'no intensity');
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
