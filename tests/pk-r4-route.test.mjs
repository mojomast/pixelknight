// R4 (#31), game level: placed relics are collected in the halls that place them, the old 1-of-3 offer never
// appears, and the Moonwell and sanctuary no longer promise a relic. PLACEHOLDER table (card #31).
// Run: node --experimental-strip-types --test tests/pk-r4-route.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const P = await import('../src/content/relicplacements.ts');
const C = await import('../src/core/contentcheck.ts');

async function boot(seed) {
  const h = await bootGame();
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  return h;
}
const visit = async (h, area, x = 0, z = 0) => {
  h.e2e.teleport(area, x, z);
  h.step(3);
  await h.clearScreens();
};
const clearHall = async (h, area) => {
  await visit(h, area);
  // set-piece halls (the gauntlet) send waves: keep beating until the hall is clear
  for (let wave = 0; wave < 40 && !h.pk.snap().roomCleared; wave++) {
    h.e2e.defeatAll();
    h.step(40);
    await h.clearScreens();
  }
};

test('Route::clearing a hall opens no offer and a full route collects every relic its halls place', async () => {
  const h = await boot('R4-ROUTE');
  assert.deepEqual(h.pk.snap().relics, []);
  const collected = [];
  for (const place of P.RELIC_PLACEMENTS) {
    await clearHall(h, place.area);
    const cleared = h.pk.snap();
    assert.equal(cleared.roomCleared, true, place.area + ' is cleared');
    assert.equal(cleared.modalMode, 'none', place.area + ': no 1-of-3 offer opens on a clear');
    assert.equal(cleared.roomRewardClaimed, true, place.area + ': the doors do not wait for a relic choice');
    assert.equal(h.hud('showRelicOffer').length, 0, 'the hud never shows relic offers');
    assert.ok(!cleared.relics.includes(place.relic), place.area + ': the relic is still on the floor');
    // #42 (Q4): the pickup is on the floor the moment the hall is cleared, before any re-entry (no teleport yet)
    assert.ok(h.e2e.state().relicPickups.includes(place.relic), place.area + ': the relic pickup appears on the clear event, not on re-entry');
    h.e2e.teleport(place.area, place.x, place.z);
    h.step(4);
    const got = h.pk.snap().relics;
    assert.ok(got.includes(place.relic), place.area + ' gives ' + place.relic);
    collected.push(place.relic);
    assert.equal(got.length, collected.length, 'exactly the relics placed so far');
  }
  assert.equal(new Set(collected).size, P.RELIC_PLACEMENTS.length, 'every hall gives a different relic');
});

test('Route::a placed relic is not available before its hall is cleared, and is taken only once', async () => {
  const h = await boot('R4-EARLY');
  const place = P.RELIC_PLACEMENTS[0];
  await visit(h, place.area, place.x, place.z);
  h.step(10);
  assert.ok(!h.pk.snap().relics.includes(place.relic), 'standing on the spot of an uncleared hall takes nothing');
  h.e2e.defeatAll();
  h.step(40);
  await h.clearScreens();
  h.e2e.teleport(place.area, place.x, place.z);
  h.step(4);
  assert.deepEqual(h.pk.snap().relics, [place.relic]);
  h.step(30);
  assert.deepEqual(h.pk.snap().relics, [place.relic], 'standing there does not duplicate it');
  // leaving and coming back: the relic is gone from the floor and still owned
  await visit(h, 'cloister');
  await visit(h, place.area, place.x, place.z);
  h.step(10);
  assert.deepEqual(h.pk.snap().relics, [place.relic]);
});

test('Route::a hall that places nothing gives no relic when cleared', async () => {
  const h = await boot('R4-NONE');
  const placed = new Set(P.RELIC_PLACEMENTS.map((p) => p.area));
  const empty = ['rookery', 'ossuary-memorial', 'cinder-cache'].find((a) => !placed.has(a));
  await clearHall(h, empty);
  h.e2e.teleport(empty, 2.4, 2.6);
  h.step(6);
  assert.deepEqual(h.pk.snap().relics, []);
});

