// Approved test (coordinator). Rooms scale with area size and are dressed with the prop kit. Run:
//   node --experimental-strip-types --test tests/pk-dress.test.mjs
// Behaviour: building a real room calls roomExtent/scatter/kitFor/buildPropLayer, adds a named
// landmark, and leaving the room disposes the prop layer's instanced meshes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const { roomExtent } = await import('../src/roomsize.ts');

test('Dress::test_room_extent_by_size', () => {
  const n = roomExtent('normal', 'courtyard'), l = roomExtent('large', 'courtyard'), g = roomExtent('grand', 'courtyard');
  assert.ok(n.halfW >= 11 && n.halfD >= 9.5, 'normal rooms keep at least today\'s size');
  assert.ok(l.halfW * l.halfD >= n.halfW * n.halfD * 1.6, 'large rooms are at least 1.6x the floor area');
  assert.ok(g.halfW * g.halfD >= n.halfW * n.halfD * 2.5, 'grand rooms are at least 2.5x the floor area');
  assert.ok(g.halfW <= 30 && g.halfD <= 26, 'still fits the camera and fog');
  assert.ok(roomExtent('normal', 'boss').halfW >= 12, 'boss arenas stay roomy');
});

test('Dress::test_rooms_use_kit_and_landmark', async () => {
  const { Group, InstancedMesh } = await import('three/webgpu');
  const landmarkNames = [];
  const realAdd = Group.prototype.add;
  const realDispose = InstancedMesh.prototype.dispose;
  let disposedMeshes = 0;
  Group.prototype.add = function (...objects) {
    for (const object of objects) {
      if (typeof object?.name === 'string' && object.name.startsWith('landmark:')) landmarkNames.push(object.name);
    }
    return realAdd.apply(this, objects);
  };
  InstancedMesh.prototype.dispose = function (...args) {
    disposedMeshes += 1;
    return realDispose.apply(this, args);
  };
  try {
    const h = await bootGame();
    h.game.startRun('DRESS');
    h.step(10);
    await h.clearScreens();

    const builtPropLayer = h.called('buildPropLayer').length;
    const scattered = h.called('scatter').length;
    const kitted = h.called('kitFor').length;
    const extented = h.called('roomExtent').length;
    const landmarks = landmarkNames.length;

    assert.equal(h.e2e.teleport('cloister', 0, 0), true, 'teleport into a room');
    h.step(2);

    assert.ok(h.called('buildPropLayer').length > builtPropLayer, 'buildPropLayer runs while dressing the room');
    assert.ok(h.called('scatter').length > scattered, 'scatter runs while dressing the room');
    assert.ok(h.called('kitFor').length > kitted, 'kitFor picks the prop kit');
    assert.ok(h.called('roomExtent').length > extented, 'roomExtent sizes the room');
    assert.ok(h.called('kitFor').some((call) => call.args[0] === 'crypt'), 'the crypt kit is requested');
    assert.ok(h.called('roomExtent').some((call) => call.args[1] === 'crypt'), 'room extent follows the area kind');
    const placements = h.called('buildPropLayer').at(-1)?.args[0];
    assert.ok(Array.isArray(placements) && placements.length > 0, 'the prop layer receives placements');
    assert.ok(placements.every((place) => typeof place.kind === 'string'), 'every placement names a prop kind');
    assert.ok(landmarkNames.length > landmarks, 'the room builds a named landmark');

    const disposedBefore = disposedMeshes;
    assert.equal(h.e2e.teleport('courtyard', 0, 0), true, 'leave the room');
    h.step(2);
    assert.ok(h.called('disposeRoom').length > 0, 'leaving calls disposeRoom');
    assert.ok(disposedMeshes > disposedBefore, 'the old prop layer disposes its instanced meshes');
  } finally {
    Group.prototype.add = realAdd;
    InstancedMesh.prototype.dispose = realDispose;
  }
});
