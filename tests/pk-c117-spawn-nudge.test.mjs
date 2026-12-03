import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAND_SPAWN_NUDGE, ROOM_SPAWNS, spawnNudge, spawnPlan } from '../src/roomplan.ts';
import { roomExtent } from '../src/roomsize.ts';

const BASE_HALF_W = 11.4;
const BASE_HALF_D = 9.8;
const ZERO = { dx: 0, dz: 0 };

/** Final position rooms.ts builds: unscaled entry * grand spawn scale + nudge. */
function finalPosition(kind, entryIndex, areaId) {
  const entry = spawnPlan(kind, 0)[entryIndex];
  const extent = roomExtent('grand', kind);
  const nudge = spawnNudge(areaId, entryIndex);
  return {
    x: entry.x * (extent.halfW / BASE_HALF_W) + nudge.dx,
    z: entry.z * (extent.halfD / BASE_HALF_D) + nudge.dz,
  };
}

function insideBox(x, z, box) {
  return x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ;
}

function clearance(x, z, box) {
  const dx = Math.max(box.minX - x, 0, x - box.maxX);
  const dz = Math.max(box.minZ - z, 0, z - box.maxZ);
  return Math.hypot(dx, dz);
}

test('SpawnNudge::test_only_two_grand_rooms_nudged', () => {
  assert.deepEqual(Object.keys(GRAND_SPAWN_NUDGE).sort(), ['cinder-foundry', 'sunken-undercroft']);
  assert.deepEqual(Object.keys(GRAND_SPAWN_NUDGE['cinder-foundry']), ['0']);
  assert.deepEqual(Object.keys(GRAND_SPAWN_NUDGE['sunken-undercroft']), ['1']);
  assert.notDeepEqual(spawnNudge('cinder-foundry', 0), ZERO);
  assert.notDeepEqual(spawnNudge('sunken-undercroft', 1), ZERO);
});

test('SpawnNudge::test_shared_layout_unchanged', () => {
  assert.deepEqual(ROOM_SPAWNS.forge[0], { kind: 'beetle', x: -1.8, z: -2.5 });
  assert.deepEqual(ROOM_SPAWNS.crypt[1], { kind: 'skeleton', x: 5.6, z: -0.6 });
  assert.deepEqual(spawnNudge('forge', 0), ZERO);
  assert.deepEqual(spawnNudge(undefined, 0), ZERO);
});

test('SpawnNudge::test_nudged_positions_outside_solids', () => {
  const pillar = { minX: -3.8, maxX: -2.6, minZ: -5.0, maxZ: -3.8 };
  const crystal = { minX: 8.9, maxX: 9.9, minZ: -1.7, maxZ: -0.7 };

  const rawForge = finalPosition('forge', 0, undefined);
  assert.ok(insideBox(rawForge.x, rawForge.z, pillar), 'precondition: the scaled beetle starts in the pillar');
  const beetle = finalPosition('forge', 0, 'cinder-foundry');
  assert.equal(insideBox(beetle.x, beetle.z, pillar), false, 'nudged beetle is outside the pillar');
  assert.ok(clearance(beetle.x, beetle.z, pillar) >= 0.6, 'nudged beetle clears the pillar edge');

  const rawCrypt = finalPosition('crypt', 1, undefined);
  assert.ok(insideBox(rawCrypt.x, rawCrypt.z, crystal), 'precondition: the scaled skeleton starts in the crystal');
  const skeleton = finalPosition('crypt', 1, 'sunken-undercroft');
  assert.equal(insideBox(skeleton.x, skeleton.z, crystal), false, 'nudged skeleton is outside the crystal');
  assert.ok(clearance(skeleton.x, skeleton.z, crystal) >= 0.6, 'nudged skeleton clears the crystal edge');
});
