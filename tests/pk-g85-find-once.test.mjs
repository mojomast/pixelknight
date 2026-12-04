// Card #85 GEAR-C: find-once semantics. Each of the 13 relics is acquired once per profile: a found relic leaves its
// hall pickup, a bought one leaves shop stock, an arena reward is granted once. Rule decided by the card holder: a
// duplicate grants nothing (shards-instead-of-nothing is the documented alternative, BUILD-SYSTEM.md section 10).
//   node --experimental-strip-types --test tests/pk-g85-find-once.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bootGame } from './harness/game.mjs';

const SH = await import('../src/shop.ts');
const { RELICS } = await import('../src/content/relics.ts');
const { RELIC_SHOPS, RELIC_PLACEMENTS } = await import('../src/content/relicplacements.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const src = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ids = (list) => list.map((i) => i.id.replace(/^relic:/, ''));

test('Shop::relic_stock_drops_owned', () => {
  for (const [area, relic] of [['sanctuary', 'greed_crown'], ['bell-chapel', 'thermal_shock']]) {
    assert.ok(ids(SH.relicStock(area)).includes(relic), relic + ' offered when not owned');
    assert.ok(!ids(SH.relicStock(area, [relic])).includes(relic), relic + ' gone once owned');
    assert.ok(!ids(SH.shopStock(area, [relic])).includes(relic), relic + ' gone from the whole shelf');
    assert.ok(ids(SH.ownedRelicStock(area, [relic])).includes(relic), relic + ' listed as an OWNED row');
    assert.ok(!ids(SH.ownedRelicStock(area)).includes(relic), 'nothing OWNED with an empty set');
  }
});

test('Shop::old_save_sees_every_relic', () => {
  const fromShops = RELIC_SHOPS.flatMap((s) => ids(SH.relicStock(s.area, [])));
  const fromHalls = RELIC_PLACEMENTS.map((p) => p.relic);
  const fromArenas = SET_PIECES.map((p) => p.reward.item).filter(Boolean);
  const all = new Set([...fromShops, ...fromHalls, ...fromArenas]);
  assert.equal(RELICS.length, 13);
  assert.equal(all.size, RELICS.length, 'every relic is reachable with an empty owned set');
  for (const r of RELICS) assert.ok(all.has(r.id), r.id + ' available');
});

test('Shop::shopui_owned_row_not_buyable (source wiring, like pk-shop)', () => {
  const t = src('src/shopui.ts');
  assert.match(t, /ownedStock/);
  assert.match(t, /this\.ownedIds\.has\(item\.id\)\) return true/, 'isSoldOut covers owned ids');
  assert.match(t, /alreadyOwned \? 'OWNED'/, 'row renders OWNED instead of a price');
  // Card #110 ARCH-2 moved this wiring out of game.ts into its own module; same assertion,
  // same semantics, read from the file that now holds it (ownedRelics is read off RunState).
  const shop = src('src/systems/shop-fns.ts');
  assert.match(shop, /ownedStock: ownedRelicStock\(m\.area, run\.ownedRelics\)/);
  assert.match(shop, /shopStock\(m\.area, run\.ownedRelics\)\)/, 'buy path uses the filtered stock');
});

test('Arena::reward_once (real path: cleared arena stays disarmed on re-entry, relic granted once)', async () => {
  const piece = SET_PIECES.find((p) => p.reward.item);
  const relic = piece.reward.item;
  const h = await bootGame();
  h.game.startRun('G85');
  h.step(10);
  await h.clearScreens();
  const clear = async () => {
    assert.ok(h.e2e.teleport(piece.area, 0, 0));
    h.step(2);
    for (let k = 0; k < 60; k++) {
      await h.clearScreens();
      h.e2e.defeatAll();
      h.step(60);
      await h.flush();
    }
    await h.clearScreens();
  };
  const arenaRecords = () => h.pk.snap().clearedArenas.filter((id) => id === piece.id).length;
  const relicCount = () => h.pk.snap().relics.filter((r) => r === relic).length;
  await clear();
  assert.equal(relicCount(), 1, 'granted after the first clear');
  assert.equal(arenaRecords(), 1, 'exactly one clearedArenas record after the first clear');
  assert.ok(h.e2e.teleport(piece.area, 0, 0));
  h.step(6);
  await h.flush();
  // find-once = a cleared arena stays disarmed (currentSetPiece, src/systems/arena.ts:76-81).
  // The duplicate-payout guard at :135 is defence-in-depth and is not reachable while :79-81 hold; not covered here.
  assert.equal(h.pk.snap().arena, null, 'a cleared arena does not re-arm on re-entry');
  assert.equal(arenaRecords(), 1, 'still exactly one clearedArenas record after re-entry');
  assert.equal(relicCount(), 1, 'relic not granted again');
});

test('Hall::pickup_once (real path: clear, pick up, re-enter, pickup absent, owned unchanged)', async () => {
  const h = await bootGame();
  h.game.startRun('G85');
  h.step(10);
  await h.clearScreens();
  const p = RELIC_PLACEMENTS.find((pl) => pl.area === 'cloister') ?? RELIC_PLACEMENTS[0];
  const owned = () => h.pk.snap().relics.filter((r) => r === p.relic).length;
  assert.ok(h.e2e.teleport(p.area, 0, 0));
  h.step(6);
  await h.clearScreens();
  // A hall relic is placed only once the room is cleared (src/game.ts:3209-3211).
  for (let k = 0; k < 40 && !h.e2e.state().relicPickups.includes(p.relic); k++) {
    h.e2e.defeatAll();
    h.step(20);
    await h.flush();
    await h.clearScreens();
  }
  assert.ok(h.e2e.state().relicPickups.includes(p.relic), 'a cleared hall places its relic');
  // Walk onto it (proximity pickup, src/game.ts:3258-3260).
  assert.ok(h.e2e.teleport(p.area, p.x, p.z));
  for (let k = 0; k < 40 && !h.pk.snap().relics.includes(p.relic); k++) {
    h.step(4);
    await h.flush();
  }
  assert.equal(owned(), 1, 'relic owned exactly once after pickup');
  assert.ok(!h.e2e.state().relicPickups.includes(p.relic), 'pickup removed once collected');
  // Leave and return.
  h.e2e.teleport('courtyard', 0, 0);
  h.step(6);
  await h.flush();
  h.e2e.teleport(p.area, 0, 0);
  h.step(6);
  await h.flush();
  // Guard src/game.ts:1511: an owned relic is never re-placed.
  assert.equal(owned(), 1, 'owned set unchanged after re-entry');
  assert.ok(!h.e2e.state().relicPickups.includes(p.relic), 'pickup absent after re-entry');
});
