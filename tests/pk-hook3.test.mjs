// Approved test (coordinator, wave 3 wiring). Run:
//   node --experimental-strip-types --test tests/pk-hook3.test.mjs
// O2: the wiring test runs the real game headless (tests/harness/) instead of reading the game source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const X = await import('../src/extrasave.ts');
const SH = await import('../src/shop.ts');
const SQ = await import('../src/sidequests.ts');
const AR = await import('../src/setpieces.ts');

test('Extra::test_save_roundtrip_and_tolerance', () => {
  assert.equal(X.EXTRA_KEY, 'pixel-knight-neon-extra-v1');
  const e = X.emptyExtra();
  assert.deepEqual(e, { v: 1, wallet: { shards: 0, bought: {} }, side: SQ.emptySide(), arenas: [], items: [] });
  for (const bad of [null, '', '{', '[]', '{"v":9}', '{"v":1,"wallet":5,"side":"x","arenas":[1,2],"items":{}}'])
    assert.deepEqual(X.parseExtra(bad).v, 1, 'tolerates ' + bad);
  const odd = X.parseExtra('{"v":1,"wallet":{"shards":-4,"bought":{"heal":"x"}},"arenas":["' + AR.SET_PIECES[0].id + '","nope"],"items":["a","a",7]}');
  assert.equal(odd.wallet.shards, 0); assert.deepEqual(odd.wallet.bought, {});
  assert.deepEqual(odd.arenas, [AR.SET_PIECES[0].id], 'unknown arena ids dropped');
  assert.deepEqual(odd.items, ['a']);
  const s = { ...e, wallet: { shards: 12, bought: { [SH.STOCK[0].id]: 1 } }, arenas: [AR.SET_PIECES[0].id], items: ['x'] };
  assert.deepEqual(X.parseExtra(X.serializeExtra(s)), s);
});

test('Extra::test_every_effect_and_reward_is_handled', () => {
  for (const i of SH.STOCK) {
    const p = X.effectPlan(i.effect);
    assert.ok(p && Object.keys(p).length >= 1, 'effect has a plan: ' + i.effect);
    for (const v of Object.values(p)) assert.ok(typeof v === 'number' || typeof v === 'boolean');
  }
  assert.deepEqual(X.effectPlan('no-such-effect'), {});
  const items = [...SQ.SIDE_QUESTS.map((q) => q.reward.item), ...AR.SET_PIECES.map((a) => a.reward.item)].filter(Boolean);
  for (const it of items) assert.ok(X.KNOWN_ITEMS.includes(it), 'reward item is grantable: ' + it);
});

// Behaviour: the merchant, side quests and set-piece arenas work in a run, on top of the extra
// save. Talking to the merchant opens the shop with MERCHANT's stock; buying spends shards and
// applies the item's effect plan; a side quest is accepted, progressed by play and turned in;
// a set-piece arena starts, updates and resets when the knight leaves; the extra save is read
// at boot and written back under EXTRA_KEY.
test('Wire3::test_game_wires_shop_side_quests_and_arenas', async () => {
  const seeded = { ...X.emptyExtra(), items: ['storm_coil'] };
  const h = await bootGame({ storage: { [X.EXTRA_KEY]: X.serializeExtra(seeded) } });
  assert.ok(h.called('parseExtra').some((c) => c.args[0] === X.serializeExtra(seeded)), 'boot reads the extra save');
  h.game.startRun('SHOP');
  h.step(10);
  await h.clearScreens();

  // Shards are earned per run: clear a few ordinary rooms first.
  const { AREAS } = await import('../src/region.ts');
  for (const a of AREAS.filter((x) => !x.boss && !x.miniboss).slice(0, 10)) {
    h.e2e.teleport(a.id, 0, 0);
    h.e2e.defeatAll();
    h.step(10);
    h.e2e.defeatAll();
    h.step(10);
    await h.clearScreens();
  }
  await h.talkIn(SH.MERCHANT.area, () => h.count('ShopPanel.open') > 0);
  assert.ok(h.count('new ShopPanel') > 0, 'game builds a ShopPanel');
  const shown = h.called('ShopPanel.open').at(-1).args[0];
  assert.equal(shown.merchantName, SH.MERCHANT.name, 'the shop is the MERCHANT');
  assert.ok(SH.STOCK.some((i) => i.id === h.env.document.querySelector('.shopui-item').dataset.itemId), 'stock comes from the shop table');
  h.env.document.querySelector('.shopui-item').click();
  const bought = h.called('buy').at(-1);
  assert.ok(bought, 'clicking an item calls buy');
  const item = SH.STOCK.find((i) => i.id === bought.args[1]);
  assert.ok(h.called('effectPlan').some((c) => c.args[0] === item.effect), 'the bought item applies its effect plan');
  const after = X.parseExtra(h.env.storage.getItem(X.EXTRA_KEY));
  assert.equal(after.wallet.bought[item.id], 1, 'purchase saved under EXTRA_KEY');
  assert.ok(after.wallet.shards < shown.wallet.shards, 'shards were spent');
  assert.ok(after.items.includes('storm_coil'), 'items from the boot save are kept');
  h.env.document.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }));
  h.step(5);

  const quest = SQ.SIDE_QUESTS.find((q) => q.id === 'tide-pilgrimage');
  await h.talkIn(quest.area, () => h.called('accept').some((c) => c.args[1] === quest.id));
  assert.ok(h.called('accept').some((c) => c.args[1] === quest.id), 'talking to the giver accepts the side quest');
  assert.ok(h.called('sideStatus').length > 0, 'quest status is read for the giver');
  assert.ok(h.hud('sideQuests').some((c) => c.args[0].some((line) => line.includes(quest.title))), 'the HUD lists the accepted quest from SIDE_QUESTS');
  h.e2e.teleport(quest.target);
  h.step(10);
  assert.ok(h.called('onEvent').some((c) => c.args[1]?.type === 'enter' && c.args[1]?.area === quest.target), 'play events reach the side quests');
  await h.talkIn(quest.area, () => h.called('turnIn').some((c) => c.args[1] === quest.id));
  assert.ok(h.called('turnIn').some((c) => c.args[1] === quest.id), 'returning to the giver turns the quest in');
  assert.equal(SQ.sideStatus(quest, X.parseExtra(h.env.storage.getItem(X.EXTRA_KEY)).side), 'done', 'turn-in saved');

  h.e2e.teleport('belfry', 0, 2);
  h.step(240);
  assert.ok(h.count('new ArenaRun') > 0 && h.count('ArenaRun.start') > 0, 'the belfry arena starts');
  assert.ok(h.count('ArenaRun.update') > 0, 'the arena updates each frame');
  h.e2e.teleport('courtyard');
  h.step(5);
  assert.ok(h.count('ArenaRun.reset') > 0, 'leaving resets the arena');
  assert.ok(h.count('serializeExtra') > 0, 'extra save written');
  for (const m of ['shop', 'shopui', 'sidequests', 'setpieces', 'extrasave']) assert.ok(h.names(m).length > 0, 'game uses ' + m);
});
