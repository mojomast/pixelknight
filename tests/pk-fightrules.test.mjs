// F1 (#44): M1 section 4 "is this a fight?" as rules. See src/core/fightrules.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const F = await import('../src/core/fightrules.ts');
const { BESTIARY } = await import('../src/content/foes.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const { AREA_SQUADS } = await import('../src/areadress.ts');

const room = (foes, extra = {}) => ({ id: 'r', foes, doorsLock: true, hazard: false, ...extra });
const rules = (issues) => issues.map((i) => i.rule).sort();

test('FightRules::test_two_roles_with_a_flank_foe_is_a_fight', () => {
  assert.deepEqual(F.judgeFight(room(['skeleton', 'bulwark']), BESTIARY), []);
});

test('FightRules::test_one_role_is_a_corridor_not_a_fight', () => {
  assert.deepEqual(rules(F.judgeFight(room(['skeleton', 'skeleton'], { hazard: true }), BESTIARY)), ['roles']);
});

test('FightRules::test_a_hazard_or_lever_gives_a_reason_to_move', () => {
  const flat = ['skeleton', 'wisp'];
  assert.deepEqual(rules(F.judgeFight(room(flat), BESTIARY)), ['move']);
  assert.deepEqual(F.judgeFight(room(flat, { hazard: true }), BESTIARY), []);
  assert.deepEqual(F.judgeFight(room(flat, { lever: true }), BESTIARY), []);
});

test('FightRules::test_doors_must_lock', () => {
  assert.deepEqual(rules(F.judgeFight(room(['skeleton', 'bulwark'], { doorsLock: false }), BESTIARY)), ['doors']);
});

test('FightRules::test_more_than_five_live_foes_fails', () => {
  const six = ['skeleton', 'skeleton', 'skeleton', 'skeleton', 'skeleton', 'bulwark'];
  assert.deepEqual(rules(F.judgeFight(room(six), BESTIARY)), ['live']);
  assert.deepEqual(F.judgeFight(room(six.slice(1)), BESTIARY), []);
});

test('FightRules::test_more_than_two_ranged_fails', () => {
  assert.deepEqual(rules(F.judgeFight(room(['wisp', 'wisp', 'moth', 'bulwark']), BESTIARY)), ['ranged']);
});

test('FightRules::test_boss_alone_is_judged_by_the_boss_option', () => {
  assert.deepEqual(F.judgeFight(room(['boss'], { hazard: true }), BESTIARY), [], 'default is duel');
  assert.deepEqual(rules(F.judgeFight(room(['boss'], { hazard: true }), BESTIARY, { boss: 'strict' })), ['boss']);
  // A boss with escorts is judged on the escorts' roles like any room.
  assert.deepEqual(F.judgeFight(room(['boss', 'skeleton', 'wisp'], { hazard: true }), BESTIARY, { boss: 'strict' }), []);
});

test('FightRules::test_unknown_foe_is_reported', () => {
  assert.deepEqual(rules(F.judgeFight(room(['skeleton', 'nope']), BESTIARY)), ['unknown-foe', 'move', 'roles'].sort());
});

// --- the shipped content -------------------------------------------------------------------
// Placed foes per area are built inside rooms.ts (three.js), so only data that lives in content
// is audited here: the sealed-arena waves and the AREA_SQUADS rooms. Arenas lock their doors by
// definition (SetPiece run.sealed). Known failures are listed, not hidden: this test fails if a
// new one appears AND if a listed one is fixed but left on the list.

const KNOWN = new Set([
  'rookery-last-vigil wave 2: ranged',
  'belfry-carillon-lockdown wave 2: ranged',
  'gauntlet-third-bell wave 3: live',
  'gale-aerie squad: move',
]);

function shippedRows() {
  const rows = [];
  for (const piece of SET_PIECES) {
    piece.waves.forEach((wave, i) => {
      const foes = wave.foes.flatMap((f) => Array(f.count).fill(f.kind));
      rows.push({ label: `${piece.id} wave ${i + 1}`, room: room(foes, { id: piece.id, hazard: Boolean(piece.hazard) }) });
    });
  }
  for (const [id, foes] of Object.entries(AREA_SQUADS)) {
    rows.push({ label: `${id} squad`, room: room([...foes], { id }) });
  }
  return rows;
}

test('FightRules::test_shipped_arenas_and_squads_match_the_known_failure_list', () => {
  const found = new Set();
  for (const row of shippedRows()) {
    for (const issue of F.judgeFight(row.room, BESTIARY)) found.add(`${row.label}: ${issue.rule}`);
  }
  const fresh = [...found].filter((key) => !KNOWN.has(key));
  const stale = [...KNOWN].filter((key) => !found.has(key));
  assert.deepEqual(fresh, [], 'new fight-rule failure in shipped content');
  assert.deepEqual(stale, [], 'listed failure no longer happens: remove it from KNOWN');
});
