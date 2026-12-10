import test from 'node:test';
import assert from 'node:assert/strict';
import { makeProjectile, projectileSpeed, isProjectileAlive } from '../src/core/projectilesim.ts';

test('SWE21-T3C: projectileSpeed and isProjectileAlive compute expected values', () => {
  const p = makeProjectile(1, {
    owner: 'player',
    kind: 'javelin',
    x: 0,
    z: 0,
    dirX: 0.6,
    dirZ: 0.8,
    speed: 10,
    damage: 5,
    life: 1.5,
  });
  assert.ok(Math.abs(projectileSpeed(p) - 10) < 1e-9);
  assert.equal(isProjectileAlive(p), true);
  assert.equal(isProjectileAlive({ life: 0 }), false);
  assert.equal(isProjectileAlive({ life: -0.1 }), false);
  assert.equal(projectileSpeed({ vx: 3, vz: 4 }), 5);
});
