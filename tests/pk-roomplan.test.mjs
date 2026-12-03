import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOM_SPAWNS, miteCount, roomRewardMeta, roomTitle, spawnPlan } from '../src/roomplan.ts';

// Ordered foe kinds per room kind, captured from the inline spawnEnemy calls in
// rooms.ts before the split. 'mite-pack' is spawnMitePack (3 to 5 mites drawn from the build rng).
const EXPECTED = {
  courtyard: ['beetle', 'skeleton', 'gargoyle', 'mite-pack'],
  crypt: ['skeleton', 'skeleton', 'wisp', 'hexer'],
  forge: ['beetle', 'wisp', 'wisp', 'gargoyle', 'mite-pack'],
  puzzle: ['beetle', 'skeleton', 'sentinel'],
  elite: ['golem', 'wisp', 'wisp', 'hexer', 'sentinel'],
  boss: ['boss'],
};
const COUNTS = { courtyard: 4, crypt: 4, forge: 5, puzzle: 3, elite: 5, boss: 1 };

test('ROOM_SPAWNS keeps the per-kind foe order and counts', () => {
  for (const [kind, kinds] of Object.entries(EXPECTED)) {
    const plan = spawnPlan(kind, 0);
    assert.deepEqual(plan.map((s) => ('pack' in s ? 'mite-pack' : s.kind)), kinds, kind);
    assert.equal(plan.length, COUNTS[kind], `${kind} count`);
  }
});

test('kinds without a static table spawn nothing from it', () => {
  assert.equal(ROOM_SPAWNS.sanctuary, undefined);
  assert.equal(ROOM_SPAWNS.well, undefined);
  assert.deepEqual(Object.keys(ROOM_SPAWNS).sort(), Object.keys(EXPECTED).sort());
});

test('elite flags and mite pack centres are unchanged', () => {
  assert.deepEqual(ROOM_SPAWNS.elite[0], { kind: 'golem', x: 0, z: -2.6, elite: true });
  assert.deepEqual(ROOM_SPAWNS.courtyard[3], { pack: 'mite', cx: 0, cz: -4.8 });
  assert.deepEqual(ROOM_SPAWNS.forge[4], { pack: 'mite', cx: 0, cz: 1.8 });
  assert.deepEqual(ROOM_SPAWNS.boss[0], { kind: 'boss', x: 0, z: -3.2, elite: false });
});

test('miteCount is 3..5 and draws exactly one value', () => {
  assert.equal(miteCount({ next: () => 0 }), 3);
  assert.equal(miteCount({ next: () => 0.999 }), 5);
  let draws = 0;
  assert.equal(miteCount({ next: () => { draws++; return 0.5; } }), 4);
  assert.equal(draws, 1);
  for (let s = 0; s < 200; s++) {
    const x = ((s * 2654435761) % 1000) / 1000;
    const n = miteCount({ next: () => x });
    assert.ok(n >= 3 && n <= 5, `seed ${s} -> ${n}`);
  }
});

test('spawnPlan appends level-gated extras at index >= 2', () => {
  assert.equal(spawnPlan('crypt', 0).length, 4);
  assert.equal(spawnPlan('crypt', 1).length, 4);
  const crypt = spawnPlan('crypt', 2);
  assert.equal(crypt.length, 5);
  assert.deepEqual(crypt[4], { kind: 'beetle', x: 3.6, z: -4.4, whenIndex: 2 });
  assert.equal(spawnPlan('forge', 0).length, 5);
  const forge = spawnPlan('forge', 2);
  assert.equal(forge.length, 6);
  assert.deepEqual(forge[5], { kind: 'golem', x: 0, z: -4.2, whenIndex: 2 });
  assert.deepEqual(spawnPlan('well', 2), []);
  assert.deepEqual(spawnPlan('sanctuary', 4), []);
});

test('spawnPlan does not mutate ROOM_SPAWNS', () => {
  spawnPlan('crypt', 0); spawnPlan('crypt', 4); spawnPlan('forge', 4);
  assert.equal(ROOM_SPAWNS.crypt.length, 5);
  assert.equal(ROOM_SPAWNS.forge.length, 6);
  assert.equal(ROOM_SPAWNS.crypt[4].whenIndex, 2);
});

test('roomTitle and roomRewardMeta moved intact', () => {
  assert.equal(roomTitle('courtyard'), 'Sunlit Courtyard');
  assert.equal(roomTitle('boss'), "Sovereign's Sanctum");
  assert.deepEqual(roomRewardMeta('boss'), { reward: 'boss', label: 'Final Boss · Sovereign' });
  assert.deepEqual(roomRewardMeta('crypt'), { reward: 'shards', label: 'Combat · Shards' });
});
