// Approved tests (card #64, slice S1 geometry part, Board Runner): the Flooded Cloister's room layout is authored in
// content data, with the water as the room's one feature.
//   node --experimental-strip-types --test tests/pk-c64-cloister-geometry.test.mjs
// Scope: geometry and the use of water only. NOT the spawn plan (waits on the new-foe data card), NOT the wake order or
// the reachability harness (waits on #79). The foes still spawn where rooms.ts puts them today; this only checks that
// they, the doors and the pickups stay reachable. No new foes, no new hazard mechanic, no rebalance.
// Owners decided the route on 2026-12-02 18:42 ET (card #74); the design intent is theirs to judge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bootGame } from './harness/game.mjs';

const L = await import('../src/content/layouts.ts');
const { AREAS } = await import('../src/region.ts');
const { roomExtent } = await import('../src/roomsize.ts');
const { RELIC_PLACEMENTS } = await import('../src/content/relicplacements.ts');
const R = 0.42; // TUNE.playerRadius
const near = (a, b) => Math.abs(a - b) < 1e-6;
const box = (c) => ({ minX: c.x - c.w / 2, maxX: c.x + c.w / 2, minZ: c.z - c.d / 2, maxZ: c.z + c.d / 2 });
const same = (a, b) => near(a.minX, b.minX) && near(a.maxX, b.maxX) && near(a.minZ, b.minZ) && near(a.maxZ, b.maxZ);
const pillarBox = ({ x, z }) => ({ minX: x - 0.6, maxX: x + 0.6, minZ: z - 0.6, maxZ: z + 0.6 });

const DEFAULT_PILLARS = [{ x: -5.4, z: 2.2 }, { x: 5.4, z: 2.2 }, { x: -5.4, z: -3.6 }, { x: 5.4, z: -3.6 }];
const CLOISTER_POOL = { x: 0, z: -1.2, w: 7, d: 5, blocking: true };

test('Layout::the default crypt-kind layout is exactly what rooms.ts drew before this card', () => {
  assert.deepEqual(L.CRYPT_DEFAULT_LAYOUT.pool, { x: 0, z: -0.5, w: 4.4, d: 6.2, blocking: false });
  assert.deepEqual(L.CRYPT_DEFAULT_LAYOUT.pillars, DEFAULT_PILLARS);
});

test('Layout::the Cloister has its own authored layout and every other area keeps the default', () => {
  assert.deepEqual(L.cryptLayoutFor('cloister').pool, CLOISTER_POOL);
  assert.deepEqual(L.cryptLayoutFor('cloister').pillars, DEFAULT_PILLARS, 'the four pillars stay as cover');
  assert.deepEqual(Object.keys(L.AREA_LAYOUTS), ['cloister'], 'only the Cloister is authored in this slice');
  for (const a of AREAS.filter((x) => x.id !== 'cloister')) assert.equal(L.cryptLayoutFor(a.id), L.CRYPT_DEFAULT_LAYOUT, a.id);
  assert.equal(L.cryptLayoutFor(undefined), L.CRYPT_DEFAULT_LAYOUT);
});

test('Layout::the water sits inside the room, off the walls, and clear of every pickup, shrine, grant and door lane', () => {
  const area = AREAS.find((a) => a.id === 'cloister');
  const { halfW, halfD } = roomExtent(area.size, area.kind);
  const pool = box(CLOISTER_POOL);
  assert.ok(pool.minX > -halfW + 3 && pool.maxX < halfW - 3 && pool.minZ > -halfD + 3 && pool.maxZ < halfD - 3, 'at least 3 m from every wall');
  const spots = {
    relic: RELIC_PLACEMENTS.find((p) => p.area === 'cloister'),
    shrine: { x: 0.2, z: 6.1 },
    secret: { x: 6.6, z: 5.2 },
    verb: { x: -6.4, z: 5.4 },
    gear: { x: -5.4, z: 4.8 },
  };
  assert.ok(spots.relic, 'the cloister still has a relic placement');
  for (const [name, s] of Object.entries(spots)) {
    const hit = s.x > pool.minX - R && s.x < pool.maxX + R && s.z > pool.minZ - R && s.z < pool.maxZ + R;
    assert.ok(!hit, name + ' spot is not inside the water');
  }
  // the west-east door lane is broken by the water (that is the point); the north and south door lanes (x = 0) are not
  assert.ok(pool.minZ > -halfD + 3 && pool.maxZ < halfD - 3);
});

