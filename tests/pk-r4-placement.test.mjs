// R4 (#31): relic placements and shops replace the random 1-of-3 offers. Pure checks: the placement
// table, the validator (a relic placed nowhere, a hall that places one twice, bad references), shop
// stocking from the table, and the removal of the offer flow from the source.
// The table is PLACEHOLDER data (card #31 questions Q1-Q8); these tests pin the mechanism, not the choices.
// Run: node --experimental-strip-types --test tests/pk-r4-placement.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const C = await import('../src/core/contentcheck.ts');
const P = await import('../src/content/relicplacements.ts');
const { RELICS } = await import('../src/content/relics.ts');
const Shop = await import('../src/shop.ts');
const SetPieces = await import('../src/content/setpieces.ts');
const clone = (x) => JSON.parse(JSON.stringify(x));
const text = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Table::every relic is placed exactly once, in a hall or a shop, and the table says it is placeholder', () => {
  assert.equal(P.RELIC_TABLE_STATUS, 'placeholder');
  assert.equal(RELICS.length, 13, 'the 13 relics are kept');
  const where = new Map();
  for (const p of P.RELIC_PLACEMENTS) where.set(p.relic, [...(where.get(p.relic) ?? []), p.area]);
  for (const s of P.RELIC_SHOPS) for (const it of s.stock) where.set(it.relic, [...(where.get(it.relic) ?? []), 'shop:' + s.area]);
  // four relics are already authored as arena rewards in the set pieces; they are those relics' one placement
  for (const sp of SetPieces.SET_PIECES) if (sp.reward.item) where.set(sp.reward.item, [...(where.get(sp.reward.item) ?? []), 'arena:' + sp.id]);
  for (const r of RELICS) assert.equal((where.get(r.id) ?? []).length, 1, r.id + ' is placed exactly once');
  assert.equal(P.RELIC_PLACEMENTS.length + P.RELIC_SHOPS.reduce((n, s) => n + s.stock.length, 0) + SetPieces.SET_PIECES.filter((s) => s.reward.item).length, 13);
  assert.equal(SetPieces.SET_PIECES.filter((s) => s.reward.item).length, 4, 'the four arena rewards are unchanged');
  for (const p of P.RELIC_PLACEMENTS) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z));
  assert.ok(Number.isInteger(P.WELL_SEAL_SHARDS) && P.WELL_SEAL_SHARDS > 0);
  assert.match(text('src/content/relicplacements.ts'), /PLACEHOLDER/);
});

test('Validator::the shipped table is valid and the bundle carries it', () => {
  const b = C.buildContentBundle();
  assert.deepEqual(clone(b.relicPlacements), clone(P.RELIC_PLACEMENTS));
  assert.deepEqual(clone(b.relicShops), clone(P.RELIC_SHOPS));
  assert.deepEqual(C.validateContent(b), []);
});

test('Validator::rejects a relic placed nowhere and a hall that places a relic twice', () => {
  const base = clone(C.buildContentBundle());
  const cases = [
    // placed nowhere
    [(b) => { b.relicPlacements = b.relicPlacements.filter((p) => p.relic !== 'cinder_edge'); }, /relic cinder_edge is placed nowhere/],
    [(b) => { b.relicShops[0].stock = b.relicShops[0].stock.filter((i) => i.relic !== 'greed_crown'); }, /relic greed_crown is placed nowhere/],
    // a hall places the same relic twice
    [(b) => { b.relicPlacements.push({ ...b.relicPlacements[0], x: 1, z: 1 }); }, /area courtyard places relic cinder_edge twice/],
    // a relic in two different places
    [(b) => { b.relicPlacements.push({ area: 'cloister', relic: 'cinder_edge', x: 1, z: 1 }); }, /relic cinder_edge is placed more than once/],
    [(b) => { b.relicShops[0].stock.push({ relic: 'cinder_edge', price: 50 }); }, /relic cinder_edge is placed more than once/],
    // an arena reward counts as a placement
    [(b) => { b.setPieces.find((s) => s.reward.item === 'storm_coil').reward.item = 'cinder_edge'; }, /relic cinder_edge is placed more than once[^\n]*arena:/],
    [(b) => { b.setPieces.find((s) => s.reward.item === 'storm_coil').reward.item = 'cinder_edge'; }, /relic storm_coil is placed nowhere/],
    // bad references
    [(b) => { b.relicPlacements[0].area = 'atlantis'; }, /relic placement.*atlantis.*unknown area/],
    [(b) => { b.relicPlacements[0].relic = 'excalibur'; }, /relic placement.*excalibur.*unknown relic/],
    [(b) => { b.relicShops[0].area = 'moon'; }, /relic shop.*moon.*unknown area/],
    [(b) => { b.relicShops[0].stock[0].relic = 'excalibur'; }, /relic shop.*excalibur.*unknown relic/],
    [(b) => { b.relicShops[0].stock[0].price = 0; }, /relic shop.*price.*positive whole number/],
    [(b) => { b.relicShops[0].stock[0].price = 12.5; }, /relic shop.*price.*positive whole number/],
    // a boss hall cannot hold a pickup (the knight never "clears" it into a pickup)
    [(b) => { b.relicPlacements[0].area = 'sanctum'; }, /area sanctum is a boss hall/],
  ];
  for (const [mutate, want] of cases) {
    const b = clone(base); mutate(b);
    const issues = C.validateContent(b);
    assert.ok(issues.some((i) => want.test(i)), 'expected ' + want + ' in ' + JSON.stringify(issues));
  }
});

