// Approved test (coordinator, card #50 P1). Run:
//   node --experimental-strip-types --test tests/pk-p50-room-dispose.test.mjs
// Leaving a room must free what that room built: every geometry, material and texture that was in the
// scene for a room and is gone from the scene afterwards must have been disposed, unless it is still in
// use. We walk the real game between two rooms many times and count resources that left the scene
// without being disposed ("orphans"). Cached assets shared by both rooms plateau after the first lap,
// so the orphan count after 10 laps must equal the count after 1 lap. Nothing still on screen may be
// disposed (shared/cached assets stay alive while in use).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const KINDS = ['geometry', 'material', 'texture'];

function findScene(obj) {
  let o = obj;
  while (o?.parent) o = o.parent;
  return o?.isScene ? o : null;
}

function texturesOf(m) {
  const out = [];
  for (const [k, v] of Object.entries(m)) {
    if (v?.isTexture) out.push(v);
    else if (k.endsWith('Node') && v?.value?.isTexture) out.push(v.value);
  }
  return out;
}

/** Every geometry/material/texture reachable from the scene right now, by kind. */
function inScene(scene) {
  const now = { geometry: new Set(), material: new Set(), texture: new Set() };
  scene.traverse((o) => {
    if (o.geometry) now.geometry.add(o.geometry);
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      now.material.add(m);
      for (const t of texturesOf(m)) now.texture.add(t);
    }
  });
  return now;
}

async function lapper() {
  const h = await bootGame({ mathSeed: 50 });
  h.game.startRun('P50');
  h.step(10);
  await h.clearScreens();
  const seen = { geometry: new Set(), material: new Set(), texture: new Set() };
  const disposed = new Set();
  let scene = null;
  const visit = async (area) => {
    assert.ok(h.e2e.teleport(area, 0, 3), 'teleport to ' + area);
    h.step(3);
    await h.clearScreens();
    assert.equal(h.e2e.state().area, area);
    if (!scene) {
      const player = h.called('updatePlayer').at(-1)?.args[0];
      scene = findScene(player?.rig?.mesh);
      assert.ok(scene, 'found the game scene from the player rig');
    }
  };
  const sample = () => {
    const now = inScene(scene);
    for (const k of KINDS) for (const r of now[k]) {
      if (!seen[k].has(r)) { seen[k].add(r); r.addEventListener?.('dispose', () => disposed.add(r)); }
    }
    return now;
  };
  const orphans = (now) => Object.fromEntries(KINDS.map((k) => [k, [...seen[k]].filter((r) => !now[k].has(r) && !disposed.has(r)).length]));
  const disposedInUse = (now) => KINDS.reduce((n, k) => n + [...now[k]].filter((r) => disposed.has(r)).length, 0);
  return { h, visit, sample, orphans, disposedInUse };
}

test('Dispose::leaving a room frees what it built; orphans after 10 laps equal orphans after 1', async () => {
  const L = await lapper();
  const lap = async () => {
    await L.visit('cloister'); L.sample();
    await L.visit('courtyard'); return L.sample();
  };
  await L.visit('courtyard'); L.sample();
  let now = await lap();
  const after1 = L.orphans(now);
  let inUse = L.disposedInUse(now);
  for (let i = 1; i < 10; i++) { now = await lap(); inUse += L.disposedInUse(now); }
  const after10 = L.orphans(now);
  assert.deepEqual(after10, after1, `orphaned (left the scene, never disposed) resources must not grow: after 1 lap ${JSON.stringify(after1)}, after 10 ${JSON.stringify(after10)}`);
  assert.equal(inUse, 0, 'nothing still in the scene was disposed');
});

test('Dispose::a room left and rebuilt leaves no undisposed copies of its own geometries and materials', async () => {
  const L = await lapper();
  await L.visit('courtyard'); L.sample();
  await L.visit('cloister'); L.sample();
  await L.visit('courtyard'); L.sample();
  const before = L.orphans(L.sample());
  for (let i = 0; i < 4; i++) { await L.visit('cloister'); L.sample(); await L.visit('courtyard'); L.sample(); }
  const after = L.orphans(L.sample());
  assert.ok(after.geometry <= before.geometry && after.material <= before.material, `geometry/material orphans grew: ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
});
