// Game-polish pass: tile texture sampling, foe navigation, the sighted soft target, and
// off-screen threat markers. Run:
//   node --experimental-strip-types --test tests/pk-game-polish.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera } from 'three';
import { bootGame } from './harness/game.mjs';

const { samplingFor, TILE_ANISOTROPY, TILE_VARIATION, tileBrightness } = await import('../src/core/texsampling.ts');
const Nav = await import('../src/core/navfield.ts');
const { createFoeNav, HUNT_MEMORY_S } = await import('../src/core/foenav.ts');
const { softTarget, SOFT_TARGET_RANGE } = await import('../src/core/softtarget.ts');
const { threatMarkers, THREAT_RANGE } = await import('../src/systems/threatmarkers.ts');
const { moveCircle, lineClear, box } = await import('../src/collision.ts');
const { defaultSettings, parseSettings } = await import('../src/settings.ts');

// --- Texture sampling -------------------------------------------------------------------------

test('Polish::tiles are mipmapped with anisotropy, sprites stay nearest', () => {
  const tile = samplingFor('tile');
  assert.equal(tile.mag, 'nearest', 'near tiles stay crisp pixel art');
  assert.equal(tile.min, 'trilinear', 'far tiles are filtered, not point-sampled (no moiré)');
  assert.equal(tile.mipmaps, true);
  assert.ok(tile.anisotropy > 1 && tile.anisotropy === TILE_ANISOTROPY);
  const sprite = samplingFor('sprite');
  assert.deepEqual(sprite, { mag: 'nearest', min: 'nearest', mipmaps: false, anisotropy: 1 }, 'atlases never bleed between frames');
});

test('Polish::tile repeats vary in brightness, within a small band', () => {
  const values = [];
  for (let x = -20; x < 20; x++) for (let y = -20; y < 20; y++) values.push(tileBrightness(x, y));
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  assert.ok(lo >= 1 - TILE_VARIATION.perTile / 2 - 1e-9 && hi <= 1 + TILE_VARIATION.perTile / 2 + 1e-9, 'never outside ±perTile/2');
  assert.ok(hi - lo > TILE_VARIATION.perTile * 0.8, 'the spread is used, so repeats really differ');
  assert.ok(TILE_VARIATION.perTile <= 0.2 && TILE_VARIATION.macro <= 0.2, 'placeholders stay subtle: the art and tint lead');
  assert.ok(new Set(values.map((v) => v.toFixed(3))).size > 100, 'the 1,600 repeats spread over the band, not a few shared values');
});

// --- Nav grid ---------------------------------------------------------------------------------

const ROOM = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 };

test('Polish::nav grid inflates solids by the clearance and routes around a wall', () => {
  // A wall across the room with a gap at the east end.
  const wall = { minX: -10, maxX: 6, minZ: -0.5, maxZ: 0.5 };
  const g = Nav.createNavGrid(ROOM, [wall]);
  assert.equal(g.blocked[Nav.cellOf(g, 0, 0)], 1, 'inside the wall');
  assert.equal(g.blocked[Nav.cellOf(g, 0, 0.8)], 1, 'within the clearance of the wall');
  assert.equal(g.blocked[Nav.cellOf(g, 0, 1.6)], 0, 'clear of it');
  assert.ok(Nav.buildDistances(g, 0, -5), 'the target cell is open');
  const wp = Nav.nextWaypoint(g, 0, 5);
  assert.ok(wp, 'the far side is reachable through the gap');
  assert.ok(wp.x > 0.5, `the first waypoint heads east toward the gap, got x=${wp.x}`);
  assert.ok(Nav.gridLineClear(g, 0, 5, wp.x, wp.z), 'the waypoint is reachable in a straight line');
  assert.ok(wp.steps > 20, 'the path length counts the detour, not the straight distance');
});

test('Polish::a sealed-off target gives no waypoint', () => {
  const wall = { minX: -10, maxX: 10, minZ: -0.5, maxZ: 0.5 };
  const g = Nav.createNavGrid(ROOM, [wall]);
  Nav.buildDistances(g, 0, -5);
  assert.equal(Nav.nextWaypoint(g, 0, 5), null);
});

// --- Foe nav: a toy walker driven by the real collision ------------------------------------

/**
 * Walks like the foe step does: straight at the knight while it sees him, else toward its goal.
 * `nav` null = the old behaviour (plain line of sight, no steering).
 */