test('Shop::the merchant stocks the table relics beside the consumables at the table prices', () => {
  const items = Shop.relicStock('sanctuary');
  assert.deepEqual(items.map((i) => i.id), ['relic:greed_crown']);
  assert.deepEqual(items.map((i) => i.price), [90]);
  for (const it of items) {
    assert.equal(it.kind, 'relic');
    assert.equal(it.max, 1);
    assert.equal(it.effect, it.id);
    const def = RELICS.find((r) => 'relic:' + r.id === it.id);
    assert.equal(it.name, def.name);
    assert.equal(it.desc, def.desc);
  }
  assert.deepEqual(Shop.relicStock('courtyard'), [], 'no relics in a hall without a shop');
  const all = Shop.shopStock('sanctuary');
  assert.equal(all.length, Shop.STOCK.length + 1);
  assert.deepEqual(all.slice(0, Shop.STOCK.length), [...Shop.STOCK], 'the consumables come first and are unchanged');
  assert.deepEqual(Shop.shopStock('courtyard'), [...Shop.STOCK]);
  const chapel = Shop.relicStock('bell-chapel');
  assert.deepEqual(chapel.map((i) => i.id), ['relic:thermal_shock']);
  assert.deepEqual(chapel.map((i) => i.price), [130]);
  const chapelAll = Shop.shopStock('bell-chapel');
  assert.equal(chapelAll.length, Shop.STOCK.length + 1);
  assert.deepEqual(chapelAll.slice(0, Shop.STOCK.length), [...Shop.STOCK]);
  assert.equal(Shop.merchantAt('sanctuary')?.name, Shop.MERCHANT.name, 'Mira keeps the sanctuary shelf');
  assert.equal(Shop.merchantAt('bell-chapel')?.area, 'bell-chapel');
  assert.equal(Shop.merchantAt('bell-chapel')?.speaker, 'lamp_lighter');
  assert.equal(Shop.merchantAt('courtyard'), undefined);
  assert.equal(Shop.MERCHANTS.length, 2);
  assert.equal(P.SANCTUARY_SHARDS, 30, 'sanctuary shard payout matches the Moonwell seal (tunable default)');
  assert.equal(P.WELL_SEAL_SHARDS, 30);
});

test('Shop::buying a relic spends its price, sells out at one, and refuses without funds', () => {
  const stock = Shop.shopStock('sanctuary');
  const w0 = Shop.emptyWallet(200);
  const r1 = Shop.buy(w0, 'relic:greed_crown', 0, stock);
  assert.equal(r1.ok, true);
  assert.equal(r1.state.shards, 110);
  assert.equal(r1.state.bought['relic:greed_crown'], 1);
  assert.equal(Shop.buy(r1.state, 'relic:greed_crown', 0, stock).reason, 'soldout');
  assert.equal(Shop.buy(Shop.emptyWallet(89), 'relic:greed_crown', 0, stock).reason, 'funds');
  assert.equal(Shop.buy(w0, 'relic:greed_crown', 0).reason, 'unknown', 'the default stock has no relics');
  assert.equal(Shop.buy(w0, 'hearth-tonic', 0).ok, true, 'consumables still buy with the default stock');
});

test('OfferFlow::the 1-of-3 relic offer is gone from the source', () => {
  const game = text('src/game.ts'), hud = text('src/hud.ts'), relics = text('src/relics.ts'), rooms = text('src/rooms.ts');
  assert.ok(!/rollRelicOffers/.test(game + relics + hud), 'no random offer roll');
  assert.ok(!/openRelicModal|relicOffers/.test(game), 'game has no offer modal');
  assert.ok(!/showRelicOffer/.test(game + hud), 'hud has no relic offer cards');
  assert.ok(!/CHOOSE A RELIC/.test(hud + game + text('index.html')));
  assert.ok(!/modalMode.*'relic'|'relic' \| 'sanctuary'/.test(game), "no 'relic' modal mode");
  assert.ok(!/id: 'relic'/.test(game), 'the sanctuary no longer offers a relic');
  assert.ok(!/Relic Shrine|Relic \+|Heal or Relic|Boon or Ambush/.test(rooms), 'room reward labels no longer promise a relic offer');
  assert.ok(!/clean relic/i.test(game + hud), 'the Moonwell no longer promises a relic');
});

