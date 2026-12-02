// Approved test (coordinator, modularity slice S8a). Run:
//   node --experimental-strip-types --test tests/pk-mod-projsim.test.mjs
// Projectile flight, expiry, walls and deflection are pure core rules; the three.js manager only draws.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport } from './harness/game.mjs';
import { count, resetCalls } from './harness/spy.mjs';
import { moduleGraph } from './harness/typeprobe.mjs';

const S = await import('../src/core/projectilesim.ts');
const box = (minX, maxX, minZ, maxZ) => ({ minX, maxX, minZ, maxZ });
const opts = (o = {}) => ({ owner: 'enemy', kind: 'firebolt', x: 0, z: 0, dirX: 1, dirZ: 0, speed: 10, damage: 2, ...o });

test('ProjSim::test_make_uses_the_current_defaults', () => {
  const p = S.makeProjectile(7, opts());
  assert.equal(p.id, 7);
  assert.equal(p.y, 0.85);
  assert.equal(p.vx, 10); assert.equal(p.vz, 0);
  assert.equal(p.r, 0.28);
  assert.equal(p.life, 1.8);
  assert.equal(p.pierce, 1);
  assert.equal(p.bounces, 0);
  assert.equal(p.deflected, false);
  assert.ok(p.hitIds instanceof Set && p.hitIds.size === 0);
  assert.ok(!('mesh' in p), 'sim state has no drawable');
  const j = S.makeProjectile(8, opts({ kind: 'javelin', owner: 'player', life: 1, pierce: 3, bounces: 2 }));
  assert.equal(j.r, 0.34); assert.equal(j.life, 1); assert.equal(j.pierce, 3); assert.equal(j.bounces, 2);
});

test('ProjSim::test_step_expires_moves_and_hits_walls', () => {
  const p = S.makeProjectile(1, opts({ life: 0.05 }));
  assert.equal(S.stepProjectile(p, 0.1, []), 'expired', 'life runs out before it moves');
  assert.equal(p.x, 0);
  const q = S.makeProjectile(2, opts());
  assert.equal(S.stepProjectile(q, 0.1, []), 'flying');
  assert.ok(Math.abs(q.x - 1) < 1e-9);
  assert.ok(Math.abs(q.life - 1.7) < 1e-9);
  const w = S.makeProjectile(3, opts());
  assert.equal(S.stepProjectile(w, 0.1, [box(1.1, 3, -1, 1)]), 'wall', 'hit radius is r * 0.65 (0.182): 1 + 0.182 > 1.1');
  const n = S.makeProjectile(4, opts());
  assert.equal(S.stepProjectile(n, 0.1, [box(1.2, 3, -1, 1)]), 'flying', '1 + 0.182 < 1.2');
});

test('ProjSim::test_deflect_matches_the_old_rule', () => {
  const p = S.makeProjectile(1, opts({ speed: 6, damage: 1 }));
  p.hitIds.add(5);
  S.deflectProjectile(p, 0, -1);
  assert.equal(p.owner, 'player');
  assert.equal(p.deflected, true);
  assert.equal(p.vx, 0); assert.equal(p.vz, -13, 'max(13, 6 * 1.65)');
  assert.equal(p.damage, 3, 'max(3, 1 * 2)');
  assert.equal(p.life, 1.6);
  assert.equal(p.hitIds.size, 0);
  const f = S.makeProjectile(2, opts({ speed: 10, damage: 4 }));
  S.deflectProjectile(f, 1, 0);
  assert.ok(Math.abs(f.vx - 16.5) < 1e-9); assert.equal(f.damage, 8);
});

// Behaviour (O2: the real three.js manager runs headless, not a read of its source): spawning
// asks core makeProjectile and the result carries exactly core's numbers; each update steps
// every shot with core stepProjectile and removes it exactly when core says wall or expired
// (the wall test lives in core); deflecting delegates to core deflectProjectile. The core
// module pulls in no three.js, as the compiler resolves it.
test('ProjSim::test_manager_delegates_rules_to_core', async () => {
  const { ProjectileManager } = await harnessImport('../../src/projectiles.ts');
  const { Scene } = await import('three/webgpu');
  resetCalls();
  const scene = new Scene();
  const m = new ProjectileManager(scene);
  const shot = m.spawn(opts());
  assert.equal(count('makeProjectile', 'core/projectilesim'), 1, 'manager calls makeProjectile');
  const { mesh, id, hitIds, ...sim } = shot;
  const { id: _i, hitIds: coreHits, ...core } = S.makeProjectile(99, opts());
  assert.deepEqual(sim, core, 'numbers live in core');
  assert.equal(scene.children.includes(mesh), true, 'the manager only adds the drawable');

  const walls = [box(1.1, 3, -1, 1)];
  const near = m.spawn(opts({ z: 0 }));
  const clear = m.spawn(opts({ z: 5 }));
  const hits = [];
  m.update(0.1, walls, (p) => hits.push(p));
  assert.equal(count('stepProjectile', 'core/projectilesim'), 3, 'manager calls stepProjectile for each shot');
  const twin = S.makeProjectile(1, opts({ z: 0 }));
  assert.equal(S.stepProjectile(twin, 0.1, walls), 'wall');
  assert.deepEqual(hits.map((p) => p.id).sort(), [shot.id, near.id].sort(), 'shots core calls wall hit the wall');
  assert.deepEqual(m.list, [clear], 'and are removed; the clear shot flies on');
  assert.ok(Math.abs(clear.mesh.position.x - clear.x) < 1e-9, 'drawable follows the sim');
  const w2 = m.spawn(opts({ z: 0 }));
  m.update(0.1, [box(1.2, 3, -1, 1)]);
  assert.ok(m.list.includes(w2), 'core says flying (1 + 0.182 < 1.2), so the manager keeps it');
  const short = m.spawn(opts({ life: 0.05 }));
  m.update(0.1, []);
  assert.ok(!m.list.includes(short) && !scene.children.includes(short.mesh), 'expired shots are removed');

  const f = m.spawn(opts({ speed: 10, damage: 4 }));
  m.deflect(f, 1, 0);
  assert.equal(count('deflectProjectile', 'core/projectilesim'), 1, 'manager calls deflectProjectile');
  assert.ok(Math.abs(f.vx - 16.5) < 1e-9); assert.equal(f.damage, 8); assert.equal(f.owner, 'player');
  const g = moduleGraph('src/core/projectilesim.ts');
  assert.deepEqual(g.packages.filter((x) => /three/.test(x)), [], 'core imports no three.js');
});
