// Room mechanics in the real game (card #148). Run:
//   node --experimental-strip-types --test tests/pk-148-room-mechanics.test.mjs
//
// The data plan (src/content/roommechanics.ts) puts all eight built elements into five standard rooms;
// src/rooms/mechanics/install.ts builds them in buildRoom and ticks them from updateRoomProps, reusing
// room.lavaZones for damage. These tests boot the real game headless (bootGame).
// The five verb-driven elements (egg, saw climb, grapple rings, parry volley, barrel) read the knight through
// src/rooms/mechanics/verbs.ts; each has a "fires with the verb, does nothing without it" test below.
//
// Mutations that turn this red: name a planned id in ROOM_MECHANICS (dangling), push a hazard box
// while the plate is only armed (the "no damage outside hazard frames" test), stop removing last
// frame's boxes from lavaZones (the zone-count test), or make an element ignore its verb (the five element tests).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame, harnessImport } from './harness/game.mjs';

const { ROOM_MECHANICS, planFor, placementCore, placementReserve } = await import('../src/content/roommechanics.ts');
const { MECHANICS, PLANNED } = await harnessImport('../../src/rooms/mechanics/index.ts');
const { LIVE_ELEMENTS } = await harnessImport('../../src/rooms/mechanics/install.ts');
const { AREAS } = await harnessImport('../../src/region.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const { PLATE, FUSE_FRAMES } = await import('../src/core/mechanics/spike-pit-lure.ts');

const built = new Set(MECHANICS.map((m) => m.id));

/** Boot, start a run, and stand in `area`. Returns the live room, player and helpers. */
async function enter(area, { query = '', seed = 'M148-' + area } = {}) {
  const h = await bootGame({ query });
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport(area, 0, 0);
  h.step(2);
  await h.clearScreens();
  h.step(2);
  const room = () => h.called('updateRoomProps').at(-1).args[0];
  const player = h.called('updatePlayer').at(-1).args[0];
  return { h, room, player };
}

const worldOf = (p) => ({ x: p.x, z: p.z });
const vitals = (h) => { const s = h.pk.snap().player; return s.hp + (s.shield ?? 0); };

const NEW_FIVE = ['primed-egg-blast', 'saw-corridor-climb', 'grapple-ring-chain', 'parry-volley-riposte', 'barrel-on-plate'];

test('every built element has a live adapter, and exactly the planned two of the five verb elements are placed', () => {
  // Four built elements are gallery-only on purpose (card #148 round 2): a core, a view and tests, no install.ts adapter.
  const galleryOnly = ['bash-launch-off-projectile', 'riposte-deathblow-duel', 'grapple-pull-block-bridge', 'rubble-pillar-drop'];
  for (const id of galleryOnly) {
    assert.ok(MECHANICS.some((m) => m.id === id), `${id} is built`);
    assert.ok(![...LIVE_ELEMENTS].includes(id), `${id} is gallery-only, not live`);
  }
  assert.deepEqual([...LIVE_ELEMENTS].sort(), MECHANICS.map((m) => m.id).filter((id) => !galleryOnly.includes(id)).sort(), 'live adapters = built elements minus the gallery-only four');
  const placed = new Set(ROOM_MECHANICS.flatMap((p) => p.placements.map((e) => e.element)));
  // Card #151: assert the exact set, not a bound — a lower bound can always be satisfied by deleting work.
  // Placed: the egg (forge, cinder-foundry) and the volley (cinder-cache). Deliberately not placed:
  // grapple-ring-chain (the saltglass-cache band was dropped by owner decision 2026-12-06), saw-corridor-climb
  // and barrel-on-plate (no honest host room in the 26 as built). If a placement is added or removed, this
  // list changes on purpose and a reviewer sees it.
  assert.deepEqual(
    NEW_FIVE.filter((id) => placed.has(id)).sort(),
    ['parry-volley-riposte', 'primed-egg-blast'],
    'the five verb elements that are placed, exactly',
  );
});

test('install throws only on a genuinely unknown element id', async () => {
  const { installRoomMechanics, emptyMechanics } = await harnessImport('../../src/rooms/mechanics/install.ts');
  const { Group } = await import('three/webgpu');
  await bootGame(); // installs the DOM (location) the ?mech switch reads
  const fake = () => ({ group: new Group(), solids: [], lavaZones: [], enemies: [], props: [], mechanics: emptyMechanics() });
  ROOM_MECHANICS.push({ area: 'zz-unknown', placements: [{ element: 'no-such-element', x: 0, z: 0 }] });
  ROOM_MECHANICS.push({ area: 'zz-known', placements: NEW_FIVE.map((element, k) => ({ element, x: k * 3, z: 0 })) });
  try {
    assert.throws(() => installRoomMechanics(null, fake(), 'zz-unknown'), /no-such-element .* no live adapter/);
    const room = fake();
    installRoomMechanics(null, room, 'zz-known');
    assert.deepEqual(room.mechanics.list.map((m) => m.id), NEW_FIVE, 'all five build without a bank');
  } finally {
    ROOM_MECHANICS.splice(ROOM_MECHANICS.findIndex((p) => p.area === 'zz-unknown'), 1);
    ROOM_MECHANICS.splice(ROOM_MECHANICS.findIndex((p) => p.area === 'zz-known'), 1);
  }
});

test('every id in ROOM_MECHANICS is a built, live element in a standard room', () => {
  assert.equal(ROOM_MECHANICS.length, 8, 'card #151: eight rooms (saltglass-cache is held back, see ROOM-MECHANICS.md)');
  assert.equal(ROOM_MECHANICS.reduce((n, p) => n + p.placements.length, 0), 9, 'nine placements');
  for (const dropped of ['cloister', 'ossuary-memorial']) assert.equal(planFor(dropped), undefined, `${dropped} has no placement`);
  const arenaAreas = new Set(SET_PIECES.map((p) => p.area));
  for (const plan of ROOM_MECHANICS) {
    const area = AREAS.find((a) => a.id === plan.area);
    assert.ok(area, `${plan.area} is an area`);
    assert.notEqual(area.kind, 'boss', `${plan.area} is not a boss room`);
    assert.ok(!arenaAreas.has(plan.area), `${plan.area} holds no arena`);
    assert.ok(plan.placements.length >= 1 && plan.placements.length <= 3, `${plan.area}: one to three placements`);
    for (const p of plan.placements) {
      assert.ok(built.has(p.element), `${p.element} (${plan.area}) is built, not dangling`);
      assert.ok(!PLANNED.includes(p.element), `${p.element} (${plan.area}) is not a planned-only id`);
      assert.ok(LIVE_ELEMENTS.includes(p.element), `${p.element} (${plan.area}) has a live adapter`);
    }
  }
});

test('a planned room builds one instance per placement; ?mech=0 builds none', async () => {
  for (const plan of ROOM_MECHANICS) {
    const on = await enter(plan.area);
    const list = on.room().mechanics.list;
    assert.equal(list.length, plan.placements.length, `${plan.area}: instances`);
    assert.deepEqual(list.map((m) => m.id), plan.placements.map((p) => p.element), `${plan.area}: ids in order`);
    const off = await enter(plan.area, { query: 'mech=0' });
    assert.equal(off.room().mechanics.list.length, 0, `${plan.area}: ?mech=0`);
    assert.equal(off.room().lavaZones.length, on.room().lavaZones.length - on.room().mechanics.list.reduce((n, m) => n + m.pushed.length, 0), `${plan.area}: no stray boxes`);
  }
});

test('an unplanned room gets no elements', async () => {
  for (const area of ['cloister', 'ossuary-memorial', 'ossuary-cache']) {
    const { room } = await enter(area);
    assert.equal(room().mechanics.list.length, 0, area);
  }
});

test('the spike pit hurts a foe standing on the plate and not one two metres away', async () => {
  const { h, room, player } = await enter('courtyard');
  const pit = room().mechanics.list.find((m) => m.id === 'spike-pit-lure');
  assert.ok(pit, 'courtyard has a pit');
  const foes = room().enemies.filter((e) => e.alive && e.kind !== 'wisp' && e.kind !== 'gargoyle').slice(0, 2);
  assert.equal(foes.length, 2, 'two ordinary foes to test with');
  const [onPlate, away] = foes;
  const start = { on: onPlate.hp, away: away.hp };
  for (let i = 0; i < FUSE_FRAMES + 60; i++) {
    player.x = 0; player.z = 0; // the knight stays out of it
    onPlate.x = pit.x + PLATE.x; onPlate.z = pit.z + PLATE.z;
    away.x = pit.x + PLATE.x + 2; away.z = pit.z + PLATE.z;
    h.step(1);
  }
  assert.ok(onPlate.hp < start.on, `foe on the plate lost hp (${start.on} -> ${onPlate.hp})`);
  assert.equal(away.hp, start.away, 'foe two metres away is untouched');
});

test('no element damages the knight outside its hazard frames', async () => {
  for (const plan of ROOM_MECHANICS) {
    for (const p of plan.placements) {
      const { h, room, player } = await enter(plan.area);
      h.e2e.defeatAll();
      h.step(2);
      // Let the room settle with the knight at his spawn: a foe that spawns on a plate (bell-cache's mites) arms it at
      // entry, and the plate rearms 180 frames after it fires, so the fuse below starts from an idle plate.
      for (let i = 0; i < 300; i++) { player.x = room().spawnX; player.z = room().spawnZ; h.step(1); }
      // Stand where the element is most dangerous: its origin, one metre in for a lane.
      const at = p.element === 'crossbow-sentry-line' ? { x: p.x + 2, z: p.z } : { x: p.x, z: p.z };
      let last = vitals(h);
      let hazardSeen = false;
      let armedFrames = 0;
      let hurt = 0;
      for (let i = 0; i < 420; i++) {
        player.x = at.x; player.z = at.z;
        h.step(1);
        // Standing in a live hazard long enough ends the run's room (the knight falls and respawns elsewhere): stop there.
        if (h.e2e.state().area !== plan.area) { assert.ok(hazardSeen, `${plan.area}/${p.element}: left the room with no hazard ever pushed`); break; }
        const m = room().mechanics.list.find((e) => e.id === p.element && e.x === p.x && e.z === p.z);
        assert.ok(m, `${plan.area}/${p.element}: instance present at frame ${i}`);
        const hazard = m.pushed.length > 0;
        const now = vitals(h);
        // The game checks lava at the start of its frame, against the boxes pushed the frame before.
        if (hazard) hazardSeen = true;
        if (now < last) hurt++;
        if (now < last) assert.ok(hazardSeen, `${plan.area}/${p.element}: hurt at frame ${i} with no hazard box ever pushed`);
        if (p.element === 'spike-pit-lure' && !hazardSeen) { armedFrames++; assert.equal(now, last, `${plan.area}: plate only armed, no damage (frame ${i})`); }
        last = now;
      }
      if (p.element === 'spike-pit-lure') {
        assert.ok(armedFrames >= FUSE_FRAMES - 2, `${plan.area}: the fuse ran before any box appeared (${armedFrames} armed frames, left room: ${h.e2e.state().area !== plan.area})`);
        assert.ok(hurt >= 1, `${plan.area}: the fired spikes do hurt a knight left on the plate`);
      }
    }
  }
});

test('hazard boxes come out of lavaZones again: the list does not grow', async () => {
  const { h, room, player } = await enter('crypt');
  h.e2e.defeatAll();
  const sizes = [];
  for (let i = 0; i < 600; i++) { player.x = 0; player.z = 0; h.step(1); sizes.push(room().lavaZones.length); }
  const base = room().lavaZones.length - room().mechanics.list.reduce((n, m) => n + m.pushed.length, 0);
  assert.ok(Math.max(...sizes) <= base + 4, `lavaZones stayed bounded (max ${Math.max(...sizes)}, base ${base})`);
  assert.ok(Math.max(...sizes) > base, 'and at least one box appeared (the sentry fires on its metronome)');
});

// ---------------------------------------------------------------------------------------------------------------
// The five verb-driven elements. Helpers: stand the knight, press a pad button the way a player would, read the
// element through its `live.debug()` and through what the GAME did (hp, room.lavaZones, room.solids).
// All five placements are quarter-turn 0, so a local offset is a plain world offset.

const { sampleVerbs, newLatch } = await harnessImport('../../src/rooms/mechanics/verbs.ts');
const Egg = await import('../src/core/mechanics/primed-egg-blast.ts');
const Saw = await import('../src/core/mechanics/saw-corridor-climb.ts');
const Volley = await import('../src/core/mechanics/parry-volley-riposte.ts');

const inst = (room, id) => room().mechanics.list.find((m) => m.id === id);
const dbg = (m) => m.live.debug();
const at = (m, lx, lz) => ({ x: m.x + lx, z: m.z + lz });
const padWith = (...buttons) => { const pad = { buttons: Array(17).fill(false), axes: [0, 0, 0, 0] }; for (const b of buttons) pad.buttons[b] = true; return pad; };
const PAD = { confirm: 0, grapple: 2, javelin: 3, attack: 7 };

/** A room with no foes, optionally with verbs the run has unlocked. */
async function ready(area, verbs = []) {
  const e = await enter(area);
  e.h.e2e.defeatAll();
  for (const v of verbs) assert.ok(e.h.e2e.grant(v), `${v} granted`);
  e.h.step(2);
  return e;
}
/** `ready`, in a room that has no plan of its own, with `placements` added to the plan for the length of the build. */
async function hosted(area, placements, verbs = []) {
  const plan = { area, placements };
  ROOM_MECHANICS.push(plan);
  try { return await ready(area, verbs); } finally { ROOM_MECHANICS.splice(ROOM_MECHANICS.indexOf(plan), 1); }
}
const stand = (player, p, face) => { player.x = p.x; player.z = p.z; if (face) { player.facingX = face[0]; player.facingZ = face[1]; } };

test('verbs.ts derives each verb from the Player field it names', () => {
  const live = (held, verbs = []) => ({ input: { actionDown: (a) => held.has(a) }, verbs: { has: (v) => verbs.includes(v) } });
  const base = { x: 0, z: 0, facingX: 1, facingZ: 0, state: 'idle', cue: null, javelinCd: 0, javelinMaxCd: 1.85, hookT: 0, riposteT: 0 };
  const sample = (p, l, latch = newLatch()) => sampleVerbs(latch, { ...base, ...p }, l);
  assert.equal(sample({ state: 'dodge' }).dashing, true);
  assert.equal(sample({}).dashing, false);
  const swing = sample({ state: 'attack' });
  assert.deepEqual([swing.attacking, swing.parrying, swing.riposting], [true, true, false]);
  const rip = sample({ riposteT: 0.2 });
  assert.deepEqual([rip.attacking, rip.parrying, rip.riposting], [false, true, true]);
  assert.equal(sample({ hookT: 0.5 }).hooking, true);
  assert.equal(sample({ cue: 'javelin' }).throwing, true);
  assert.equal(sample({ cue: 'swing' }).throwing, false);
  const latch = newLatch();
  assert.equal(sampleVerbs(latch, base, undefined).throwing, false);
  assert.equal(sampleVerbs(latch, { ...base, javelinCd: 1.85 }, undefined).throwing, true, 'a fresh javelin cooldown is a throw');
  assert.equal(sampleVerbs(latch, { ...base, javelinCd: 1.7 }, undefined).throwing, false, 'a cooling cooldown is not');
  // Edge verbs fire once per press, and the unlock gates them.
  const l2 = newLatch();
  const held = new Set(['confirm', 'grapple']);
  const first = sampleVerbs(l2, base, live(held, ['climb', 'grapple']));
  const second = sampleVerbs(l2, base, live(held, ['climb', 'grapple']));
  assert.deepEqual([first.interact, first.climbing, first.hookCast], [true, true, true]);
  assert.deepEqual([second.interact, second.climbing, second.hookCast], [false, false, false], 'held is not a new press');
  const none = sampleVerbs(newLatch(), base, live(held, []));
  assert.deepEqual([none.interact, none.climbing, none.hookCast], [true, false, false], 'no climb/grapple verb, no climb/hook');
  const aimed = sample({ facingX: 0.6, facingZ: -0.8 });
  assert.deepEqual([aimed.ax, aimed.az], [0.6, -0.8], 'aim is the facing');
});

test('primed-egg-blast: a real javelin primes it, no javelin does not, the blast burns a foe on it', async () => {
  // No throw: the egg stays idle with the knight standing right there.
  const quiet = await ready('cinder-foundry');
  const qm = inst(quiet.room, 'primed-egg-blast');
  for (let i = 0; i < 100; i++) { stand(quiet.player, at(qm, 2, 0), [-1, 0]); quiet.h.step(1); }
  assert.equal(dbg(qm).mode, 'idle', 'no javelin, no prime');
  assert.equal(qm.pushed.length, 0);

  // Javelin: prime, fuse, blast, regrow. Foes are parked far away until the fuse is running.
  const { h, room, player } = await enter('cinder-foundry');
  const m = inst(room, 'primed-egg-blast');
  const foes = room().enemies.filter((e) => e.alive && e.kind !== 'wisp' && e.kind !== 'gargoyle').slice(0, 2);
  assert.equal(foes.length, 2, 'two ordinary foes');
  const [onEgg, far] = foes;
  const hp0 = { on: onEgg.hp, far: far.hp };
  const park = () => { for (const f of room().enemies) if (f.alive) { f.x = 9; f.z = 8; f.invuln = 0; } };
  const knight = { x: m.x - 5, z: m.z };
  for (let i = 0; i < 4; i++) { park(); stand(player, knight, [1, 0]); h.step(1); }
  h.press(PAD.javelin, 2);
  let primed = false;
  for (let i = 0; i < 40 && !primed; i++) { park(); stand(player, knight, [1, 0]); h.step(1); primed = dbg(m).mode === 'primed'; }
  assert.ok(primed, 'the javelin reached the egg and primed it');
  let burst = false;
  let hurtKnight = false;
  const v0 = vitals(h);
  for (let i = 0; i < Egg.FUSE_FRAMES + 30; i++) {
    park();
    if (dbg(m).mode === 'primed' || m.pushed.length > 0) { onEgg.x = m.x; onEgg.z = m.z; }
    stand(player, knight, [1, 0]);
    h.step(1);
    if (m.pushed.length > 0) burst = true;
    if (vitals(h) < v0) hurtKnight = true;
  }
  assert.ok(burst, 'the blast was a box in lavaZones');
  assert.ok(onEgg.hp < hp0.on || !onEgg.alive, `the foe on the egg was burned (${hp0.on} -> ${onEgg.hp})`);
  assert.equal(far.hp, hp0.far, 'a foe far away is untouched');
  assert.equal(hurtKnight, false, 'the knight five metres off is outside the blast');
  assert.equal(dbg(m).mode, 'regrowing');
  for (let i = 0; i < Egg.REGROW_FRAMES + 10; i++) { park(); stand(player, knight, [1, 0]); h.step(1); }
  assert.equal(dbg(m).mode, 'idle', 'it regrows and can be used again');
});

test('saw-corridor-climb: Rook Climb + interact hops a cliff; no verb or no press does not; a hop in a saw phase burns', async () => {
  const hop = async ({ verbs, press, frame }) => {
    // The saw climb is no longer in the level plan (card #151): host it in a room with no placement, at its old spot.
    const { h, room, player } = await hosted('ossuary-memorial', [{ element: 'saw-corridor-climb', x: 7, z: 6.5 }], verbs);
    const m = inst(room, 'saw-corridor-climb');
    const from = at(m, 0, 3.6);
    m.frame = frame;
    stand(player, from, [0, -1]);
    h.step(2);
    const v0 = vitals(h);
    if (press) h.pk.injectPad(padWith(PAD.confirm));
    for (let i = 0; i < Saw.CLIMB_FRAMES + 12; i++) {
      if (i === 3) h.pk.injectPad(padWith());
      // Until the hop has started (and when nothing should move him) the knight holds his spot.
      if (!press && i > 0) stand(player, from, [0, -1]);
      h.step(1);
    }
    h.pk.injectPad(padWith());
    return { player, from, lost: v0 - vitals(h) };
  };
  const frames = [...Array(Saw.SAW_CYCLE).keys()];
  const quiet = frames.find((f) => Saw.climbIsSafe(0, f));
  const danger = frames.find((f) => [...Array(Saw.CLIMB_FRAMES + 8).keys()].every((j) => Saw.sawDanger(0, f + j)));
  assert.ok(quiet !== undefined && danger !== undefined, 'the core has both a quiet and a dangerous window');
  const ok = await hop({ verbs: ['climb'], press: true, frame: quiet });
  assert.ok(ok.player.z < ok.from.z - 3, `hopped across the cliff (z ${ok.from.z} -> ${ok.player.z.toFixed(2)})`);
  assert.equal(ok.lost, 0, 'a hop inside the quiet window costs nothing');
  const hurt = await hop({ verbs: ['climb'], press: true, frame: danger });
  assert.ok(hurt.player.z < hurt.from.z - 3, 'the hop still completes');
  assert.ok(hurt.lost >= 1, 'a hop inside the saw phase burns through the lava rule');
  const noVerb = await hop({ verbs: [], press: true, frame: quiet });
  assert.ok(Math.abs(noVerb.player.z - noVerb.from.z) < 0.5, 'without the climb verb the cliff holds');
  const noPress = await hop({ verbs: ['climb'], press: false, frame: quiet });
  assert.ok(Math.abs(noPress.player.z - noPress.from.z) < 0.5, 'with the verb but no press, no hop');
});

test('grapple-ring-chain: the Hook zips the knight to a live ring, the band is safe while he hangs, and burns when the ring expires', async () => {
  const run = async ({ verbs, press }) => {
    // The ring chain's level-plan home (saltglass-cache) is held back (card #151): host it in the cloister at its old spot.
    const { h, room, player } = await hosted('cloister', [{ element: 'grapple-ring-chain', x: 8, z: 8.5 }], verbs);
    const m = inst(room, 'grapple-ring-chain');
    const start = at(m, -4.7, 0);
    m.frame = 10; // ring 0 live (frames 0-149), ring 1 not yet (from 90)
    stand(player, start, [1, 0]);
    h.step(2);
    if (press) h.pk.injectPad(padWith(PAD.grapple));
    h.step(2);
    h.pk.injectPad(padWith());
    const trail = { mode: [], hp: [] };
    const v0 = vitals(h);
    for (let i = 0; i < 200; i++) {
      // Without a zip the knight just stays on his bank.
      if (!press || dbg(m).mode === 'ground' && i < 5) stand(player, start, [1, 0]);
      h.step(1);
      trail.mode.push(dbg(m).mode);
      trail.hp.push(v0 - vitals(h));
    }
    return { m, player, trail };
  };
  const hooked = await run({ verbs: ['grapple'], press: true });
  const ring0 = at(hooked.m, -1.2, 0.6);
  assert.ok(hooked.trail.mode.includes('hanging'), `zipped and hung (${[...new Set(hooked.trail.mode)]})`);
  const hangIdx = hooked.trail.mode.indexOf('hanging');
  assert.equal(hooked.trail.hp[hangIdx + 20], 0, 'no burn while hanging over the band');
  assert.ok(hooked.trail.mode.indexOf('ground', hangIdx) > hangIdx, 'the ring expired under him');
  assert.ok(hooked.trail.hp.at(-1) >= 1, 'then the band burned him through the lava rule');
  assert.ok(Math.hypot(hooked.player.x - ring0.x, hooked.player.z - ring0.z) < 4, 'he ended near the ring, not on the start bank');
  const noVerb = await run({ verbs: [], press: true });
  assert.ok(noVerb.trail.mode.every((s) => s === 'ground'), 'no grapple verb, no zip');
  const noPress = await run({ verbs: ['grapple'], press: false });
  assert.ok(noPress.trail.mode.every((s) => s === 'ground'), 'no press, no zip');
});

test('parry-volley-riposte: unguarded bolts burn, a riposte window or a swing deflects them, the last deflect staggers, a strike disarms', async () => {
  const setup = async () => {
    const e = await ready('cinder-cache');
    const m = inst(e.room, 'parry-volley-riposte');
    const spot = at(m, -1, 0);
    m.frame = 55; // the first bolt leaves on frame 60
    return { ...e, m, spot };
  };
  // Unguarded.
  const a = await setup();
  const v0 = vitals(a.h);
  for (let i = 0; i < 60; i++) { stand(a.player, a.spot, [1, 0]); a.h.step(1); }
  assert.ok(dbg(a.m).hits >= 1, 'a bolt reached the knight');
  assert.ok(vitals(a.h) < v0, 'and burned him through lavaZones');
  assert.equal(dbg(a.m).deflected, 0);
  // Guarded by the riposte window (Player.riposteT, which castRiposte sets): three deflects, stagger, then the riposte.
  const b = await setup();
  const v1 = vitals(b.h);
  let staggered = false;
  for (let i = 0; i < 200 && !staggered; i++) { stand(b.player, b.spot, [1, 0]); b.player.riposteT = 0.5; b.h.step(1); staggered = dbg(b.m).stagger > 0; }
  assert.equal(dbg(b.m).hits, 0, 'nothing got through');
  assert.equal(dbg(b.m).deflected, Volley.VOLLEY_BOLTS);
  assert.ok(staggered, 'deflecting the last bolt staggered the turret');
  assert.equal(vitals(b.h), v1, 'and the knight took nothing');
  stand(b.player, at(b.m, 2.7, 0), [1, 0]);
  b.h.step(1);
  b.h.press(PAD.attack, 2);
  assert.ok(dbg(b.m).disarm > 0 && dbg(b.m).stagger === 0, 'a swing in reach of the staggered turret is the riposte: it goes quiet');
  // Guarded by a plain swing while facing the turret (the game's own deflect rule).
  const swingRun = async (face) => {
    const s = await setup();
    for (let i = 0; i < 70; i++) { stand(s.player, s.spot, face); s.h.pk.injectPad(padWith(...(i % 14 < 3 ? [PAD.attack] : []))); s.h.step(1); }
    s.h.pk.injectPad(padWith());
    return dbg(s.m);
  };
  assert.ok((await swingRun([1, 0])).deflected >= 1, 'a swing facing the turret deflected a bolt');
  assert.equal((await swingRun([-1, 0])).deflected, 0, 'a swing facing away from the turret deflects nothing');
});

test('barrel-on-plate: interact lifts and sets down, the plate opens the door, a hazard tile loses it', async () => {
  // The barrel is no longer in the level plan (card #151): host it in a room with no placement, at its old spot.
  const { h, room, player } = await hosted('cloister', [{ element: 'barrel-on-plate', x: -9, z: -6 }]);
  const m = inst(room, 'barrel-on-plate');
  const solids0 = room().solids.length;
  const barrelAt = at(m, -3.2, 0.5);
  // Far away: a press lifts nothing.
  stand(player, at(m, -3.2, 4), [1, 0]);
  h.step(2);
  h.press(PAD.confirm, 2);
  assert.equal(dbg(m).carrying, false, 'out of reach, nothing lifted');
  // In reach, no press: nothing. With the press: lifted and it follows the knight.
  stand(player, { x: barrelAt.x + 0.4, z: barrelAt.z }, [1, 0]);
  h.step(3);
  assert.equal(dbg(m).carrying, false, 'no press, no lift');
  h.press(PAD.confirm, 2);
  assert.equal(dbg(m).carrying, true, 'lifted');
  stand(player, at(m, 0.5, -0.5), [1, 0]);
  h.step(3);
  assert.ok(Math.hypot(dbg(m).bx - 0.5, dbg(m).bz + 0.5) < 0.3, 'the barrel travels with the knight');
  // Set down on the plate (0.9 m ahead of x 2.4 is the plate centre): the door leaves room.solids.
  assert.equal(dbg(m).open, false);
  stand(player, at(m, 2.4, 0.5), [1, 0]);
  h.step(3);
  h.press(PAD.confirm, 2);
  assert.equal(dbg(m).carrying, false, 'set down');
  assert.equal(dbg(m).open, true, 'the plate is weighted: door open');
  assert.equal(room().solids.length, solids0 - 1, 'the door solid is out of room.solids');
  // Lift it off again: the door shuts.
  stand(player, at(m, 2.6, 0.5), [1, 0]);
  h.step(3);
  h.press(PAD.confirm, 2);
  assert.equal(dbg(m).open, false);
  assert.equal(room().solids.length, solids0, 'and the door solid is back');
  // Set down on a hazard tile (tile x -1..0, z 1..2 burns): lost, no weight.
  stand(player, at(m, -0.5, 0.5), [0, 1]);
  h.step(3);
  h.press(PAD.confirm, 2);
  assert.equal(dbg(m).carrying, false);
  assert.equal(dbg(m).lost, true, 'dropped on a hazard tile: lost');
  assert.equal(dbg(m).open, false);
});

// ---------------------------------------------------------------------------------------------------------------
// Card #151: the placement audit, and the rebuilt geometry the plan stands on.

// Boxes that only touch (a plate edge on a spur end) do not overlap; 1e-6 absorbs float error in the room's wall maths.
const hits = (a, b, pad = 0) => a.minX - pad < b.maxX - 1e-6 && a.maxX + pad > b.minX + 1e-6 && a.minZ - pad < b.maxZ - 1e-6 && a.maxZ + pad > b.minZ + 1e-6;
const hitsPoint = (b, x, z, pad = 0) => x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad;

test('placement audit: every placement clears the spawn, every exit pad, room.solids, room.lavaZones and the centre', async () => {
  let checked = 0;
  for (const plan of ROOM_MECHANICS) {
    const { room } = await enter(plan.area);
    const r = room();
    const own = new Set(r.mechanics.list.flatMap((m) => m.pushed));
    const lava = r.lavaZones.filter((z) => !own.has(z));
    for (const p of plan.placements) {
      const tag = `${plan.area}/${p.element}@(${p.x},${p.z})`;
      for (const core of placementCore(p)) {
        assert.ok(!hitsPoint(core, r.spawnX, r.spawnZ, 0.5), `${tag}: clear of the spawn (${r.spawnX}, ${r.spawnZ})`);
        for (const ex of r.exits) assert.ok(!hitsPoint(core, ex.x, ex.z, 1.0), `${tag}: clear of the ${ex.dir} exit pad (${ex.x}, ${ex.z})`);
        assert.ok(!hitsPoint(core, 0, 0, 0.5), `${tag}: clear of the room centre`);
        for (const s of r.solids) assert.ok(!hits(core, s), `${tag}: clear of solid ${JSON.stringify(s)}`);
        for (const z of lava) assert.ok(!hits(core, z), `${tag}: clear of lava ${JSON.stringify(z)}`);
        assert.ok(core.minX > r.bounds.minX && core.maxX < r.bounds.maxX && core.minZ > r.bounds.minZ && core.maxZ < r.bounds.maxZ, `${tag}: inside the walkable bounds`);
      }
      checked++;
    }
  }
  assert.equal(checked, 9);
});

test('scatter ordering: no seeded prop solid lands on a planned placement footprint, with or without ?mech=0', async () => {
  // Several seeds per room: one layout can miss a footprint by luck, which is how the unreserved scatter went unnoticed.
  const seeds = Array.from({ length: 10 }, (_, i) => `M151-scatter-${i}`);
  for (const query of ['', 'mech=0']) {
    for (const plan of ROOM_MECHANICS) {
      for (const seed of seeds) {
        const { room } = await enter(plan.area, { query, seed });
        for (const p of plan.placements) {
          const foot = placementReserve(p);
          for (const s of room().propLayer.solids) assert.ok(!hits(foot, s), `${plan.area}/${p.element} ${query} ${seed}: a scattered prop solid sits on its footprint`);
        }
      }
    }
  }
});

test('sunken-cache bulkhead and bell-cache spurs leave exactly one 2.4 m throat at x 0, holding the pit plate', async () => {
  const spur = (s) => s.maxZ - s.minZ > 1.1 && s.maxZ - s.minZ < 1.3 && s.maxX - s.minX > 3;
  for (const [area, z] of [['sunken-cache', 2.2], ['bell-cache', -3.2]]) {
    const { room } = await enter(area);
    const walls = room().solids.filter((s) => spur(s) && s.minZ < z && s.maxZ > z);
    assert.equal(walls.length, 2, `${area}: two spurs`);
    const [west, east] = walls.sort((a, b) => a.minX - b.minX);
    assert.ok(Math.abs(west.maxX + 1.2) < 1e-6 && Math.abs(east.minX - 1.2) < 1e-6, `${area}: throat from x -1.2 to 1.2`);
    assert.ok(!room().solids.some((s) => hitsPoint(s, 0, z)), `${area}: nothing blocks the throat`);
    const pit = room().mechanics.list.find((m) => m.id === 'spike-pit-lure');
    assert.ok(pit && pit.x === 0 && pit.z === z, `${area}: the plate is in the throat`);
  }
  // Other rooms of the same kind build no such wall.
  for (const area of ['crypt', 'courtyard']) {
    const { room } = await enter(area);
    assert.ok(!room().solids.some(spur), `${area}: no spur`);
  }
});

test('ossuary-cache: no placement, and the squad nudge that was written for it is gone (card #151)', async () => {
  // The nudge (hexer west, chanter east, off the x 0 exit column) was written to unblock a future element and then
  // measured: with it the room stopped clearing on seed FL-2 (6.02 s -> no clear, three guards left alive at their
  // spawn points, identical on repeat). It was reverted rather than shipped, so this test pins the revert: no
  // placement in the room, and no nudge table entry that could silently come back.
  const { planFor } = await import('../src/content/roommechanics.ts');
  assert.equal(planFor('ossuary-cache'), undefined, 'ossuary-cache carries no placement');
  const { ROOM_SPAWN_NUDGE, SQUAD_SPAWN_NUDGE } = await import('../src/roomplan.ts');
  assert.equal(ROOM_SPAWN_NUDGE['ossuary-cache'], undefined, 'no room nudge for ossuary-cache');
  assert.equal(SQUAD_SPAWN_NUDGE['ossuary-cache'], undefined, 'no squad nudge for ossuary-cache');
  const { room } = await enter('ossuary-cache');
  const foes = room().enemies.filter((e) => e.alive);
  assert.ok(foes.length >= 4, `the room still spawns its squad (${foes.length} foes)`);
  for (const kind of ['chanter', 'hexer']) assert.equal(foes.filter((e) => e.kind === kind).length, 1, `${kind} is present`);
});
