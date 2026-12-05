// Card #154 V1: phase panels. Run: node --experimental-strip-types --test tests/pk-phase-panel.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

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
  assert.equal(solids.length, 1);
  assert.equal(solids[0].phase, true);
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