test('Layout::the pool breaks the west-east sightline and the nearer bank stays in view', () => {
  const pool = box(CLOISTER_POOL);
  const westDoor = { x: -13.45, z: 0 };
  const seen = (to, boxes) => {
    for (const b of boxes) {
      let t0 = 0, t1 = 1;
      const d = { x: to.x - westDoor.x, z: to.z - westDoor.z };
      for (const [o, dd, lo, hi] of [[westDoor.x, d.x, b.minX, b.maxX], [westDoor.z, d.z, b.minZ, b.maxZ]]) {
        if (Math.abs(dd) < 1e-9) { if (o < lo || o > hi) { t0 = 2; break; } continue; }
        const a = (lo - o) / dd, c = (hi - o) / dd;
        t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c));
      }
      if (t0 <= t1) return false;
    }
    return true;
  };
  const boxes = [pool, ...DEFAULT_PILLARS.map(pillarBox)];
  assert.equal(seen({ x: -7.31, z: -0.8 }, boxes), true, 'the west-bank skeleton is visible from the west door');
  assert.equal(seen({ x: 7.36, z: -0.83 }, boxes), false, 'the east-bank skeleton is hidden behind the water');
});

test('Room::the built Cloister has the water as a solid, no lava, and the same four foes', async () => {
  const h = await bootGame();
  h.game.startRun('C64A');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('cloister');
  h.step(3);
  await h.clearScreens();
  const g = h.e2e.state().roomGeometry;
  assert.ok(g.solids.some((s) => same(s, box(CLOISTER_POOL))), 'the pool is a solid');
  for (const p of DEFAULT_PILLARS) assert.ok(g.solids.some((s) => same(s, pillarBox(p))), 'pillar ' + p.x + ',' + p.z);
  assert.deepEqual(g.lavaZones, [], 'no new damage hazard');
  assert.deepEqual(h.pk.enemies().map((e) => e.kind).sort(), ['hexer', 'skeleton', 'skeleton', 'wisp'], 'spawns are untouched');
});

test('Room::every other crypt-kind room is untouched: default pillars present, no pool solid', async () => {
  const h = await bootGame();
  h.game.startRun('C64B');
  h.step(10);
  await h.clearScreens();
  const ids = AREAS.filter((a) => a.kind === 'crypt' && a.id !== 'cloister').map((a) => a.id);
  assert.ok(ids.length >= 4, 'ash crypt and the cache rooms: ' + ids.join(','));
  for (const id of ids) {
    h.e2e.teleport(id);
    h.step(3);
    await h.clearScreens();
    const g = h.e2e.state().roomGeometry;
    for (const p of DEFAULT_PILLARS) assert.ok(g.solids.some((s) => same(s, pillarBox(p))), id + ' pillar ' + p.x + ',' + p.z);
    assert.ok(!g.solids.some((s) => same(s, box(CLOISTER_POOL))), id + ' has no Cloister pool');
  }
});

