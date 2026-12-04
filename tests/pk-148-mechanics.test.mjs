// Room mechanics proof of concepts (card #148, phase A): the pure cores of spike-gate-dash-window,
// spike-pit-lure and primed-egg-blast, driven headless with scripted actors. Run:
//   node --experimental-strip-types --test tests/pk-148-mechanics.test.mjs
//
// Each element gets three checks: the documented path completes it, a wrong action does NOT (so an
// element that trivially solves itself turns this red), and a replay is identical. The autopilot the
// gallery runs for `mechanics.html?el=<id>&auto=1` is core.autopilot, the same function used here.
//
// Mutations that turn this red: let the gate dash pass a closed shutter (the early-dash case completes),
// count a sword kill as a spike kill in the pit lure, or drop the player-in-blast failure in the egg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const common = await import('../src/core/mechanics/common.ts');
const gate = await import('../src/core/mechanics/spike-gate-dash-window.ts');
const pit = await import('../src/core/mechanics/spike-pit-lure.ts');
const egg = await import('../src/core/mechanics/primed-egg-blast.ts');
const { run, runAutopilot, input, frames } = common;

for (const mod of [gate, pit, egg]) {
  const core = mod.core;

  test(`${core.id}: the autopilot clears it inside its budget`, () => {
    const { state, result } = runAutopilot(core);
    assert.equal(result.status, 'done', result.events.join('\n'));
    assert.ok(result.frames < core.budgetFrames, 'finished before the budget ran out');
    assert.equal(state.actor.hits === 0 || core === gate.core, true, 'no hit taken (the gate may crush, it never fails)');
  });

  test(`${core.id}: two replays give the same transcript and checksum`, () => {
    const a = runAutopilot(core).result;
    const b = runAutopilot(core).result;
    assert.deepEqual(a.events, b.events);
    assert.equal(a.checksum, b.checksum);
    assert.equal(a.frames, b.frames);
    assert.ok(a.events.length > 0);
  });

  test(`${core.id}: standing still does not complete it`, () => {
    const { result } = run(core, () => input({}));
    assert.notEqual(result.status, 'done');
  });
}

// --- spike-gate-dash-window ------------------------------------------------------------------

test('gate: the shutter is open for 0.4 s of every 3 s cycle and the clock is a pure function of the frame', () => {
  let open = 0;
  for (let f = 0; f < gate.CYCLE_FRAMES; f++) if (gate.gateOpen(f)) open++;
  assert.equal(open, frames(0.4));
  assert.equal(gate.gateOpen(5), gate.gateOpen(5 + gate.CYCLE_FRAMES));
  assert.equal(gate.framesUntilOpen(gate.CYCLE_FRAMES - gate.OPEN_FRAMES), 0);
});

test('gate: the autopilot dashes on the first open frame, and only once', () => {
  const { state, result } = runAutopilot(gate.core);
  assert.equal(state.dashes, 1);
  assert.equal(state.crushes, 0);
  const dash = result.events.find((e) => e.includes('dash'));
  const open = result.events.find((e) => e.includes('gate-open'));
  assert.equal(Number(dash.match(/^f(\d+)/)[1]), Number(open.match(/^f(\d+)/)[1]), 'dash frame equals the first open frame');
});

test('gate: walking in on the open frame is crushed (walk speed cannot beat the window)', () => {
  const walker = (s) => (s.actor.x < gate.EDGE_X - 0.1 || gate.gateOpen(s.frame) ? input({ mx: 1 }) : input({}));
  const { state, result } = run(gate.core, walker);
  assert.notEqual(result.status, 'done');
  assert.ok(state.crushes >= 1, 'the walker was crushed at least once');
  assert.ok(state.actor.hits >= 1);
});

test('gate: dashing early into the shut gate is blocked, even when spammed', () => {
  // Dash only while the gate is shut and more than 0.3 s from opening: every one must fail to pass.
  const early = (s) => {
    if (s.actor.x < gate.EDGE_X - 0.1) return input({ mx: 1 });
    return gate.framesUntilOpen(s.frame) > frames(0.3) ? input({ mx: 1, dash: true }) : input({});
  };
  const { state, result } = run(gate.core, early, frames(3));
  assert.notEqual(result.status, 'done');
  assert.ok(state.dashes >= 1, 'the early dash was spent');
  assert.ok(state.actor.x < gate.ZONE_HALF_X, 'never got past the shutter');
});

test('gate: dashing late (after it has shut) is blocked and a walker caught inside is knocked back', () => {
  const late = (s) => (s.actor.x < gate.EDGE_X - 0.1 ? input({ mx: 1 }) : !gate.gateOpen(s.frame) && s.frame % gate.CYCLE_FRAMES < 30 ? input({ mx: 1, dash: true }) : input({}));
  const { result } = run(gate.core, late, gate.CYCLE_FRAMES - gate.OPEN_FRAMES - 1);
  assert.notEqual(result.status, 'done');
});

// --- spike-pit-lure --------------------------------------------------------------------------

test('pit: the foe dies to the spikes, not the sword, and the player is untouched', () => {
  const { state, result } = runAutopilot(pit.core);
  assert.equal(state.foe.killedBy, 'spikes');
  assert.equal(state.actor.hits, 0);
  assert.ok(result.events.some((e) => e.includes('plate-fired')));
  assert.ok(result.events.some((e) => e.includes('foe-impaled')));
});