test('Sanctuary::the Lantern Sanctuary offers heal or shards, never a relic', async () => {
  const h = await boot('R4-SANCT');
  await visit(h, 'sanctuary', 0, -1.2);
  h.step(10);
  const offers = h.hud('showSanctuaryOffer');
  assert.ok(offers.length >= 1, 'the sanctuary still offers its blessing');
  const options = offers[0].args[0];
  assert.deepEqual(options.map((o) => o.id).sort(), ['heal', 'shards'], 'heal or shards');
  assert.ok(options.every((o) => o.id !== 'relic'), 'no relic option');
  const before = h.pk.snap();
  const shardIdx = options.findIndex((o) => o.id === 'shards');
  h.game.pickModal(shardIdx);
  h.step(4);
  const after = h.pk.snap();
  assert.equal(after.runShards, before.runShards + P.SANCTUARY_SHARDS, 'picking shards pays the tunable default (30, same as the Moonwell seal)');
  assert.equal(after.player.maxHp, before.player.maxHp, 'shards do not add Max HP');
  assert.equal(after.roomRewardClaimed, true);
  assert.equal(after.modalMode, 'none');
  assert.deepEqual(after.relics, []);
});

test('Moonwell::breaking the seal pays shards and a clean clear, never a relic', async () => {
  const h = await boot('R4-WELL');
  await visit(h, 'well', 0, -1.6);
  h.step(10);
  assert.equal(h.pk.snap().modalMode, 'well', 'the well offers its choice');
  const before = h.pk.snap().runShards;
  h.game.pickModal(1); // break the seal
  h.step(60);
  await h.clearScreens();
  const after = h.pk.snap();
  assert.equal(after.roomCleared, true);
  assert.equal(after.modalMode, 'none', 'no relic offer follows');
  assert.deepEqual(after.relics, [], 'no relic');
  assert.ok(after.runShards >= before + P.WELL_SEAL_SHARDS, 'the seal pays its shards on top of the clear');
});

test('Shop::Mira lists the table relics, a relic buys once for its price, and nothing is charged for one you carry', async () => {
  const h = await boot('R4-SHOP');
  for (const area of ['forge', 'cloister', 'crypt']) await clearHall(h, area); // earn shards (about 140)
  const shards = h.pk.snap().walletShards;
  assert.ok(shards >= 90, 'precondition: enough shards for the cheapest relic, have ' + shards);
  assert.ok(await h.talkIn('sanctuary', () => h.count('ShopPanel.open') > 0), 'the merchant opens her shelf');
  const doc = h.env.document;
  const items = () => [...doc.querySelectorAll('.shopui-item')];
  const labels = items().map((el) => el.textContent);
  assert.ok(labels.some((t) => t.includes('Greed Crown') && t.includes('90')), 'Greed Crown at 90 is on Mira\'s shelf');
  assert.ok(!labels.some((t) => t.includes('Thermal Shock')), 'Thermal Shock is at the chapel, not at Mira\'s shelf');
  assert.ok(labels.some((t) => t.includes('Hearth Tonic')), 'the consumables are still there');
  items().find((el) => el.textContent.includes('Greed Crown')).click();
  h.step(3);
  const bought = h.pk.snap();
  assert.ok(bought.relics.includes('greed_crown'), 'the relic is carried');
  assert.equal(bought.walletShards, shards - 90, 'and its price was spent');
  h.step(30);
  items().find((el) => el.textContent.includes('Greed Crown'))?.click();
  h.step(3);
  assert.equal(h.pk.snap().walletShards, shards - 90, 'a second click on a sold-out relic charges nothing');
  assert.deepEqual(h.pk.snap().relics.filter((r) => r === 'greed_crown').length, 1);
});