test('Room::on several seeds the four doors, the relic spot and every foe are reachable with the knight\'s radius', async () => {
  for (const seed of ['C64A', 'C64B', 'C64C', 'C64D']) {
    const h = await bootGame();
    h.game.startRun(seed);
    h.step(10);
    await h.clearScreens();
    h.e2e.teleport('cloister');
    h.step(3);
    await h.clearScreens();
    const g = h.e2e.state().roomGeometry;
    const area = AREAS.find((a) => a.id === 'cloister');
    const { halfW, halfD } = roomExtent(area.size, area.kind);
    const bounds = { minX: -halfW + 0.8, maxX: halfW - 0.8, minZ: -halfD + 0.8, maxZ: halfD - 0.8 };
    const step = 0.2;
    const blocked = (x, z) => x < bounds.minX + R || x > bounds.maxX - R || z < bounds.minZ + R || z > bounds.maxZ - R
      || g.solids.some((s) => x > s.minX - R && x < s.maxX + R && z > s.minZ - R && z < s.maxZ + R);
    const nx = Math.round((bounds.maxX - bounds.minX) / step), nz = Math.round((bounds.maxZ - bounds.minZ) / step);
    const cell = (x, z) => [Math.round((x - bounds.minX) / step), Math.round((z - bounds.minZ) / step)];
    const free = (i, j) => i >= 0 && j >= 0 && i <= nx && j <= nz && !blocked(bounds.minX + i * step, bounds.minZ + j * step);
    // start from a free cell next to the west door pad, then flood
    const door = (x, z) => { const [i, j] = cell(x, z); for (let r = 0; r < 12; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) if (free(i + di, j + dj)) return [i + di, j + dj]; return null; };
    const start = door(-13.45, 0);
    assert.ok(start, seed + ': a free cell by the west door');
    const seen = new Set([start.join(',')]);
    const queue = [start];
    while (queue.length) {
      const [i, j] = queue.pop();
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = [i + di, j + dj];
        if (free(...k) && !seen.has(k.join(','))) { seen.add(k.join(',')); queue.push(k); }
      }
    }
    const reach = (x, z, what) => { const c = door(x, z); assert.ok(c && seen.has(c.join(',')), seed + ': ' + what + ' is reachable'); };
    for (const ex of g.exits) reach(ex.x, ex.z, 'door at ' + ex.x + ',' + ex.z);
    const relic = RELIC_PLACEMENTS.find((p) => p.area === 'cloister');
    reach(relic.x, relic.z, 'relic spot');
    for (const e of h.pk.enemies()) reach(e.x, e.z, e.kind + ' at ' + e.x.toFixed(1) + ',' + e.z.toFixed(1));
  }
});

test('Doc::CLOISTER-ENCOUNTER.md records the layout, the new field and what is left out', () => {
  const doc = fs.readFileSync(new URL('../docs/pixel-knight/CLOISTER-ENCOUNTER.md', import.meta.url), 'utf8');
  const h = [...doc.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
  for (const name of ['What this slice is', 'Layout', 'Top-down diagram', 'What it teaches', 'The data field', 'Not in this slice']) assert.ok(h.includes(name), 'missing ## ' + name + ' (found: ' + h.join(' | ') + ')');
  assert.ok(doc.includes('src/content/layouts.ts'));
  assert.ok(doc.includes('cryptLayoutFor'));
  assert.match(doc, /one verb.*one threat.*one reward/is);
  const notIn = doc.split(/^## /m).find((s) => s.startsWith('Not in this slice'));
  assert.match(notIn, /spawn plan/i);
  assert.match(notIn, /new foe family/i);
  assert.match(notIn, /#79/);
  assert.match(notIn, /wake order/i);
  const fence = /```[a-z]*\n([\s\S]*?)```/.exec(doc.split(/^## /m).find((s) => s.startsWith('Top-down diagram')));
  assert.ok(fence, 'a fenced top-down diagram');
  const lines = fence[1].trimEnd().split('\n');
  assert.ok(lines.length >= 14, 'the diagram has at least 14 rows');
  assert.ok(new Set(lines.map((l) => l.length)).size === 1, 'every diagram row is the same width');
  for (const ch of ['#', '~', 'o']) assert.ok(fence[1].includes(ch), 'diagram legend character ' + ch);
  assert.doesNotMatch(doc, /\.ts\.net|tailnet|\b100\.\d+\.\d+\.\d+\b|https?:\/\/|\/workspace\/|\/home\//);
});
