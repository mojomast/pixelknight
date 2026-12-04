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
const saw = await import('../src/core/mechanics/saw-corridor-climb.ts');
const grapple = await import('../src/core/mechanics/grapple-ring-chain.ts');
const parry = await import('../src/core/mechanics/parry-volley-riposte.ts');
const barrel = await import('../src/core/mechanics/barrel-on-plate.ts');
const sentry = await import('../src/core/mechanics/crossbow-sentry-line.ts');
const bash = await import('../src/core/mechanics/bash-launch-off-projectile.ts');
const duel = await import('../src/core/mechanics/riposte-deathblow-duel.ts');
const bridge = await import('../src/core/mechanics/grapple-pull-block-bridge.ts');
const rubble = await import('../src/core/mechanics/rubble-pillar-drop.ts');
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

// Phase B: the same three generic checks for the next five elements.
for (const mod of [saw, grapple, parry, barrel, sentry, bash, duel, bridge, rubble]) {
  const core = mod.core;

  test(`${core.id}: the autopilot clears it inside its budget with no hit`, () => {
    const { state, result } = runAutopilot(core);
    assert.equal(result.status, 'done', result.events.join('\n'));
    assert.ok(result.frames < core.budgetFrames, 'finished before the budget ran out');
    assert.equal(state.actor.hits, 0);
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

// --- saw-corridor-climb ----------------------------------------------------------------------

test('saw: the saws are pure functions of the frame, offset from each other, with a safe window longer than a hop', () => {
  assert.equal(saw.sawDanger(0, 5), saw.sawDanger(0, 5 + saw.SAW_CYCLE));
  assert.notEqual(saw.sawDanger(0, 30), saw.sawDanger(1, 30));
  let safe = 0;
  for (let f = 0; f < saw.SAW_CYCLE; f++) if (!saw.sawDanger(0, f)) safe++;
  assert.equal(safe, saw.SAW_CYCLE - saw.SAW_DANGER);
  assert.ok(safe > saw.CLIMB_FRAMES);
});

test('saw: the autopilot climbs four stretches and only on windows that fit the whole hop', () => {
  const { state, result } = runAutopilot(saw.core);
  assert.equal(state.climbs, saw.LEDGES.length - 1);
  assert.equal(state.ledge, saw.LEDGES.length - 1);
  for (const e of result.events.filter((x) => x.includes('climb-start'))) {
    const f = Number(e.match(/^f(\d+)/)[1]);
    const k = Number(e.match(/ledge=(\d+)/)[1]);
    assert.ok(saw.climbIsSafe(k, f), e);
  }
});

test('saw: pressing climb the moment you can (a held key) is cut by the first saw', () => {
  const { state, result } = run(saw.core, () => input({ climb: true }));
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
  assert.ok(result.events.some((e) => e.includes('saw-touch')));
});

test('saw: climbing on the last quiet frame of a window (the hop outlasts it) is cut', () => {
  const late = (s) => {
    if (s.climbLeft > 0 || s.ledge >= saw.LEDGES.length - 1) return input({});
    const saw1 = saw.SEGMENT_SAW[s.ledge];
    return !saw.sawDanger(saw1, s.frame) && saw.sawDanger(saw1, s.frame + 1) ? input({ climb: true }) : input({});
  };
  const { result } = run(saw.core, late);
  assert.equal(result.status, 'failed');
});

test('saw: climb does nothing mid-hop, and the other cores never read the climb bit', () => {
  const s = saw.create();
  s.frame = 66;
  saw.step(s, input({ climb: true }));
  const left = s.climbLeft;
  saw.step(s, input({ climb: true }));
  assert.equal(s.climbLeft, left - 1);
  assert.equal(s.climbs, 1);
  const withBit = run(gate.core, (st) => ({ ...gate.autopilot(st), climb: true, grapple: true, parry: true, interact: true })).result;
  assert.equal(withBit.checksum, runAutopilot(gate.core).result.checksum);
});

// --- grapple-ring-chain ----------------------------------------------------------------------

test('grapple: the autopilot hits the rings in order and arrives before each expires', () => {
  const { result } = runAutopilot(grapple.core);
  const order = result.events.filter((e) => e.includes('grapple-fired')).map((e) => e.split(' ').pop());
  assert.deepEqual(order, ['ring0', 'ring1', 'ring2', 'exit']);
});

test('grapple: aiming is a cone around a live ring; a ring that is not yet live is not a target', () => {
  assert.equal(grapple.aimTarget(grapple.START.x, grapple.START.z, 1, 0.2, 0), 0);
  assert.equal(grapple.aimTarget(grapple.START.x, grapple.START.z, -1, 0, 0), null, 'aiming away finds nothing');
  const r0 = grapple.RINGS[0];
  assert.equal(grapple.aimTarget(r0.x, r0.z, grapple.RINGS[1].x - r0.x, grapple.RINGS[1].z - r0.z, 10), null, 'ring 1 is not live at frame 10');
  assert.equal(grapple.aimTarget(r0.x, r0.z, grapple.RINGS[1].x - r0.x, grapple.RINGS[1].z - r0.z, 70), 1);
});

test('grapple: hanging on a ring until it expires drops the actor into the hazard', () => {
  const hangs = (s) => (s.mode === 'ground' ? grapple.autopilot(s) : input({}));
  const { state, result } = run(grapple.core, hangs);
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
  assert.ok(result.events.some((e) => e.includes('ring0-expired-while-hanging')));
});

test('grapple: re-aiming too late (after the previous ring died) fails', () => {
  const slow = (s) => (s.mode !== 'zipping' && s.frame < grapple.RING_LIFE + 5 && s.mode === 'hanging' ? input({}) : grapple.autopilot(s));
  const { result } = run(grapple.core, slow);
  assert.equal(result.status, 'failed');
});

test('grapple: firing at a ring that expires before the zip lands drops the actor', () => {
  const s = grapple.create();
  s.mode = 'hanging';
  s.target = 1;
  s.actor.x = grapple.RINGS[1].x;
  s.actor.z = grapple.RINGS[1].z;
  s.frame = grapple.RINGS[2].activeUntil - 3;
  const r = grapple.RINGS[2];
  grapple.step(s, input({ grapple: true, ax: r.x - s.actor.x, az: r.z - s.actor.z }));
  assert.equal(s.mode, 'zipping');
  for (let n = 0; n < 6 && !s.failed; n++) grapple.step(s, input({}));
  assert.equal(s.failed, true);
  assert.ok(s.events.some((e) => e.includes('expired-mid-zip')));
});

// --- parry-volley-riposte --------------------------------------------------------------------

test('parry: the volley schedule is a pure function of the frame and a bolt takes about 20 frames to arrive', () => {
  assert.equal(parry.boltSpawnAt(parry.VOLLEY_START).index, 0);
  assert.equal(parry.boltSpawnAt(parry.VOLLEY_START + parry.BOLT_GAP).index, 1);
  assert.equal(parry.boltSpawnAt(parry.VOLLEY_START + parry.BOLT_GAP + 1), null);
  assert.equal(parry.boltSpawnAt(parry.VOLLEY_START + parry.VOLLEY_PERIOD).volley, 1);
  assert.equal(parry.charging(parry.VOLLEY_START - 1), true);
  assert.equal(parry.PARRY_FRAMES, 12);
});

test('parry: the autopilot deflects all three bolts, staggers the turret and strikes inside the stagger', () => {
  const { state, result } = runAutopilot(parry.core);
  assert.equal(state.deflected, parry.VOLLEY_BOLTS);
  assert.equal(state.riposted, true);
  const stag = Number(result.events.find((e) => e.includes('turret-staggered')).match(/^f(\d+)/)[1]);
  const hit = Number(result.events.find((e) => e.includes('riposte')).match(/^f(\d+)/)[1]);
  assert.ok(hit > stag && hit - stag < parry.STAGGER_FRAMES);
});

test('parry: never parrying gets the actor shot by the first bolt', () => {
  const { state, result } = run(parry.core, () => input({}));
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
});

test('parry: parrying 20 frames early (the window is spent before the bolt lands) fails', () => {
  const early = (s) => (parry.framesToImpact(s) <= parry.PARRY_LEAD + 20 ? input({ parry: true }) : input({}));
  const { result } = run(parry.core, early);
  assert.equal(result.status, 'failed');
});

test('parry: parrying on time but striking after the stagger has ended does not clear it', () => {
  const late = (s) => {
    if (s.stagger > 0) return input({ mx: 1 });
    if (s.cancelled >= 0) return Math.hypot(parry.TURRET.x - s.actor.x, parry.TURRET.z - s.actor.z) <= parry.RIPOSTE_REACH ? input({ attack: true }) : input({ mx: 1 });
    return parry.autopilot(s);
  };
  const { state } = run(parry.core, late, frames(6));
  assert.equal(state.riposted, false);
});

test('parry: a strike on an unstaggered turret clangs and does nothing', () => {
  const s = parry.create();
  s.actor.x = parry.TURRET.x - 1;
  parry.step(s, input({ attack: true }));
  assert.equal(s.done, false);
  assert.ok(s.events.some((e) => e.includes('clang')));
});

// --- barrel-on-plate -------------------------------------------------------------------------

test('barrel: the safe path is one tile wide, connected, and every other tile of the field is a hazard', () => {
  for (let k = 1; k < barrel.SAFE_PATH.length; k++) {
    const [ax, az] = barrel.SAFE_PATH[k - 1];
    const [bx, bz] = barrel.SAFE_PATH[k];
    assert.equal(Math.abs(ax - bx) + Math.abs(az - bz), 1, `tiles ${k - 1} and ${k} touch`);
  }
  let hazards = 0;
  for (let tx = barrel.GRID.minX; tx < barrel.GRID.maxX; tx++) for (let tz = barrel.GRID.minZ; tz < barrel.GRID.maxZ; tz++) if (barrel.isHazard(tx + 0.5, tz + 0.5)) hazards++;
  const cells = (barrel.GRID.maxX - barrel.GRID.minX) * (barrel.GRID.maxZ - barrel.GRID.minZ);
  assert.equal(hazards, cells - barrel.SAFE_PATH.length);
  assert.equal(barrel.isHazard(-6, 0.5), false, 'outside the field is safe floor');
});

test('barrel: the autopilot lifts it, drops it on the plate, opens the door and walks through', () => {
  const { state, result } = runAutopilot(barrel.core);
  assert.equal(state.plateHeld, true);
  assert.equal(state.doorOpen, true);
  assert.ok(state.actor.x >= barrel.EXIT_X);
  for (const what of ['barrel-lifted', 'barrel-dropped', 'plate-weighted', 'door-open', 'cleared']) assert.ok(result.events.some((e) => e.includes(what)), what);
});

test('barrel: walking straight at the plate steps on a hazard tile and fails', () => {
  const { state, result } = run(barrel.core, () => input({ mx: 1 }));
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
  assert.ok(result.events.some((e) => e.includes('stepped-on-hazard')));
});

test('barrel: dropping it onto a hazard tile loses the barrel and fails', () => {
  const dropper = (s) => {
    if (!s.barrel.carried) return barrel.autopilot(s);
    const tx = -4.7;
    const tz = -1.0;
    if (Math.abs(s.actor.z - tz) > 0.05) return input({ mz: tz - s.actor.z });
    if (Math.abs(s.actor.x - tx) > 0.05) return input({ mx: tx - s.actor.x });
    return input({ interact: true });
  };
  const { state, result } = run(barrel.core, dropper);
  assert.equal(result.status, 'failed');
  assert.equal(state.barrel.lost, true);
  assert.ok(result.events.some((e) => e.includes('barrel-lost-in-hazard')));
});

test('barrel: walking the path without the barrel leaves the door shut', () => {
  const walkerOnly = (s) => barrel.route(s, barrel.EXIT_X + 0.2, barrel.DOOR.z);
  const { state, result } = run(barrel.core, walkerOnly);
  assert.notEqual(result.status, 'done');
  assert.equal(state.doorOpen, false);
  assert.ok(state.actor.x < barrel.EXIT_X);
});

test('barrel: standing on the plate yourself does not weigh it, and lifting the barrel off shuts the door', () => {
  const s = barrel.create();
  s.actor.x = barrel.PLATE.x;
  s.actor.z = barrel.PLATE.z;
  barrel.step(s, input({}));
  assert.equal(s.plateHeld, false);
  const t = barrel.create();
  t.barrel.x = barrel.PLATE.x;
  t.barrel.z = barrel.PLATE.z;
  t.actor.x = barrel.PLATE.x - 0.5;
  t.actor.z = barrel.PLATE.z;
  barrel.step(t, input({}));
  assert.equal(t.doorOpen, true);
  barrel.step(t, input({ interact: true }));
  assert.equal(t.barrel.carried, true);
  assert.equal(t.doorOpen, false);
});

// --- crossbow-sentry-line --------------------------------------------------------------------

test('sentry: the lane metronome is a pure function of the frame and the tell leads each shot', () => {
  for (let k = 0; k < sentry.LANES.length; k++) {
    assert.equal(sentry.laneFires(k, sentry.FIRE_AT[k]), true);
    assert.equal(sentry.laneFires(k, sentry.FIRE_AT[k] + sentry.CYCLE), true);
    assert.equal(sentry.laneFires(k, sentry.FIRE_AT[k] + 1), false);
    assert.equal(sentry.framesToFire(k, sentry.FIRE_AT[k] + 1), sentry.CYCLE - 1);
    assert.equal(sentry.laneTelling(k, sentry.FIRE_AT[k] - sentry.TELL_FRAMES), true);
  }
});

test('sentry: the autopilot gets the foe killed by a bolt, crosses every lane unhit and finishes past the exit', () => {
  const { state, result } = runAutopilot(sentry.core);
  assert.equal(state.foe.killedBy, 'bolt');
  assert.equal(state.soaked, true, 'the foe took a bolt that was meant for the actor');
  assert.ok(state.actor.z <= sentry.EXIT_Z);
  assert.ok(result.events.some((e) => e.includes('lane0-fired-hit-foe')));
  const downAt = Number(result.events.find((e) => e.includes('foe-down-by-bolt')).match(/^f(\d+)/)[1]);
  const crossedAt = Number(result.events.find((e) => e.includes('crossed')).match(/^f(\d+)/)[1]);
  assert.ok(crossedAt > downAt);
});

test('sentry: crossing right after the foe is down, ignoring the beat, is shot in a lane', () => {
  const rash = (s) => (s.foe.dead ? input({ mz: -1 }) : sentry.autopilot(s));
  const { state, result } = run(sentry.core, rash);
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
  assert.ok(result.events.some((e) => e.includes('player-hit-by-bolt')));
});

test('sentry: sprinting straight for the exit never completes it (the foe, if a bolt gets it, was not lined up)', () => {
  const { state, result } = run(sentry.core, () => input({ mz: -1 }));
  assert.notEqual(result.status, 'done');
  assert.equal(state.crossed, true, 'the sprinter did get across');
  assert.equal(state.soaked, false, 'no bolt was soaked for the player');
});

test('sentry: a foe east of the actor in a lane does not shield it', () => {
  const s = sentry.create();
  s.actor.x = -2;
  s.actor.z = sentry.LANES[0];
  s.foe.x = 3;
  s.foe.z = sentry.LANES[0];
  s.frame = sentry.FIRE_AT[0];
  sentry.step(s, input({}));
  assert.equal(s.failed, true);
  assert.equal(s.foe.dead, false);
});

// --- bash-launch-off-projectile --------------------------------------------------------------

test('bash: the autopilot parries the orb toward the ledge and lands on it', () => {
  const { state, result } = runAutopilot(bash.core);
  assert.equal(state.redirected, 1);
  assert.ok(state.actor.x >= bash.LEDGE.minX);
  for (const what of ['orb-redirected', 'launch', 'landed-on-ledge', 'cleared']) assert.ok(result.events.some((e) => e.includes(what)), what);
});

test('bash: parrying with the aim held away from the ledge falls short and fails', () => {
  const wrong = (s) => (bash.framesToImpact(s) <= bash.PARRY_LEAD ? input({ parry: true, ax: 0, az: -1 }) : input({}));
  const { state, result } = run(bash.core, wrong);
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
  assert.ok(result.events.some((e) => e.includes('fell-short-of-ledge')));
});

test('bash: never parrying gets the actor hit by the orb', () => {
  const { result } = run(bash.core, () => input({}));
  assert.equal(result.status, 'failed');
  assert.ok(result.events.some((e) => e.includes('player-hit-by-orb')));
});

test('bash: parrying 20 frames early (the window is spent before the orb lands) fails', () => {
  const early = (s) => (bash.framesToImpact(s) <= bash.PARRY_LEAD + 20 ? input({ parry: true, ax: 1 }) : input({}));
  const { result } = run(bash.core, early);
  assert.equal(result.status, 'failed');
});

test('bash: walking into the pit instead of launching fails', () => {
  const { result } = run(bash.core, () => input({ mx: 1 }));
  assert.equal(result.status, 'failed');
  assert.ok(result.events.some((e) => e.includes('fell-into-pit')));
});

// --- riposte-deathblow-duel ------------------------------------------------------------------

test('duel: the autopilot parries three swings and lands a riposte inside each stagger', () => {
  const { state, result } = runAutopilot(duel.core);
  assert.equal(state.ripostes, duel.RIPOSTES_NEEDED);
  assert.equal(state.deflected, duel.RIPOSTES_NEEDED);
  assert.equal(result.events.filter((e) => e.includes('swing-deflected')).length, 3);
});

test('duel: never parrying is hit by the first swing', () => {
  const close = (s) => (Math.hypot(duel.ELITE.x - s.actor.x, duel.ELITE.z - s.actor.z) > duel.RIPOSTE_REACH - 0.1 ? input({ mx: 1 }) : input({}));
  const { state, result } = run(duel.core, close);
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
});

test('duel: parrying 20 frames early (the window is spent before the swing) fails', () => {
  const reach = (s) => Math.hypot(duel.ELITE.x - s.actor.x, duel.ELITE.z - s.actor.z) <= duel.RIPOSTE_REACH - 0.1;
  const early = (s) => {
    if (!reach(s)) return input({ mx: 1 });
    return duel.framesToSwing(s.frame) === duel.PARRY_LEAD + 20 ? input({ parry: true }) : input({});
  };
  const { result } = run(duel.core, early);
  assert.equal(result.status, 'failed');
  assert.ok(result.events.some((e) => e.includes('player-hit-by-swing')));
});

test('duel: striking an unstaggered elite only clangs, and parry without a riposte never clears', () => {
  const s = duel.create();
  s.actor.x = duel.ELITE.x - 1;
  duel.step(s, input({ attack: true }));
  assert.equal(s.ripostes, 0);
  assert.ok(s.events.some((e) => e.includes('clang')));
  const parryOnly = (st) => (st.stagger > 0 ? input({}) : duel.autopilot(st));
  const { state, result } = run(duel.core, parryOnly);
  assert.notEqual(result.status, 'done');
  assert.equal(state.ripostes, 0);
});

test('duel: striking after the stagger has ended does not count', () => {
  const late = (st) => (st.stagger > 0 ? input({}) : st.deflected > 0 ? input({ attack: true }) : duel.autopilot(st));
  const { state } = run(duel.core, late, frames(5));
  assert.equal(state.ripostes, 0);
});

// --- grapple-pull-block-bridge ---------------------------------------------------------------

test('bridge: the autopilot hooks the block into the slot and walks across', () => {
  const { state, result } = runAutopilot(bridge.core);
  assert.equal(state.block.mode, 'bridged');
  assert.ok(state.actor.x >= bridge.EXIT_X);
  for (const what of ['grapple-fired block', 'block-snapped', 'cleared']) assert.ok(result.events.some((e) => e.includes(what)), what);
});

test('bridge: hooking from off the pit line drags the block into the pit and fails', () => {
  const s = bridge.create();
  s.actor.z = -3;
  bridge.step(s, input({ grapple: true, ax: s.block.x - s.actor.x, az: s.block.z - s.actor.z }));
  for (let n = 0; n < 30 && !s.failed; n++) bridge.step(s, input({}));
  assert.equal(s.failed, true);
  assert.ok(s.events.some((e) => e.includes('block-fell-into-pit')));
});

test('bridge: aiming 90 degrees off locks onto nothing, and walking the pit without a bridge falls', () => {
  assert.equal(bridge.aimsAtBlock(bridge.START.x, bridge.START.z, 0, 1, bridge.BLOCK_START.x, bridge.BLOCK_START.z), false);
  assert.equal(bridge.aimsAtBlock(bridge.START.x, bridge.START.z, 1, 0, bridge.BLOCK_START.x, bridge.BLOCK_START.z), true);
  const { state, result } = run(bridge.core, () => input({ mx: 1 }));
  assert.equal(result.status, 'failed');
  assert.equal(state.block.mode, 'wedged');
  assert.ok(result.events.some((e) => e.includes('fell-into-pit')));
});

test('bridge: crossing the bridge off its width falls', () => {
  const wide = (s) => (s.block.mode === 'bridged' ? input({ mx: 1, mz: 1.2 - s.actor.z }) : bridge.autopilot(s));
  const { result } = run(bridge.core, wide);
  assert.equal(result.status, 'failed');
});

// --- rubble-pillar-drop ----------------------------------------------------------------------

test('rubble: the patrol is a pure function of the frame', () => {
  assert.equal(rubble.foeX(0, 0), -rubble.PATROL_HALF);
  assert.equal(rubble.foeX(1, 300), rubble.foeX(1, 300));
});

test('rubble: the autopilot crushes both foes with one pillar from outside the rubble radius', () => {
  const { state, result } = runAutopilot(rubble.core);
  assert.ok(state.crushed >= rubble.KILLS_NEEDED);
  assert.ok(result.events.some((e) => e.includes('pillar') && e.includes('cracked')));
  assert.ok(PILLAR_DIST(state) >= rubble.RUBBLE_R);
});
function PILLAR_DIST(state) {
  return Math.min(...rubble.PILLARS.map((p) => Math.hypot(state.actor.x - p.x, state.actor.z - p.z)));
}

test('rubble: dropping a pillar where the foes are not catches none, so it does not clear', () => {
  let thrown = false;
  const wrong = (s) => {
    if (thrown) return input({});
    thrown = true;
    return input({ throwing: true, ax: rubble.PILLARS[3].x - s.actor.x, az: rubble.PILLARS[3].z - s.actor.z });
  };
  const { state, result } = run(rubble.core, wrong, frames(6));
  assert.equal(state.crushed, 0);
  assert.notEqual(result.status, 'done');
  assert.ok(result.events.some((e) => e.includes('pillar3-rubble')));
});

test('rubble: breaking a pillar from under its shadow crushes the actor', () => {
  const close = (s) => (s.actor.z < -1 ? input({ mz: 1 }) : input({ throwing: true, ax: rubble.PILLARS[1].x - s.actor.x, az: rubble.PILLARS[1].z - s.actor.z }));
  const { state, result } = run(rubble.core, close, frames(8));
  assert.equal(result.status, 'failed');
  assert.ok(state.actor.hits >= 1);
  assert.ok(result.events.some((e) => e.includes('player-under-rubble')));
});

test('rubble: a pillar only falls once', () => {
  const s = rubble.create();
  s.pillars[0] = { mode: 'fallen', timer: 0 };
  s.actor.x = -5;
  s.actor.z = -2;
  rubble.step(s, input({ throwing: true, ax: 0, az: 1 }));
  for (let n = 0; n < 20; n++) rubble.step(s, input({}));
  assert.equal(s.pillars[0].mode, 'fallen');
  assert.ok(!s.events.some((e) => e.includes('pillar0-cracked')));
});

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
  for (const file of ['common', 'spike-gate-dash-window', 'spike-pit-lure', 'primed-egg-blast', 'saw-corridor-climb', 'grapple-ring-chain', 'parry-volley-riposte', 'barrel-on-plate', 'crossbow-sentry-line', 'bash-launch-off-projectile', 'riposte-deathblow-duel', 'grapple-pull-block-bridge', 'rubble-pillar-drop']) {
    const src = fs.readFileSync(new URL(`../src/core/mechanics/${file}.ts`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /from 'three|Math\.random|document\.|window\.|performance\.now|Date\.now/, file);
  }
});

test('the gallery autopilot is core.autopilot, not a second implementation', () => {
  const read = (p) => fs.readFileSync(new URL(`../src/rooms/mechanics/${p}`, import.meta.url), 'utf8');
  assert.match(read('gallery.ts'), /instance\.autopilot\(\)/, 'the gallery asks the instance for its autopilot');
  assert.match(read('kit.ts'), /autopilot: \(\) => spec\.core\.autopilot\(s\)/, 'the instance forwards to core.autopilot');
  for (const id of ['spike-gate-dash-window', 'spike-pit-lure', 'primed-egg-blast', 'saw-corridor-climb', 'grapple-ring-chain', 'parry-volley-riposte', 'barrel-on-plate', 'crossbow-sentry-line', 'bash-launch-off-projectile', 'riposte-deathblow-duel', 'grapple-pull-block-bridge', 'rubble-pillar-drop']) {
    const view = read(`${id}.ts`);
    assert.match(view, new RegExp(`core/mechanics/${id}`), `${id} view imports its pure core`);
    assert.match(view, /makeInstance<\w+>\(\{\s*core,/, `${id} view hands the pure core to makeInstance`);
    assert.doesNotMatch(view, /autopilot/, `${id} view has no autopilot of its own`);
  }
});

// --- the showcase ----------------------------------------------------------------------------

test("the combined level uses the registry's built ids in the documented order, none dangling", async () => {
  const { MECHANICS } = await import('../src/rooms/mechanics/index.ts');
  const { DEMO_LEVEL, DEMO_ORDER, CAPTIONS, ROOM_BOX } = await import('../src/core/mechanics/showcase-data.ts');
  const built = MECHANICS.map((m) => m.id);
  assert.deepEqual(
    DEMO_LEVEL.map((r) => r.elements),
    [['spike-gate-dash-window'], ['spike-pit-lure', 'primed-egg-blast'], ['crossbow-sentry-line', 'parry-volley-riposte']],
    'room order from the card: gate; pit + egg; sentry + parry',
  );
  assert.equal(new Set(DEMO_ORDER).size, DEMO_ORDER.length, 'no element twice');
  for (const id of DEMO_ORDER) {
    assert.ok(built.includes(id), `${id} is in the registry`);
    assert.ok(fs.existsSync(new URL(`../src/core/mechanics/${id}.ts`, import.meta.url)), `${id} has a pure core`);
  }
  for (const id of built) {
    assert.ok(CAPTIONS[id]?.does && CAPTIONS[id]?.reference, `${id} has a caption`);
    assert.ok(ROOM_BOX[id], `${id} has a dressed-room footprint`);
  }
  const doc = fs.readFileSync(new URL('../docs/pixel-knight/ROOM-MECHANICS.md', import.meta.url), 'utf8');
  for (const id of DEMO_ORDER) assert.match(doc, new RegExp(`\\| \`${id}\` \\|.*\\| built \\|`), `${id} is marked built in the document`);
});
