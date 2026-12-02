// Approved test (coordinator, card #43). Run:
//   node --experimental-strip-types --test tests/pk-f43-chapel-markers.test.mjs
// Silent Clapper Chapel is a sanctuary (rest) and holds Mira's second shelf (shop). Its map tile must show both
// pins legibly: the shop and rest markers may not sit on the identical point. Single-purpose tiles keep the centre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const { areaById } = await import('../src/region.ts');

const pinsAt = (h, area) => {
  const a = areaById(area);
  const views = h.called('Minimap.setMarkers').at(-1)?.args[0] ?? [];
  const inTile = (v) => v.x >= a.col && v.x < a.col + 1 && v.z >= a.row && v.z < a.row + 1;
  const here = views.filter(inTile);
  return { shop: here.find((v) => v.kind === 'shop'), rest: here.find((v) => v.kind === 'rest') };
};

test('Markers::the chapel tile shows the shop and rest pins apart, single-purpose tiles stay centred', async () => {
  const h = await bootGame();
  h.game.startRun('F43-MARK');
  h.step(10);
  await h.clearScreens();
  for (const area of ['sanctuary', 'bell-chapel']) {
    h.e2e.teleport(area, 0, 0);
    h.step(4);
    await h.clearScreens();
  }
  const chapel = pinsAt(h, 'bell-chapel');
  assert.ok(chapel.shop, 'the chapel gets a shop pin');
  assert.ok(chapel.rest, 'the chapel gets a rest pin');
  const dx = chapel.shop.x - chapel.rest.x;
  const dz = chapel.shop.z - chapel.rest.z;
  assert.ok(Math.hypot(dx, dz) >= 0.25, 'the two chapel pins are at least a quarter tile apart, got ' + Math.hypot(dx, dz));
  const a = areaById('bell-chapel');
  for (const pin of [chapel.shop, chapel.rest]) {
    assert.ok(pin.x > a.col && pin.x < a.col + 1 && pin.z > a.row && pin.z < a.row + 1, 'pins stay inside the chapel tile');
  }
  const yard = pinsAt(h, 'courtyard');
  const y = areaById('courtyard');
  assert.ok(yard.rest && !yard.shop, 'the courtyard is a rest-only tile');
  assert.deepEqual([yard.rest.x, yard.rest.z], [y.col + 0.5, y.row + 0.5], 'a single-purpose tile keeps its pin centred');
});
