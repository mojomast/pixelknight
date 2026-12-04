// Room mechanics in the real game (card #148). Run:
//   node --experimental-strip-types --test tests/pk-148-room-mechanics.test.mjs
//
// The data plan (src/content/roommechanics.ts) puts built elements into four short standard rooms;
// src/rooms/mechanics/install.ts builds them in buildRoom and ticks them from updateRoomProps, reusing
// room.lavaZones for damage. These tests boot the real game headless (bootGame).
//
// Mutations that turn this red: name a planned id in ROOM_MECHANICS (dangling), push a hazard box
// while the plate is only armed (the "no damage outside hazard frames" test), or stop removing last
// frame's boxes from lavaZones (the zone-count test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame, harnessImport } from './harness/game.mjs';

const { ROOM_MECHANICS } = await import('../src/content/roommechanics.ts');
const { MECHANICS, PLANNED } = await harnessImport('../../src/rooms/mechanics/index.ts');
const { LIVE_ELEMENTS } = await harnessImport('../../src/rooms/mechanics/install.ts');
const { AREAS } = await harnessImport('../../src/region.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const { PLATE, FUSE_FRAMES } = await import('../src/core/mechanics/spike-pit-lure.ts');

const built = new Set(MECHANICS.map((m) => m.id));

/** Boot, start a run, and stand in `area`. Returns the live room, player and helpers. */
async function enter(area, { query = '' } = {}) {
  const h = await bootGame({ query });
  h.game.startRun('M148-' + area);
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

test('every id in ROOM_MECHANICS is a built, live element in a standard room', () => {
  assert.equal(ROOM_MECHANICS.length, 4);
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
  const { room } = await enter('forge');
  assert.equal(room().mechanics.list.length, 0);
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
        assert.ok(armedFrames >= FUSE_FRAMES - 2, 'the fuse ran before any box appeared');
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
