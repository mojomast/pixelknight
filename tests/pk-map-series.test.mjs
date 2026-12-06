// The Salt Road map series (src/content/saltroad.ts, src/core/roomlayout.ts, src/rooms/authored.ts):
// every room meets the layout rules, the region is walkable in key order with its quest line, the
// structure follows the research in docs/pixel-knight/MAP-SERIES.md, foes that chase on sight never
// pin on the way to a door, and the real game builds every room with no foe inside a wall.
//   node --experimental-strip-types --test tests/pk-map-series.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const L = await import('../src/core/roomlayout.ts');
const SR = await import('../src/content/saltroad.ts');
const RG = await import('../src/content/regions.ts');
const R = await import('../src/region.ts');
const Q = await import('../src/quest.ts');
const C = await import('../src/collision.ts');
const ST = await import('../src/settings.ts');
const P = await import('../src/pacing.ts');
const { BESTIARY } = await import('../src/content/foes.ts');

const AREAS = SR.SALT_ROAD_AREAS;
const byId = new Map(AREAS.map((a) => [a.id, a]));
const needs = (a) => ({ dirs: a.links.map((l) => l.dir), kind: a.kind, rest: !!a.rest, grant: !!a.grant, shrine: !!a.shrine, secret: !!a.secret, squad: a.squad });
const layout = (id) => L.parseLayout(SR.SALT_ROAD_LAYOUTS[id]);
const RADIUS = Object.fromEntries(BESTIARY.map((f) => [f.kind, f.radius]));

test('MapSeries::test_every_room_meets_the_layout_rules', () => {
  assert.equal(AREAS.length, 19);
  assert.deepEqual(Object.keys(SR.SALT_ROAD_LAYOUTS).sort(), AREAS.map((a) => a.id).sort(), 'one layout per room');
  for (const a of AREAS) {
    const p = layout(a.id);
    assert.deepEqual(L.validateLayout(p, needs(a)), [], a.id);
    assert.equal(L.layoutFor(a.id), L.layoutFor(a.id), 'parsed once and cached');
  }
  assert.equal(L.layoutFor('courtyard'), null, 'Keep rooms stay box rooms');
});

test('MapSeries::test_validator_catches_the_mistakes_it_exists_for', () => {
  const a = byId.get('guardroom');
  const ok = SR.SALT_ROAD_LAYOUTS.guardroom;
  const bad = (mutate) => L.validateLayout(L.parseLayout(mutate(ok)), needs(a));
  assert.ok(bad((t) => t.replace('######NN######', '##############')).some((x) => /doors .* do not match/.test(x)), 'a missing door');
  assert.ok(bad((t) => t.replace('#............#', '#.:..........#')).some((x) => /squeeze/.test(x)), 'a one-tile squeeze');
  const tight = (t) => t.replace('#t..........t#\n', '#t.s........t#\n');
  assert.ok(bad(tight).some((x) => /too tight|arrival/.test(x)), 'a foe against the wall or in the doorway');
  assert.ok(bad((t) => t.replace('L', '.')).some((x) => /landmark/.test(x)), 'a missing landmark');
  const sealed = L.validateLayout(L.parseLayout(`
    ######NN######
    #t..........t#
    #.L..........#
    #......*.*...#
    ##############
    #..s...b..*..#
    #..*.........#
    W............#
    W............#
    #t..........t#
    ##############
  `), needs(a));
  assert.ok(sealed.some((x) => /cut off/.test(x)), 'a room split in two');
});

test('MapSeries::test_region_is_walkable_in_key_order', () => {
  const road = RG.REGIONS.saltroad;
  assert.equal(RG.DEFAULT_REGION, 'saltroad', 'new adventures start on the Salt Road');
  assert.deepEqual(R.auditReachability(road), [], 'every room reachable, no one-way doors, nothing leaves the region');
  assert.deepEqual(Q.auditQuests(road), [], 'the quest line is walkable in order');
  assert.deepEqual(R.auditReachability(RG.REGIONS.keep), [], 'the Keep is untouched');
  assert.deepEqual(Q.auditQuests(RG.REGIONS.keep), []);
  assert.equal(AREAS.filter((a) => a.boss).length, 1, 'one final boss');
  const cells = new Set(AREAS.map((a) => `${a.col},${a.row}`));
  assert.equal(cells.size, AREAS.length, 'one map cell per room');
  for (const a of AREAS) {
    assert.ok(a.col >= 0 && a.col <= 5 && a.row >= 0 && a.row <= 5, `${a.id} fits the shared 6×6 map and fog grid`);
    for (const link of a.links) {
      const to = byId.get(link.to);
      const [dc, dr] = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[link.dir];
      assert.deepEqual([to.col - a.col, to.row - a.row], [dc, dr], `${a.id} ${link.dir} → ${link.to} is the neighbouring cell`);
    }
  }
});

