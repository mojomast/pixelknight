// Card #154 V1: phase panels. Run: node --experimental-strip-types --test tests/pk-phase-panel.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame, harnessImport } from './harness/game.mjs';

const P = await import('../src/player.ts');
const R = await import('../src/relics.ts');
const M = await import('../src/meta.ts');
const { PHASE_PANELS, panelBox, buildPhasePanels } = await import('../src/rooms/phase-panels.ts');

const slot = (v = 0) => ({ value: v });
const color = () => { const c = { r: 0, g: 0, b: 0, set(r, g, b) { c.r = r; c.g = g; c.b = b; return c; } }; return { value: c }; };
const fakeRig = () => ({ mesh: { visible: false }, walking: slot(), flash: slot(), scaleX: slot(1), scaleY: slot(1), emissive: color() });
const none = { attack: 0, heavy: 0, dodge: 0, spin: 0, javelin: 0 };

/** A knight just left of the box, dodging +x for the whole dodge. Returns final x. */
function dodgeAcross(box, phaseDash) {
  const stats = R.computeBuildStats([], M.defaultMeta());
  const p = P.createPlayer(fakeRig(), stats);
  P.resetPlayerForRun(p, stats, box.minX - 0.8, (box.minZ + box.maxZ) / 2);
  p.state = 'dodge';
  p.stateT = 0;
  p.dodgeX = 1;
  p.dodgeZ = 0;
  for (let i = 0; i < 40 && p.state === 'dodge'; i++) {
    P.updatePlayer(p, 1 / 60, 0, 0, null, none, [box], true, stats, phaseDash);
  }
  return p.x;
}

test('Phase panel::panelBox extents, rot 0 and a quarter turn', () => {
  const a = panelBox({ area: 'x', x: 2, z: 3 });
  assert.ok(Math.abs(a.minX - 0.2) < 1e-9 && Math.abs(a.maxX - 3.8) < 1e-9, 'rot 0 is wide in x');
  assert.ok(Math.abs(a.maxZ - a.minZ - 0.36) < 1e-9);
  assert.equal(a.phase, true);
  const b = panelBox({ area: 'x', x: 2, z: 3, rot: Math.PI / 2 });
  assert.ok(Math.abs(b.maxX - b.minX - 0.36) < 1e-9 && Math.abs(b.maxZ - b.minZ - 3.6) < 1e-9, 'quarter turn is wide in z');
  assert.equal(b.phase, true);
});

test('Phase panel::the dodge crosses with phase, is blocked without it', () => {
  const box = panelBox({ area: 'x', x: 0, z: 0, rot: Math.PI / 2 });
  const withVerb = dodgeAcross(box, true);
  const without = dodgeAcross(box, false);
  assert.ok(withVerb > box.maxX, 'with phase the knight ends past the panel: ' + withVerb);
  assert.ok(without < box.minX, 'without phase the knight is stopped on the near side: ' + without);
});

test('Phase panel::red case: without the phase tag even a phase dodge is stopped', () => {
  const plain = panelBox({ area: 'x', x: 0, z: 0, rot: Math.PI / 2 });
  delete plain.phase;
  const x = dodgeAcross(plain, true);
  assert.ok(x < plain.minX, 'an untagged wall stops a phase dodge: ' + x);
});

test('Phase panel::three areas carry a panel and others do not', async () => {
  assert.deepEqual(PHASE_PANELS.map((p) => p.area).sort(), ['cloister', 'courtyard', 'sanctuary']);
  const { Group } = await import('three/webgpu');
  const g = new Group();
  const solids = [];
  assert.equal(buildPhasePanels(g, solids, 'forge'), 0);
  assert.equal(solids.length, 0);
  assert.equal(buildPhasePanels(g, solids, 'courtyard'), 1);
  assert.equal(solids.length, 3, 'the panel plus its two stone anchor walls');
  assert.equal(solids.filter((b) => b.phase === true).length, 1, 'exactly one phase box');
  assert.equal(solids.filter((b) => !('phase' in b)).length, 2, 'the two anchors are plain walls');
});

test('Phase panel::build draws nothing from the shared Math.random stream', async () => {
  const { Group } = await import('three/webgpu');
  const real = Math.random;
  const group = new Group(); // built before the stub: three.js draws from Math.random in constructors
  let calls = 0;
  let seq = 0;
  Math.random = () => { calls++; return ++seq / 1000; };
  try {
    const before = seq;
    assert.equal(buildPhasePanels(group, [], 'courtyard'), 1);
    assert.equal(calls, 0);
    assert.equal(seq, before);
    assert.equal(Math.random(), (before + 1) / 1000);
  } finally {
    Math.random = real;
  }
});

