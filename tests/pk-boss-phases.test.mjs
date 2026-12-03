// Sovereign Beetle phases (card #89). Run:
//   node --experimental-strip-types --test tests/pk-boss-phases.test.mjs
// Behaviour: the sanctum boss fights from FOE_PHASES.boss. Phase 1 is the legacy rhythm; crossing
// half health switches to a new move list, announces an add wave (cue 'addwave', once) and leaves
// `didSummon` alone because that flag is the Ash Warden's. The warden never reads the boss rows.
// Deleting the boss row makes the transition assertions fail (the last test proves that).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport } from './harness/game.mjs';

const enemyModule = await harnessImport('../../src/enemy.ts');
const phases = await harnessImport('../../src/core/foephases.ts');
const foes = await harnessImport('../../src/content/foes.ts');
const { Group } = await import('three/webgpu');

const bounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };
const rig = () => ({
  mesh: new Group(),
  tint: { value: { set() {} } },
  emissive: { value: { set() {} } },
  walking: { value: 0 },
  alert: { value: 0 },
  flash: { value: 0 },
});

function moveSequence(foe, count) {
  const seen = [];
  for (let frame = 0; frame < 60 * 60 && seen.length < count; frame++) {
    const before = foe.state;
    foe.invuln = 0;
    enemyModule.updateEnemy(foe, 1 / 60, 3, 0, [], true, false, 0, 1);
    if (foe.state === 'tele' && before !== 'tele') seen.push(foe.teleKind);
    if (foe.state === 'recover') foe.stateT = Math.max(foe.stateT, foe.recoverDur);
  }
  return seen;
}

function spawn(variant = 'sovereign') {
  const foe = enemyModule.createEnemy('boss', 0, 0, rig(), bounds, false, 1, variant);
  foe.awake = true;
  foe.state = 'idle';
  foe.stateT = 0;
  return foe;
}

test('BossPhases::test_phase_one_is_whole_health_and_phase_two_differs', () => {
  const foe = spawn();
  assert.equal(phases.phaseIndex(foe), 0, 'full health is phase 0');
  foe.hp = Math.floor(foe.maxHp * 0.5);
  assert.equal(phases.phaseIndex(foe), 1, 'half health is phase 1');
  const rows = foes.FOE_PHASES.boss;
  assert.notDeepEqual(rows[0].moves, rows[1].moves, 'the phase-2 move list differs');
  assert.ok(rows[1].moves.includes('nova') && !rows[0].moves.includes('nova'), 'phase 2 adds the nova tell');
  assert.ok(rows[1].idle < rows[0].idle, 'phase 2 is faster');
});

test('BossPhases::test_phase_one_keeps_the_legacy_rhythm_and_phase_two_cycles_new_moves', () => {
  const foe = spawn();
  assert.deepEqual(moveSequence(foe, 4), ['charge', 'charge', 'slam', 'charge']);
  const fresh = spawn();
  fresh.hp = Math.floor(fresh.maxHp * 0.5);
  assert.deepEqual(moveSequence(fresh, 4), ['slam', 'nova', 'charge', 'charge']);
});

test('BossPhases::test_crossing_half_health_sets_didPhase_once_and_leaves_didSummon', () => {
  const foe = spawn();
  const max = foe.maxHp;
  assert.equal(foe.didPhase, -1);
  foe.hp = Math.ceil(max * 0.51);
  const damage = foe.hp - Math.floor(max * 0.49);
  assert.equal(enemyModule.strikeEnemy(foe, Math.max(damage, 1), 1, 0, 1, false, 0), 'hit');
  assert.equal(phases.phaseIndex(foe), 1);
  assert.equal(foe.didPhase, 1);
  assert.equal(foe.didSummon, false, 'didSummon belongs to the Ash Warden (#88 regression guard)');
  assert.equal(foe.cue, 'addwave');
  assert.equal(foe.maxHp, max, 'no HP change');

  foe.cue = null;
  foe.invuln = 0;
  enemyModule.strikeEnemy(foe, 1, 1, 0, 1, false, 0);
  assert.notEqual(foe.cue, 'addwave', 'the wave fires once');
});

test('BossPhases::test_warden_is_never_phased', () => {
  const warden = spawn('warden');
  warden.hp = Math.floor(warden.maxHp * 0.4);
  assert.equal(enemyModule.livePhase(warden), null, 'guard: the warden ignores FOE_PHASES.boss');
  const fresh = spawn('warden');
  enemyModule.strikeEnemy(fresh, Math.ceil(fresh.maxHp * 0.5), 1, 0, 1, false, 0);
  assert.equal(fresh.didPhase, -1);
  assert.notEqual(fresh.cue, 'addwave');
  fresh.hp = Math.floor(fresh.maxHp * 0.4);
  fresh.state = 'idle';
  fresh.stateT = 1;
  enemyModule.updateEnemy(fresh, 1 / 60, 3, 0, [], true, false, 0, 1);
  assert.equal(fresh.didSummon, true, 'the warden still summons its moth through didSummon');
  assert.equal(fresh.cue, 'summon');
});

test('BossPhases::test_removing_the_boss_row_removes_the_transition', () => {
  const saved = foes.FOE_PHASES.boss;
  try {
    delete foes.FOE_PHASES.boss;
    const foe = spawn();
    enemyModule.strikeEnemy(foe, Math.ceil(foe.maxHp * 0.5), 1, 0, 1, false, 0);
    assert.equal(phases.phaseOf(foe), null, 'with no row there is no phase');
    assert.equal(foe.didPhase, -1);
    assert.notEqual(foe.cue, 'addwave', 'and no add wave');
  } finally {
    foes.FOE_PHASES.boss = saved;
  }
});