test('Shop::the chapel shelf lists Thermal Shock at 130 and sells it once', async () => {
  const h = await boot('R4-CHAPEL');
  for (const area of ['forge', 'cloister', 'crypt']) await clearHall(h, area);
  const shards = h.pk.snap().walletShards;
  assert.ok(shards >= 130, 'precondition: enough shards for Thermal Shock, have ' + shards);
  assert.ok(await h.talkIn('bell-chapel', () => h.count('ShopPanel.open') > 0), 'the chapel shelf opens');
  const items = () => [...h.env.document.querySelectorAll('.shopui-item')];
  const labels = items().map((el) => el.textContent);
  assert.ok(labels.some((t) => t.includes('Thermal Shock') && t.includes('130')), 'Thermal Shock at 130 is on the chapel shelf');
  assert.ok(!labels.some((t) => t.includes('Greed Crown')), 'Greed Crown stays at Mira\'s shelf');
  items().find((el) => el.textContent.includes('Thermal Shock')).click();
  h.step(3);
  const bought = h.pk.snap();
  assert.ok(bought.relics.includes('thermal_shock'), 'the relic is carried');
  assert.equal(bought.walletShards, shards - 130, 'and its price was spent');
  h.step(30);
  items().find((el) => el.textContent.includes('Thermal Shock'))?.click();
  h.step(3);
  assert.equal(h.pk.snap().walletShards, shards - 130, 'a second click charges nothing');
  assert.equal(h.pk.snap().relics.filter((r) => r === 'thermal_shock').length, 1);
});

test('Relics::a new adventure starts with no relics, even if a previous one left them in the extra save', async () => {
  const h = await boot('R4-CARRY-1');
  const place = P.RELIC_PLACEMENTS[0];
  await clearHall(h, place.area);
  h.e2e.teleport(place.area, place.x, place.z);
  h.step(4);
  assert.ok(h.pk.snap().relics.includes(place.relic), 'precondition: a relic was taken');
  h.game.abandon();
  const storage = Object.fromEntries(h.env.storage.map);
  const h2 = await bootGame({ storage });
  h2.game.startRun('R4-CARRY-2');
  h2.step(10);
  await h2.clearScreens();
  assert.deepEqual(h2.pk.snap().relics, [], 'relics do not carry over between adventures');
});

test('Relics::a relic id left in the extra save is not equipped on a new adventure', async () => {
  const X = await import('../src/extrasave.ts');
  const seeded = { ...X.emptyExtra(), items: ['cinder_edge', 'storm_coil'] };
  const h = await bootGame({ storage: { [X.EXTRA_KEY]: X.serializeExtra(seeded) } });
  h.game.startRun('R4-CARRY-3');
  h.step(10);
  await h.clearScreens();
  assert.deepEqual(h.pk.snap().relics, [], 'extra.items must not equip relics on a new adventure');
});


// #42 / #41: the e2e state lists the room's relic pickups and its geometry, so the shipped spots can be checked
// against the real built halls (a spot inside a pillar, lava or on an exit is unreachable on foot).
test('Route::an uncleared hall shows no relic pickup, and every shipped spot is clear in the built hall', async () => {
  const h = await boot('R4-SPOTS');
  const geometry = new Map();
  for (const place of P.RELIC_PLACEMENTS) {
    await visit(h, place.area);
    const st = h.e2e.state();
    assert.equal(st.roomCleared, false, place.area + ' starts uncleared');
    assert.deepEqual(st.relicPickups, [], place.area + ': no pickup before the clear');
    const g = st.roomGeometry;
    assert.ok(Array.isArray(g.solids) && g.solids.length > 0, place.area + ': solids are exposed');
    assert.ok(Array.isArray(g.lavaZones) && Array.isArray(g.exits), place.area + ': lava zones and exits are exposed');
    for (const e of g.exits) assert.ok(Number.isFinite(e.x) && Number.isFinite(e.z));
    geometry.set(place.area, g);
  }
  assert.deepEqual(C.checkRelicSpots(P.RELIC_PLACEMENTS, (a) => geometry.get(a)), [], 'every shipped spot is reachable');
  const first = P.RELIC_PLACEMENTS[0];
  const g = geometry.get(first.area);
  const pillar = { minX: first.x - 0.6, maxX: first.x + 0.6, minZ: first.z - 0.6, maxZ: first.z + 0.6 };
  assert.ok(C.checkRelicSpots([first], () => ({ ...g, solids: [...g.solids, pillar] })).length > 0, 'a pillar on the spot is caught with the real geometry');
});