// Walk-around proof (card #154 Outcome): the panel sits in a wall line, so on foot the detour is long.
// Sanity numbers when written (straight line 3.2 m): courtyard 15.2 m, cloister 13.2 m, sanctuary 16.2 m.
// The tests assert the rule (>= 3x), not those distances, so a small placement tweak needs no test edit.
const { TUNE } = await harnessImport('../../src/content/tune.ts');
const STEP = 0.1;
const STRAIGHT = 3.2;
let booted;
function boot() {
  booted ??= (async () => {
    const h = await bootGame();
    h.game.startRun('PHASE-PANEL-WALK');
    h.step(10);
    await h.clearScreens();
    return h;
  })();
  return booted;
}

async function roomOf(h, area) {
  h.e2e.teleport(area, 0, 0);
  h.step(3);
  await h.clearScreens();
  h.step(3);
  return h.e2e.state().roomGeometry;
}

/** FIFO BFS on a STEP grid over the solid hull, every solid inflated by the player radius. */
function flood(solids, from) {
  const r = TUNE.playerRadius;
  const minX = Math.min(...solids.map((b) => b.minX)), maxX = Math.max(...solids.map((b) => b.maxX));
  const minZ = Math.min(...solids.map((b) => b.minZ)), maxZ = Math.max(...solids.map((b) => b.maxZ));
  const W = Math.ceil((maxX - minX) / STEP) + 1, H = Math.ceil((maxZ - minZ) / STEP) + 1;
  const blocked = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = minX + i * STEP, z = minZ + j * STEP;
    for (const b of solids) if (x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r) { blocked[j * W + i] = 1; break; }
  }
  const cell = (x, z) => [Math.round((x - minX) / STEP), Math.round((z - minZ) / STEP)];
  const nearestFree = (x, z) => {
    const [ci, cj] = cell(x, z);
    for (let d = 0; d < 40; d++) for (let j = cj - d; j <= cj + d; j++) for (let i = ci - d; i <= ci + d; i++) {
      if (i >= 0 && j >= 0 && i < W && j < H && !blocked[j * W + i]) return [i, j];
    }
    return null;
  };
  const start = nearestFree(from.x, from.z);
  assert.ok(start, 'a free start cell exists');
  const dist = new Int32Array(W * H).fill(-1);
  const q = [start[1] * W + start[0]];
  dist[q[0]] = 0;
  for (let k = 0; k < q.length; k++) {
    const c = q[k], i = c % W, j = (c - i) / W;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const n = nj * W + ni;
      if (blocked[n] || dist[n] >= 0) continue;
      dist[n] = dist[c] + 1;
      q.push(n);
    }
  }
  /** Metres on foot to the free cell nearest (x, z); Infinity when that cell was never reached. */
  return (x, z) => {
    const c = nearestFree(x, z);
    const d = c ? dist[c[1] * W + c[0]] : -1;
    return d < 0 ? Infinity : d * STEP;
  };
}

test('Phase panel::each panel forces a walk-around at least 3x the straight line', async () => {
  const h = await boot();
  for (const p of PHASE_PANELS) {
    const { solids } = await roomOf(h, p.area);
    const turned = Math.round((p.rot ?? 0) / (Math.PI / 2)) % 2 !== 0;
    const half = STRAIGHT / 2;
    const a = turned ? { x: p.x - half, z: p.z } : { x: p.x, z: p.z - half };
    const b = turned ? { x: p.x + half, z: p.z } : { x: p.x, z: p.z + half };
    const walk = flood(solids, a)(b.x, b.z);
    assert.ok(Number.isFinite(walk), p.area + ': the far side is reachable on foot');
    assert.ok(walk >= 3 * STRAIGHT, `${p.area}: walk-around ${walk} m must be >= ${3 * STRAIGHT} m`);
  }
});

test('Phase panel::every exit pad in a panelled room is reachable on foot', async () => {
  const h = await boot();
  for (const p of PHASE_PANELS) {
    const { solids, exits } = await roomOf(h, p.area);
    assert.ok(exits.length > 0, p.area + ' has exits');
    const from = flood(solids, { x: 0, z: 0 });
    for (const e of exits) assert.ok(Number.isFinite(from(e.x, e.z)), `${p.area}: exit (${e.x}, ${e.z}) is reachable on foot`);
  }
});