function walk({ foe, knight, solids, nav, seconds = 12, speed = 2.4 }) {
  const dt = 1 / 60;
  let closest = Infinity;
  for (let t = 0; t < seconds; t += dt) {
    if (nav) nav.frame(solids, [foe]);
    const see = nav ? nav.see(foe, knight.x, knight.z, solids, dt) : lineClear(foe.x, foe.z, knight.x, knight.z, solids);
    const tx = see ? knight.x : foe.goalX;
    const tz = see ? knight.z : foe.goalZ;
    const d = Math.hypot(tx - foe.x, tz - foe.z);
    if (d > 0.4) {
      const next = moveCircle(foe.x, foe.z, foe.r, ((tx - foe.x) / d) * speed * dt, ((tz - foe.z) / d) * speed * dt, solids);
      foe.x = next.x;
      foe.z = next.z;
    }
    closest = Math.min(closest, Math.hypot(knight.x - foe.x, knight.z - foe.z));
  }
  return closest;
}

function foe(kind, x, z, extra = {}) {
  return { kind, x, z, r: 0.5, alive: true, state: 'patrol', goalX: x, goalZ: z, home: ROOM, rand: () => 0.37, ...extra };
}

test('Polish::a melee foe snagged on a corner detours instead of pushing forever', () => {
  // The centre line to the knight clears the pillar by 0.2 m; the foe's body (r 0.5) does not.
  const solids = [box(-0.2, 0, 0.8, 0.6)]; // x -1..0.6
  const knight = { x: 0.8, z: 5 };
  const old = walk({ foe: foe('skeleton', 0.8, -5), knight, solids, nav: null });
  assert.ok(old > 4, `control: without steering the foe stays pinned (closest ${old.toFixed(2)} m)`);
  const fixed = walk({ foe: foe('skeleton', 0.8, -5), knight, solids, nav: createFoeNav(() => false) });
  assert.ok(fixed < 1, `with the detour the foe reaches the knight (closest ${fixed.toFixed(2)} m)`);
});

test('Polish::a wandering foe whose goal is inside a pillar picks a new goal', () => {
  const solids = [box(0, 0, 1, 1)];
  const nav = createFoeNav(() => false);
  const f = foe('golem', 0, -4, { goalX: 0, goalZ: 0 }); // the goal sits inside the pillar
  const far = { x: 9, z: 9 }; // the knight is out of sight and out of play
  const start = { x: f.x, z: f.z };
  walk({ foe: f, knight: far, solids: solids.concat([box(9, 7.5, 1.5, 0.3)]), nav, seconds: 4 });
  assert.notDeepEqual({ x: f.goalX, z: f.goalZ }, { x: 0, z: 0 }, 'the stuck goal was replaced');
  assert.ok(Math.hypot(f.x - start.x, f.z - start.z) > 1, 'and the foe walked away from the pillar');
});

test('Polish::hunting is opt-in: off keeps the old wander, on routes around cover', () => {
  // Knight behind a wall that ends at x = 1; the way round is about 10 m. The foe saw him a moment ago.
  const solids = [{ minX: 1, maxX: 10, minZ: -0.5, maxZ: 0.5 }];
  const knight = { x: 3, z: 4 };
  const run = (hunt) => {
    const nav = createFoeNav(() => hunt);
    // Wander rolls land in the south-east corner, out of the knight's sight, so only hunting can bring the foe round.
    let roll = 0;
    const f = foe('skeleton', 3, -4, { rand: () => (roll++ % 2 === 0 ? 0.9 : 0.1) });
    // One sighted frame (the knight just stepped behind cover) arms the memory.
    nav.frame([], [f]);
    nav.see(f, knight.x, knight.z, [], 1 / 60);
    return walk({ foe: f, knight, solids, nav, seconds: HUNT_MEMORY_S });
  };
  assert.ok(run(false) > 3, 'hunting off: the foe does not path around the wall');
  assert.ok(run(true) < 1.5, 'hunting on: the foe comes round through the gap');
});

test('Polish::foes with their own movement script are left alone', () => {
  const nav = createFoeNav();
  for (const kind of ['sentinel', 'boss', 'harrier']) {
    const f = foe(kind, 0, -4, { goalX: 1, goalZ: 2 });
    nav.frame([box(0, 0, 1, 1)], [f]);
    for (let i = 0; i < 120; i++) nav.see(f, 0, 4, [box(0, 0, 1, 1)], 1 / 60);
    assert.deepEqual([f.goalX, f.goalZ], [1, 2], kind + ' keeps its goal');
  }
});

// --- Soft target ------------------------------------------------------------------------------

