// Elite phases (card #88). Run:
//   node --experimental-strip-types --test tests/pk-elite-phases.test.mjs
// Behaviour: Gale Harrier and Chain Seneschal fight in phases driven by one table, FOE_PHASES.
// Crossing the half-health threshold changes the move set, spacing, speed and idle of the live
// foe, announces itself with a roar, and does not change max HP. Deleting a table row makes the
// transition assertions fail (the last test proves that).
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

/** Frames of the headless step until the foe starts a telegraph; returns the sequence of tele kinds. */
function moveSequence(foe, count) {
  const seen = [];
  for (let frame = 0; frame < 60 * 40 && seen.length < count; frame++) {
    const before = foe.state;
    foe.invuln = 0;
    enemyModule.updateEnemy(foe, 1 / 60, 3, 0, [], true, false, 0, 1);
    if (foe.state === 'tele' && before !== 'tele') seen.push(foe.teleKind);
    if (foe.state === 'recover') foe.stateT = Math.max(foe.stateT, foe.recoverDur);
  }
  return seen;
}

function spawn(kind) {
  const foe = enemyModule.createEnemy(kind, 0, 0, rig(), bounds);
  foe.state = 'patrol';
  foe.stateT = 0;
  // Card #89: the sanctum boss is asleep until engaged; the phase-punish loop needs it live.
  if (kind === 'boss') { foe.awake = true; foe.state = 'idle'; }
  return foe;
}

test('ElitePhases::test_harrier_phase_two_changes_the_move_set', () => {
  const foe = spawn('harrier');
  assert.equal(phases.phaseIndex(foe), 0);
  assert.deepEqual(moveSequence(foe, 4), ['dive', 'cast', 'dive', 'cast'], 'phase 1 cycles dive and cast');

  const fresh = spawn('harrier');
  fresh.hp = fresh.maxHp;
  assert.equal(enemyModule.strikeEnemy(fresh, Math.ceil(fresh.maxHp * 0.5), 1, 0, 1, false, 0), 'hit');
  assert.equal(phases.phaseIndex(fresh), 1);
  assert.equal(fresh.didSummon, true);
  assert.equal(fresh.cue, 'roar');
  assert.equal(fresh.maxHp, 14, 'no HP change');
  fresh.state = 'patrol';
  fresh.stateT = 0;
  fresh.pattern = 0;
  assert.deepEqual(moveSequence(fresh, 3), ['slam', 'nova', 'charge'], 'phase 2 cycles slam, nova, charge');
});

test('ElitePhases::test_seneschal_phase_two_adds_a_second_tell_and_a_new_move', () => {
  const foe = spawn('seneschal');
  assert.equal(foe.maxHp, 16, 'seneschal keeps 16 HP');
  assert.equal(phases.phaseOf(foe), null, 'no phase above half health');
  assert.equal(enemyModule.strikeEnemy(foe, 7, 1, 0, 1, false, 0), 'hit');
  assert.equal(phases.phaseOf(foe), null, '9/16 is still phase 1');
  assert.equal(foe.didSummon, false);

  foe.invuln = 0;
  assert.equal(enemyModule.strikeEnemy(foe, 1, 1, 0, 1, false, 0), 'hit');
  assert.equal(foe.hp, 8);
  assert.ok(phases.phaseOf(foe), 'half health enters phase 2');
  assert.equal(foe.didSummon, true);
  assert.equal(foe.cue, 'roar', 'the phase is announced');
  assert.equal(foe.maxHp, 16, 'no HP change');

  foe.state = 'patrol';
  foe.stateT = 0;
  foe.pattern = 0;
  foe.invuln = 0;
  const moves = moveSequence(foe, 3);
  assert.deepEqual(moves, ['thrust', 'nova', 'slam']);
  assert.ok(moves.includes('nova'), 'the new move is not in phase 1 (yank/slam/thrust)');
});

test('ElitePhases::test_every_phase_move_is_punishable', () => {
  for (const [kind, rows] of Object.entries(foes.FOE_PHASES)) {
    const foe = spawn(kind);
    for (const row of rows) {
      foe.hp = Math.max(1, Math.floor(foe.maxHp * row.atHp));
      foe.pattern = 0;
      // Card #89: a boss ignores 'patrol' while its own loop lives in 'idle'.
      foe.state = foe.kind === 'boss' ? 'idle' : 'patrol';
      foe.stateT = 0;
      let recovers = 0;
      for (let frame = 0; frame < 60 * 40 && recovers < row.moves.length; frame++) {
        const before = foe.state;
        enemyModule.updateEnemy(foe, 1 / 60, 3, 0, [], true, false, 0, 1);
        if (foe.state === 'recover' && before !== 'recover') {
          recovers += 1;
          assert.ok(foe.recoverDur >= 0.45, `${kind} recovery ${foe.recoverDur}s is a punish window`);
          foe.stateT = foe.recoverDur;
        }
      }
      assert.equal(recovers, row.moves.length, `${kind} recovers after each move in the phase`);
    }
  }
});

test('ElitePhases::test_removing_the_phase_row_removes_the_transition', () => {
  const saved = foes.FOE_PHASES.seneschal;
  try {
    delete foes.FOE_PHASES.seneschal;
    const foe = spawn('seneschal');
    enemyModule.strikeEnemy(foe, 8, 1, 0, 1, false, 0);
    assert.equal(phases.phaseOf(foe), null, 'with no row there is no phase');
    assert.equal(foe.didSummon, false, 'and no roar');
  } finally {
    foes.FOE_PHASES.seneschal = saved;
  }
});