test('Docs::the placement table and shops are documented where a designer will look', () => {
  const arch = text('docs/pixel-knight/ARCHITECTURE.md');
  assert.ok(arch.includes('src/content/relicplacements.ts'), 'ARCHITECTURE cites the table');
  const roguelite = text('docs/pixel-knight/ROGUELITE-SURFACE.md');
  assert.match(roguelite, /relicplacements/);
  const g = text('docs/pixel-knight/GLOSSARY.md');
  assert.match(g, /Silent Clapper Chapel|bell-chapel/);
  // #141: pin the current G2 rule (BUILD-SYSTEM.md section 10), not the superseded one-adventure wording.
  const relicEntry = (g.match(/^\*\*Relic\.\*\*.*$/m) || [''])[0];
  assert.ok(relicEntry, 'GLOSSARY has a Relic entry');
  assert.match(relicEntry, /Relics persist on the profile/i, 'the Relic entry states the G2 rule');
  assert.match(relicEntry, /BUILD-SYSTEM\.md/, 'the Relic entry cites BUILD-SYSTEM.md for G2');
  assert.ok(!/one adventure|do not carry over|no carry-over/i.test(relicEntry), 'the Relic entry no longer carries the superseded one-adventure rule');
  assert.match(g, /heal or shards/i);
  const howto = text('docs/pixel-knight/HOWTO.md');
  assert.match(howto, /bell-chapel|Chapel Shelf|second (shelf|shop|stall)/i);
});

// #41: defense in depth. A pickup spot inside a solid, a lava zone or on an exit is unreachable on foot, and a
// side-quest reward that names a relic would be a second, uncounted grant path (grantRewardItem in src/game.ts).
test('Spots::checkRelicSpots rejects a spot inside a solid, a lava zone or on an exit, by name', () => {
  const place = { area: 'courtyard', relic: 'cinder_edge', x: 2.4, z: 2.6 };
  const open = { solids: [], lavaZones: [], exits: [] };
  const pillar = { minX: 2.4 - 0.6, maxX: 2.4 + 0.6, minZ: 2.6 - 0.6, maxZ: 2.6 + 0.6 };
  assert.deepEqual(C.checkRelicSpots([place], () => open), [], 'a clear spot passes');
  assert.deepEqual(C.checkRelicSpots([place], () => undefined), [], 'a hall with no geometry given is not judged');
  const inSolid = C.checkRelicSpots([place], () => ({ ...open, solids: [pillar] }));
  assert.ok(inSolid.some((i) => /relic placement cinder_edge in courtyard.*inside a solid/.test(i)), JSON.stringify(inSolid));
  const inLava = C.checkRelicSpots([place], () => ({ ...open, lavaZones: [pillar] }));
  assert.ok(inLava.some((i) => /relic placement cinder_edge in courtyard.*lava/.test(i)), JSON.stringify(inLava));
  const onExit = C.checkRelicSpots([place], () => ({ ...open, exits: [{ x: 2.4, z: 3.4 }] }));
  assert.ok(onExit.some((i) => /relic placement cinder_edge in courtyard.*exit/.test(i)), JSON.stringify(onExit));
  const nearExit = C.checkRelicSpots([place], () => ({ ...open, exits: [{ x: 2.4, z: 2.6 + C.RELIC_EXIT_CLEARANCE + 0.01 }] }));
  assert.deepEqual(nearExit, [], 'a spot just beyond the exit clearance passes');
  assert.ok(C.RELIC_EXIT_CLEARANCE >= 1.45, 'the clearance is at least the pickup radius');
  const beside = C.checkRelicSpots([place], () => ({ ...open, solids: [{ minX: 3.1, maxX: 4, minZ: 0, maxZ: 5 }] }));
  assert.deepEqual(beside, [], 'a solid that does not cover the spot passes');
});

test('Spots::a side-quest reward item that names a relic is rejected by validateContent', () => {
  const b = clone(C.buildContentBundle());
  assert.ok(b.sideQuests.every((q) => q.reward.item === undefined || !RELICS.some((r) => r.id === q.reward.item)), 'no shipped side quest grants a relic');
  b.sideQuests[0].reward.item = 'cinder_edge';
  const issues = C.validateContent(b);
  assert.ok(issues.some((i) => new RegExp('side quest ' + b.sideQuests[0].id + '.*cinder_edge.*relic').test(i)), JSON.stringify(issues));
  const ok = clone(C.buildContentBundle());
  ok.sideQuests[0].reward.item = 'not-a-relic-item';
  assert.ok(!C.validateContent(ok).some((i) => /side quest/.test(i) && /relic/.test(i)), 'a non-relic item is not flagged by this check');
});