const sf = (x, z, extra = {}) => ({ x, z, r: 0.5, alive: true, awake: true, kind: 'skeleton', ...extra });

test('Polish::soft target prefers the foe the stick pushes toward', () => {
  const left = sf(-3, 0);
  const right = sf(3.4, 0); // a little farther
  assert.deepEqual(softTarget(0, 0, 0, 0, [left, right], []), { x: -3, z: 0 }, 'no push: nearest, as before');
  assert.deepEqual(softTarget(0, 0, 1, 0, [left, right], []), { x: 3.4, z: 0 }, 'push right: the right foe');
});

test('Polish::soft target never turns the knight toward a foe behind a wall', () => {
  const wall = [box(2, 0, 0.3, 3)];
  const hidden = sf(3.5, 0);
  const visible = sf(-4, 0);
  assert.deepEqual(softTarget(0, 0, 0, 0, [hidden, visible], wall), { x: -4, z: 0 }, 'the visible foe wins though farther');
  assert.equal(softTarget(0, 0, 0, 0, [hidden], wall), null, 'the hidden foe alone gives no target');
  assert.deepEqual(softTarget(0, 0, 0, 0, [sf(1.5, 0)], [box(0.8, 0, 0.1, 3)]), { x: 1.5, z: 0 }, 'point-blank still counts');
});

test('Polish::soft target keeps the old exclusions and range', () => {
  assert.equal(softTarget(0, 0, 0, 0, [sf(2, 0, { kind: 'gargoyle', awake: false })], []), null, 'a sleeping gargoyle stays a statue');
  assert.equal(softTarget(0, 0, 0, 0, [sf(2, 0, { alive: false })], []), null);
  assert.equal(softTarget(0, 0, 0, 0, [sf(SOFT_TARGET_RANGE + 0.01, 0)], []), null);
});

// --- Threat markers ---------------------------------------------------------------------------

function topDown() {
  const cam = new PerspectiveCamera(45, 1, 0.1, 200);
  cam.position.set(0, 20, 0.001);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  return cam;
}

test('Polish::off-screen awake foes get an edge marker; winding up makes it hot', () => {
  const view = { w: 400, h: 400 };
  const foes = [
    { id: 1, x: 0, z: 0, alive: true, awake: true, state: 'patrol' }, // on screen
    { id: 2, x: 18, z: 0, alive: true, awake: true, state: 'tele' }, // off the right edge, winding up
    { id: 3, x: -18, z: 0, alive: true, awake: true, state: 'patrol' }, // off the left edge
    { id: 4, x: 0, z: 18, alive: false, awake: true, state: 'dead' },
    { id: 5, x: 0, z: -18, alive: true, awake: false, state: 'sleep' },
    { id: 6, x: THREAT_RANGE + 5, z: 0, alive: true, awake: true, state: 'patrol' },
  ];
  const marks = threatMarkers(topDown(), view, foes, 0, 0);
  assert.deepEqual(marks.map((m) => m.id).sort(), [2, 3], 'only off-screen, awake, living foes in range');
  const hot = marks.find((m) => m.id === 2);
  assert.equal(hot.hot, true);
  assert.equal(marks.find((m) => m.id === 3).hot, false);
  for (const m of marks) assert.ok(m.x >= 0 && m.x <= view.w && m.y >= 0 && m.y <= view.h, 'markers sit inside the viewport');
  assert.ok(hot.x > view.w / 2, 'the right-hand foe is marked on the right');
});

// --- Settings and the live game ---------------------------------------------------------------

test('Polish::foe hunting is a setting, off by default', () => {
  assert.equal(defaultSettings().foeHunt, false);
  assert.equal(parseSettings({ v: 1, foeHunt: true }).foeHunt, true);
  assert.equal(parseSettings({ v: 1, foeHunt: 'yes' }).foeHunt, false, 'junk falls back to the default');
});

test('Polish::the live game draws threat markers every frame', async () => {
  const h = await bootGame();
  h.game.startRun('POLISH-1');
  h.step(10);
  h.e2e.teleport('cloister', 0, 0);
  const before = h.count('setThreatMarkers', 'hud');
  h.step(30);
  assert.ok(h.count('setThreatMarkers', 'hud') - before >= 30, 'one call per frame');
  const list = h.hud('setThreatMarkers').at(-1).args[0];
  assert.ok(Array.isArray(list), 'called with a marker list');
  for (const m of list) assert.deepEqual(Object.keys(m).sort(), ['angle', 'hot', 'id', 'x', 'y']);
});