test('MapSeries::test_structure_follows_the_research', () => {
  const chapters = [1, 2, 3].map((c) => AREAS.filter((a) => SR.SALT_ROAD_CHAPTER[a.id] === c));
  const verbs = ['phase', 'climb', 'grapple'];
  chapters.forEach((rooms, i) => {
    assert.ok(rooms.length >= 5 && rooms.length <= 7, `chapter ${i + 1} is short: ${rooms.length} rooms`);
    // One key per chapter, used in the chapter that grants it (Boss Keys: the dungeon item).
    const grant = rooms.find((a) => a.grant);
    assert.equal(grant?.grant, verbs[i], `chapter ${i + 1} grants ${verbs[i]}`);
    assert.ok(rooms.some((a) => a.links.some((l) => l.gate === verbs[i])), `chapter ${i + 1} has a ${verbs[i]} gate`);
    assert.ok(rooms.some((a) => a.rest), `chapter ${i + 1} has a rest room`);
    assert.ok(new Set(rooms.map((a) => a.kind)).size >= 3, `chapter ${i + 1} mixes room kinds`);
  });
  // Small chambers early, larger later (Hades: chamber size follows the escalation).
  const fightArea = (rooms) => {
    const fights = rooms.filter((a) => !a.rest);
    return fights.reduce((s, a) => s + layout(a.id).cols * layout(a.id).rows, 0) / fights.length;
  };
  const sizes = chapters.map(fightArea);
  assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2], `fight rooms grow chapter by chapter: ${sizes.map((s) => s.toFixed(0)).join(' < ')}`);
  assert.ok(new Set(AREAS.map((a) => `${layout(a.id).cols}x${layout(a.id).rows}`)).size >= 8, 'rooms come in many sizes');
  // A loop that opens from the far side (Dark Souls shortcuts, Gungeon loops).
  assert.ok(AREAS.some((a) => a.links.some((l) => l.gate === 'shortcut' && l.opens)), 'a shortcut loop');
  // Rest before the exam: the boss room's neighbour is a rest room; every peak has a calm neighbour.
  const boss = AREAS.find((a) => a.boss);
  assert.ok(boss.links.some((l) => byId.get(l.to).rest), 'a rest room opens onto the boss');
  for (const a of AREAS) {
    if (a.intensity >= 0.7) assert.ok(a.links.some((l) => byId.get(l.to).intensity <= 0.4), `a calm room beside the peak ${a.id}`);
    if (a.rest) assert.ok(a.intensity <= 0.3, `${a.id} is calm`);
  }
  // A rising sawtooth along the quest line that ends on the climax.
  const seq = SR.SALT_ROAD_QUESTS.map((q) => byId.get(q.target).intensity);
  const half = Math.floor(seq.length / 2);
  const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
  assert.ok(avg(seq.slice(half)) > avg(seq.slice(0, half)));
  assert.equal(Math.max(...seq), seq.at(-1));
  for (const a of AREAS) assert.equal(P.intensityOf(a.id), a.intensity, 'pacing reads Salt Road intensity');
  for (const a of AREAS) assert.equal(P.isRestArea(a.id), !!a.rest);
});

function chase(p, from, r, to) {
  let x = from.x;
  let z = from.z;
  let still = 0;
  for (let i = 0; i < 3000; i++) {
    const dx = to.x - x;
    const dz = to.z - z;
    const d = Math.hypot(dx, dz);
    if (d < 0.9 + r) return true;
    // The game only chases with a clear line (lineClear in game.ts); losing it means wandering, not pinning.
    if (!C.lineClear(x, z, to.x, to.z, p.solids)) return true;
    const n = C.moveCircle(x, z, r, (dx / d) * 0.06, (dz / d) * 0.06, p.solids);
    still = Math.hypot(n.x - x, n.z - z) < 0.005 ? still + 1 : 0;
    x = n.x;
    z = n.z;
    if (still > 40) return false;
  }
  return false;
}

