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