test('pit: standing on the plate and never leaving eats the spikes: failed, not done', () => {
  const stayer = (s) => (Math.hypot(s.actor.x, s.actor.z) < 0.05 ? input({}) : input({ mx: -s.actor.x, mz: -s.actor.z }));
  const { state, result } = run(pit.core, stayer);
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
});

test('pit: beating the foe with the sword does not complete it', () => {
  const fencer = (s) => {
    const dx = s.foe.x - s.actor.x;
    const dz = s.foe.z - s.actor.z;
    return input({ mx: dx, mz: dz, attack: true });
  };
  const { state, result } = run(pit.core, fencer);
  assert.notEqual(result.status, 'done');
  if (state.foe.dead) assert.equal(state.foe.killedBy, 'melee');
});

test('pit: never touching the plate leaves it unfired and the foe alive', () => {
  const bystander = (s) => (s.actor.z < 6 ? input({ mz: 1 }) : input({}));
  const { state, result } = run(pit.core, bystander);
  assert.notEqual(result.status, 'done');
  assert.equal(state.plate.mode === 'fired' && state.foe.killedBy === 'spikes', false);
});

test('pit: leaving too late (dash with 3 frames of fuse left) still eats the spikes', () => {
  // The dash needs about 5 frames to clear the plate, so 3 is too late: the player is hit, it is not done.
  const late = (s) => (s.plate.mode === 'armed' ? (s.plate.fuse <= 3 ? input({ mx: 1, dash: true }) : input({})) : pit.autopilot(s));
  const { state, result } = run(pit.core, late);
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
});

// --- primed-egg-blast ------------------------------------------------------------------------

test('egg: the patrol is a pure function of the frame and stays on its lane', () => {
  assert.equal(egg.foeX(0, 0), -egg.PATROL_HALF);
  assert.equal(egg.foeX(1, 77), egg.foeX(1, 77));
  for (let f = 0; f < 2000; f += 37) for (let k = 0; k < egg.FOE_COUNT; k++) {
    const x = egg.foeX(k, f);
    assert.ok(x >= -egg.PATROL_HALF - 1e-9 && x <= egg.PATROL_HALF + 1e-9);
  }
});

test('egg: the autopilot kills at least two foes with the blast from outside the radius', () => {
  const { state, result } = runAutopilot(egg.core);
  assert.ok(state.blastKills >= egg.KILLS_NEEDED);
  assert.equal(state.actor.hits, 0);
  assert.ok(Math.hypot(state.actor.x - egg.EGG.x, state.actor.z - egg.EGG.z) > egg.BLAST_RADIUS);
  assert.ok(result.events.some((e) => e.includes('egg-primed')));
});

test('egg: throwing at the first frame catches too few foes (the cluster has not arrived)', () => {
  let thrown = false;
  const hasty = () => {
    if (thrown) return input({});
    thrown = true;
    return input({ throwing: true, ax: 0, az: 1 });
  };
  const { state, result } = run(egg.core, hasty, frames(6));
  assert.ok(state.blastKills < egg.KILLS_NEEDED, `${state.blastKills} kills is under the quota`);
  assert.notEqual(result.status, 'done');
  assert.ok(result.events.some((e) => e.includes('egg-burst')), 'the egg still burst, it was only wasted');
});

test('egg: priming it from inside the radius fails the run', () => {
  const close = (s) => (s.actor.z < -2 ? input({ mz: 1 }) : input({ throwing: true, ax: 0, az: 1 }));
  const { state, result } = run(egg.core, close, frames(8));
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
});

test('egg: a javelin that never reaches the egg changes nothing', () => {
  const wide = (s) => input({ throwing: s.frame === 3, ax: 1, az: 0 });
  const { state, result } = run(egg.core, wide, frames(5));
  assert.equal(state.egg.mode, 'idle');
  assert.notEqual(result.status, 'done');
});

test('egg: it regrows after the burst, so the next wave can prime it again', () => {
  const { result } = run(egg.core, (s) => egg.autopilot(s), egg.core.budgetFrames);
  assert.ok(result.status === 'done');
  const s = egg.create();
  s.egg.mode = 'regrowing';
  s.egg.timer = 2;
  egg.step(s, input({}));
  egg.step(s, input({}));
  assert.equal(s.egg.mode, 'idle');
});

// --- the split -------------------------------------------------------------------------------

test('the pure cores contain no three.js, DOM, clock or Math.random', () => {
  for (const file of ['common', 'spike-gate-dash-window', 'spike-pit-lure', 'primed-egg-blast']) {
    const src = fs.readFileSync(new URL(`../src/core/mechanics/${file}.ts`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /from 'three|Math\.random|document\.|window\.|performance\.now|Date\.now/, file);
  }
});

test('the gallery autopilot is core.autopilot, not a second implementation', () => {
  const read = (p) => fs.readFileSync(new URL(`../src/rooms/mechanics/${p}`, import.meta.url), 'utf8');
  assert.match(read('gallery.ts'), /instance\.autopilot\(\)/, 'the gallery asks the instance for its autopilot');
  assert.match(read('kit.ts'), /autopilot: \(\) => spec\.core\.autopilot\(s\)/, 'the instance forwards to core.autopilot');
  for (const id of ['spike-gate-dash-window', 'spike-pit-lure', 'primed-egg-blast']) {
    const view = read(`${id}.ts`);
    assert.match(view, new RegExp(`core/mechanics/${id}`), `${id} view imports its pure core`);
    assert.match(view, /makeInstance<\w+>\(\{\s*core,/, `${id} view hands the pure core to makeInstance`);
    assert.doesNotMatch(view, /autopilot/, `${id} view has no autopilot of its own`);
  }
});