test('MapSeries::test_foes_that_chase_on_sight_never_pin_on_the_way_to_a_door', () => {
  let toArrivals = 0;
  let pinnedArrivals = 0;
  let sighted = 0;
  let pinned = 0;
  for (const a of AREAS) {
    const p = layout(a.id);
    const arrivals = [...Object.values(p.doors).map((d) => d.entry), ...(p.spots.start ? [p.spots.start] : [])];
    const tiles = [];
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      const q = { x: (c + 0.5) * L.TILE - p.halfW, z: (r + 0.5) * L.TILE - p.halfD };
      if (L.walkableAt(p, q) && p.grid[r][c] !== '^') tiles.push(q);
    }
    const starts = [
      ...p.foes.filter((f) => f.kind !== 'mite').map((f) => ({ x: f.x, z: f.z, r: RADIUS[f.kind] ?? 0.6 })),
      ...p.slots.map((s) => ({ ...s, r: 0.78 })),
    ];
    for (const s of starts) {
      for (const t of arrivals) {
        if (!C.lineClear(s.x, s.z, t.x, t.z, p.solids)) continue;
        toArrivals += 1;
        if (!chase(p, s, s.r, t)) pinnedArrivals += 1;
      }
      for (const t of tiles) {
        if (!C.lineClear(s.x, s.z, t.x, t.z, p.solids)) continue;
        sighted += 1;
        if (!chase(p, s, s.r, t)) pinned += 1;
      }
    }
  }
  assert.ok(toArrivals > 150, 'enough chases toward doors to mean something');
  assert.equal(pinnedArrivals, 0, 'no foe pins on its way to a door or the start');
  // Anywhere in a room, a body can still graze a table end and stop until the knight moves (the
  // engine slides one axis at a time). Measured 1.9% at this commit; this ceiling only ratchets down.
  assert.ok(pinned / sighted < 0.02, `grazing pins ${(100 * pinned / sighted).toFixed(2)}% of ${sighted} sighted chases`);
});

test('MapSeries::test_map_setting_defaults_to_the_salt_road', () => {
  assert.equal(ST.defaultSettings().map, 'saltroad');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1 })).map, 'saltroad', 'old settings load with the new default');
  assert.equal(ST.parseSettings(JSON.stringify({ map: 'keep' })).map, 'keep', 'the Keep stays selectable');
  assert.equal(ST.parseSettings(JSON.stringify({ map: 'atlantis' })).map, 'saltroad', 'unknown maps fall back');
});

test('MapSeries::test_a_new_adventure_starts_on_the_salt_road_and_builds_every_room', async () => {
  const h = await bootGame({ map: 'saltroad' });
  h.step(5);
  h.game.startRun('SALT-ROAD');
  await h.clearScreens();
  h.step(20);
  let s = h.e2e.state();
  assert.equal(s.mode, 'playing');
  assert.equal(s.area, 'gate-passage', 'runs begin in the barbican');
  assert.equal(s.questId, 'varn-armoury', 'the Salt Road quest line is active');
  assert.equal(R.activeRegion().id, 'saltroad');

  for (const a of AREAS) {
    assert.ok(h.e2e.teleport(a.id), a.id);
    h.step(2);
    s = h.e2e.state();
    assert.equal(s.area, a.id);
    const p = layout(a.id);
    const g = s.roomGeometry;
    assert.equal(g.exits.length, a.links.length, `${a.id}: one exit per link`);
    for (const ex of g.exits) {
      assert.ok(Object.values(p.doors).some((d) => Math.hypot(d.pad.x - ex.x, d.pad.z - ex.z) < 1e-6), `${a.id}: exit pads sit at the layout's doors`);
    }
    assert.ok(g.solids.length >= p.solids.length, `${a.id}: every layout solid is built`);
    if (p.lava.length) assert.equal(g.lavaZones.length, p.lava.length, `${a.id}: lava burns where it is drawn`);
    // The start room was entered when the run began, so its foes may already be moving.
    if (!a.rest && a.id !== SR.SALT_ROAD_START) assert.ok(g.foes.length >= p.foes.length, `${a.id}: the layout's foes spawn`);
    for (const f of g.foes) {
      assert.ok(!C.hitsAny(f.x, f.z, f.r * 0.98, g.solids), `${a.id}: ${f.kind} at ${f.x.toFixed(1)},${f.z.toFixed(1)} stands clear of every wall`);
    }
    h.e2e.defeatAll();
    h.step(2);
  }
});

test('MapSeries::test_a_salt_road_adventure_resumes_on_the_salt_road', async () => {
  const RUN_KEY = (await import('../src/runsave.ts')).RUN_KEY;
  const h = await bootGame({ map: 'saltroad' });
  h.step(5);
  h.game.startRun('SALT-RESUME');
  await h.clearScreens();
  h.step(10);
  h.e2e.teleport('outer-bailey');
  h.step(240);
  const saved = h.env.storage.getItem(RUN_KEY);
  assert.ok(saved, 'the run autosaved');
  // Reboot with the Keep selected: the saved Salt Road run must still continue on the Salt Road.
  const again = await bootGame({ map: 'keep', storage: { [RUN_KEY]: saved } });
  again.step(5);
  assert.equal(again.game.continueRun(), true);
  again.step(10);
  await again.clearScreens();
  const s = again.e2e.state();
  assert.equal(s.area, 'outer-bailey');
  assert.equal(s.questId, 'varn-armoury', 'the quest line follows the saved room, not the setting');
});
