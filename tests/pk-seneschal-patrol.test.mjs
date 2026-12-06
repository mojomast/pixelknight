// Card #126: a phase-1 Chain Seneschal keeps its own loop (yank/slam/thrust), not the beetle charge.
//   node --experimental-strip-types --test tests/pk-seneschal-patrol.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport } from './harness/game.mjs';

const enemyModule = await harnessImport('../../src/enemy.ts');
const { fakeFoeView } = await import('./harness/foeview.mjs');

const bounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };

function step(foe) {
  foe.invuln = 0;
  enemyModule.updateEnemy(foe, 1 / 60, 3, 0, [], true, false, 0, 1);
}

test('SeneschalPatrol::test_full_hp_seneschal_keeps_its_phase_one_loop', () => {
  const foe = enemyModule.createEnemy('seneschal', 0, 0, fakeFoeView(), bounds);
  assert.equal(foe.hp, foe.maxHp);
  assert.equal(foe.maxHp, 16);
  foe.pattern = 0;

  const moves = [];
  let recoverExits = 0;
  for (let frame = 0; frame < 60 * 60 && moves.length < 4; frame++) {
    const before = foe.state;
    step(foe);
    if (foe.state === 'tele' && before !== 'tele') moves.push(foe.teleKind);
    if (foe.state === 'recover') foe.stateT = Math.max(foe.stateT, foe.recoverDur);
    if (before === 'recover' && foe.state !== 'recover') {
      recoverExits += 1;
      assert.equal(foe.state, 'idle', 'returns to its own loop, not patrol');
    }
  }
  assert.ok(recoverExits >= 1, 'completed at least one full move cycle');
  assert.deepEqual(moves.slice(0, 4), ['yank', 'slam', 'thrust', 'yank']);
  assert.ok(!moves.includes('charge'), 'never degrades into the beetle charge');
});

test('SeneschalPatrol::test_hurt_exit_also_returns_to_idle', () => {
  const foe = enemyModule.createEnemy('seneschal', 0, 0, fakeFoeView(), bounds);
  foe.state = 'hurt';
  foe.stateT = 0;
  for (let i = 0; i < 60 && foe.state === 'hurt'; i++) step(foe);
  assert.equal(foe.state, 'idle');
});

test('SeneschalPatrol::test_idle_seneschal_closes_to_hold_distance_and_keeps_cycling', () => {
  // Stationary player at (3, 0) (see step()); the seneschal starts 7 units away.
  const foe = enemyModule.createEnemy('seneschal', 10, 0, fakeFoeView(), bounds);
  const moves = [];
  let minDist = Infinity;
  let prev = null; // distance on the previous frame, when that frame was also idle
  let closedInside = 0;
  let approached = 0; // distance closed by idle-state walking alone
  for (let frame = 0; frame < 60 * 8; frame++) {
    const before = foe.state;
    step(foe);
    if (foe.state === 'tele' && before !== 'tele') moves.push(foe.teleKind);
    if (foe.state === 'recover') foe.stateT = Math.max(foe.stateT, foe.recoverDur);
    const d = Math.hypot(foe.x - 3, foe.z);
    // Idle-to-idle frames only: its own lunges (thrust/slam) move it too, which is not the approach.
    if (foe.state === 'idle' && before === 'idle' && prev !== null) {
      minDist = Math.min(minDist, d);
      if (d < prev - 1e-9) approached += prev - d;
      if (d < prev - 1e-9 && prev <= 3.4) closedInside += 1;
    }
    prev = foe.state === 'idle' ? d : null;
  }
  assert.ok(approached > 2, 'walks toward the player while idle, closed ' + approached.toFixed(2));
  assert.ok(minDist < 5, 'closed in, min ' + minDist.toFixed(2));
  assert.equal(closedInside, 0, 'does not keep closing once inside the hold distance');
  assert.ok(moves.includes('yank') && moves.includes('slam') && moves.includes('thrust'), 'still cycles its moves');
  assert.ok(!moves.includes('charge'), 'never charges');
});
