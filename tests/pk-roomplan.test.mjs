import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOM_SPAWNS, roomRewardMeta, roomTitle } from '../src/roomplan.ts';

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
    const plan = ROOM_SPAWNS[kind] ?? [];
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

test('roomTitle and roomRewardMeta moved intact', () => {
  assert.equal(roomTitle('courtyard'), 'Sunlit Courtyard');
  assert.equal(roomTitle('boss'), "Sovereign's Sanctum");
  assert.deepEqual(roomRewardMeta('boss'), { reward: 'boss', label: 'Final Boss · Sovereign' });
  assert.deepEqual(roomRewardMeta('crypt'), { reward: 'shards', label: 'Combat · Shards' });
});
