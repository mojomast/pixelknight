// Approved test (coordinator, modularity slice S8b). Run:
//   node --experimental-strip-types --test tests/pk-mod-player.test.mjs
// Player rules depend on an engine-neutral ActorView, not the three.js SpriteRig, so they run headless.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typecheck, moduleGraph } from './harness/typeprobe.mjs';

const B = await import('../scripts/check-boundaries.mjs');
const slot = (v = 0) => ({ value: v });
const color = () => { const c = { r: 0, g: 0, b: 0, set(r, g, b) { c.r = r; c.g = g; c.b = b; return c; } }; return { value: c }; };
const fakeRig = () => ({ mesh: { visible: false }, walking: slot(), flash: slot(), scaleX: slot(1), scaleY: slot(1), emissive: color() });

// Behaviour (O2: checked by the TypeScript compiler, not by matching source text): ActorView
// is exported by the view port and declares mesh, walking, flash, scaleX, scaleY and emissive
// (a probe naming each key compiles, and one naming a missing key does not); the port pulls in
// no other module.
test('PlayerView::test_port_declares_the_actor_view', () => {
  const FIELDS = ['mesh', 'walking', 'flash', 'scaleX', 'scaleY', 'emissive'];
  const probe = (keys) => "import type { ActorView } from '../../src/ports/view.ts';\nexport const keys: Array<keyof ActorView> = " + JSON.stringify(keys) + ';\n';
  assert.deepEqual(typecheck({ roots: [], extra: { 'tests/harness/probe-view.ts': probe(FIELDS) } }), [], 'ActorView has ' + FIELDS.join(', '));
  assert.ok(typecheck({ roots: [], extra: { 'tests/harness/probe-view.ts': probe(['notAField']) } }).length > 0, 'the probe rejects a missing field');
  assert.deepEqual(moduleGraph('src/ports/view.ts'), { files: ['ports/view.ts'], packages: [] }, 'the port imports nothing');
});

// Behaviour: everything player.ts pulls in (as the compiler resolves it, transitively) is in
// the engine-neutral core, content or ports layers: no SpriteRig (billboard.ts) and no three.js.
test('PlayerView::test_player_module_is_engine_neutral', () => {
  const g = moduleGraph('src/player.ts');
  assert.ok(!g.files.includes('billboard.ts'), 'no SpriteRig import');
  assert.deepEqual(g.packages, [], 'no packages such as three.js');
  for (const f of g.files) assert.ok(['core', 'content', 'ports'].includes(B.layerOf(f)), 'player.ts imports only core-layer modules: ' + f);
});

test('PlayerView::test_player_simulates_headless', async () => {
  const P = await import('../src/player.ts');
  const R = await import('../src/relics.ts');
  const M = await import('../src/meta.ts');
  const stats = R.computeBuildStats([], M.defaultMeta());
  const rig = fakeRig();
  const p = P.createPlayer(rig, stats);
  P.resetPlayerForRun(p, stats, 0, 0);
  assert.equal(rig.mesh.visible, true);
  const x0 = p.x;
  const buffers = { attack: 0, heavy: 0, dodge: 0, spin: 0, javelin: 0 };
  for (let i = 0; i < 10; i++) P.updatePlayer(p, 1 / 60, 1, 0, null, buffers, [], true, stats);
  assert.ok(p.x > x0, 'moves right under input');
  assert.equal(rig.walking.value, 1, 'view shows walking');
});
