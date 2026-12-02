// Approved test (coordinator). Seeded prop scatter for Pixel Knight Neon. Run:
//   node --experimental-strip-types --test tests/pk-scatter.test.mjs
// Behaviour: scattering still keeps its bounds/keep-out/spacing promises, and every prop kind in
// every kit is really built into a three.js InstancedMesh by the prop layer (no source-text match).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport } from './harness/game.mjs';

const { scatter, KITS, kitFor } = await import('../src/scatter.ts');
const bounds = { minX: -14, maxX: 14, minZ: -12, maxZ: 12 };
const keepOut = [{ minX: -2, maxX: 2, minZ: -13, maxZ: 13 }, { minX: -15, maxX: 15, minZ: -1.5, maxZ: 1.5 }];
const kinds = [{ kind: 'pillar', count: 8, radius: 0.9 }, { kind: 'rubble', count: 20, radius: 0.4 }, { kind: 'banner', count: 4, radius: 0.5 }];

function circleHitsRect(p, r, b) {
  const cx = Math.max(b.minX, Math.min(p.x, b.maxX));
  const cz = Math.max(b.minZ, Math.min(p.z, b.maxZ));
  return (p.x - cx) ** 2 + (p.z - cz) ** 2 < r * r;
}

test('Scatter::test_deterministic', () => {
  const a = scatter({ bounds, keepOut, kinds, seed: 42 });
  const b = scatter({ bounds, keepOut, kinds, seed: 42 });
  assert.deepEqual(a, b);
  const c = scatter({ bounds, keepOut, kinds, seed: 43 });
  assert.notDeepEqual(a, c);
});

test('Scatter::test_respects_bounds_keepout_and_spacing', () => {
  const out = scatter({ bounds, keepOut, kinds, seed: 7 });
  const rad = Object.fromEntries(kinds.map((k) => [k.kind, k.radius]));
  for (const p of out) {
    const r = rad[p.kind];
    assert.ok(r, `unknown kind ${p.kind}`);
    assert.ok(p.x - r >= bounds.minX - 1e-9 && p.x + r <= bounds.maxX + 1e-9 && p.z - r >= bounds.minZ - 1e-9 && p.z + r <= bounds.maxZ + 1e-9, 'inside bounds');
    for (const k of keepOut) assert.ok(!circleHitsRect(p, r, k), 'clear of keep-out');
    assert.ok(Number.isFinite(p.rot) && p.scale >= 0.5 && p.scale <= 1.6);
  }
  for (let i = 0; i < out.length; i += 1) {
    for (let j = i + 1; j < out.length; j += 1) {
      const d = Math.hypot(out[i].x - out[j].x, out[i].z - out[j].z);
      assert.ok(d >= rad[out[i].kind] + rad[out[j].kind] - 1e-9, 'props do not overlap');
    }
  }
});

test('Scatter::test_fills_most_of_request_when_roomy', () => {
  const out = scatter({ bounds, keepOut, kinds, seed: 11 });
  for (const k of kinds) {
    const n = out.filter((p) => p.kind === k.kind).length;
    assert.ok(n <= k.count, 'never over the request');
    assert.ok(n >= Math.ceil(k.count * 0.7), `${k.kind}: placed ${n}/${k.count}`);
  }
});

test('Scatter::test_gives_up_when_full', () => {
  const tiny = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
  const out = scatter({ bounds: tiny, keepOut: [], kinds: [{ kind: 'pillar', count: 50, radius: 0.9 }], seed: 3 });
  assert.ok(out.length <= 1, 'cannot fit many');
});

test('Scatter::test_kits_cover_room_kinds', async () => {
  for (const kind of ['courtyard', 'crypt', 'forge', 'puzzle', 'sanctuary', 'elite', 'boss', 'well']) {
    const kit = kitFor(kind);
    assert.ok(kit.length >= 3, `${kind} kit has at least 3 prop kinds`);
    for (const k of kit) assert.ok(k.count >= 1 && k.radius > 0 && typeof k.kind === 'string');
  }
  assert.ok(Object.keys(KITS).length >= 8);

  const { buildPropLayer } = await harnessImport('../../src/propkit.ts');
  const { InstancedMesh } = await import('three/webgpu');
  const allKinds = new Set(Object.values(KITS).flat().map((k) => k.kind));
  for (const kind of allKinds) {
    const layer = buildPropLayer([{ kind, x: 0, z: 0, rot: 0.4, scale: 1 }], { quality: 'high' });
    const meshes = layer.group.children.filter((child) => child instanceof InstancedMesh);
    assert.equal(meshes.length, 1, `propkit builds one InstancedMesh for ${kind}`);
    assert.equal(meshes[0].name, `prop:${kind}`, `propkit mesh is named for ${kind}`);
    assert.ok(meshes[0].count >= 1, `propkit places at least one instance of ${kind}`);
    layer.dispose();
  }
});
