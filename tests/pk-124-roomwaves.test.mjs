// Room waves moved out of game.ts (card #124, Kyle 2026-12-04: "move the wave code out of game.ts
// into a small module", no line-cap raise). src/core/roomwaves.ts decides which extra wave spawns
// once a room is otherwise clear; game.ts only spawns what nextRoomWave() returns. Run:
//   node --experimental-strip-types --test tests/pk-124-roomwaves.test.mjs
//
// Mutations that turn this red: drop the `!input.areaCleared` guard (the wave returns on a
// cleared revisit), put the swarm check before the area wave (the swarm pack spawns first), or
// delete AREA_THIRD_WAVE['gale-aerie'] (Kyle 2026-12-04 19:36 ET: "Add one swooper wave").
//
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { nextRoomWave } = await import('../src/core/roomwaves.ts');
const GAME = fs.readFileSync(new URL('../src/game.ts', import.meta.url), 'utf8');
const base = { areaId: 'gale-aerie', kind: 'elite', wave: 0, swarm: false, areaCleared: false };

test('RoomWaves::test_gale_aerie_second_wave_is_seven_elite_swoopers_once', () => {
  const w = nextRoomWave(base);
  assert.equal(w.wave, 1);
  assert.equal(w.foes.length, 7);
  assert.ok(w.foes.every(([kind, , , elite]) => kind === 'swooper' && elite === true));
  assert.equal(nextRoomWave({ ...base, areaCleared: true }), null, 'never on a revisit of a cleared area');
});

test('RoomWaves::test_gale_aerie_third_wave_is_seven_elite_swoopers_once', () => {
  const w = nextRoomWave({ ...base, wave: 1 });
  assert.equal(w.wave, 2);
  assert.equal(w.foes.length, 7);
  assert.ok(w.foes.every(([kind, , , elite]) => kind === 'swooper' && elite === true));
  const second = nextRoomWave(base).foes.map(([, x, z]) => [x, z]);
  assert.deepEqual(w.foes.map(([, x, z]) => [x, z]), second, 'third wave stands on the second wave spots (inside the cleared envelope)');
  assert.equal(nextRoomWave({ ...base, wave: 2 }), null, 'no fourth wave without the Swarm Pact');
  assert.equal(nextRoomWave({ ...base, wave: 1, areaCleared: true }), null, 'never on a revisit of a cleared area');
});

test('RoomWaves::test_swarm_pact_follows_the_area_wave', () => {
  assert.equal(nextRoomWave({ ...base, swarm: true }).foes.length, 7, 'area wave first');
  assert.equal(nextRoomWave({ ...base, swarm: true, wave: 1 }).foes.length, 7, 'area third wave second');
  const swarm = nextRoomWave({ ...base, swarm: true, wave: 2 });
  assert.equal(swarm.wave, 3);
  assert.deepEqual(swarm.foes.map((f) => f[0]), ['shade', 'moth']);
  assert.equal(nextRoomWave({ ...base, swarm: true, wave: 3 }), null);
});

test('RoomWaves::test_swarm_pact_unchanged_for_other_rooms', () => {
  const room = (kind) => ({ areaId: 'courtyard', kind, wave: 0, swarm: true, areaCleared: false });
  assert.deepEqual(nextRoomWave(room('courtyard')).foes, [['shade', -2.2, -2.4, false], ['beetle', 2.4, -3.2, false]]);
  assert.deepEqual(nextRoomWave(room('forge')).foes, [['moth', -2.1, -4.2, false], ['wisp', 2.2, -5.1, false]]);
  assert.deepEqual(nextRoomWave(room('crypt')).foes, [['shade', 0.2, -3.4, false], ['skeleton', 3.1, -4.6, false]]);
  assert.deepEqual(nextRoomWave({ ...room('elite'), areaId: 'belfry' }).foes, [['shade', -2.2, -3.2, true], ['moth', 2.4, -4.4, false]]);
  assert.equal(nextRoomWave(room('puzzle')), null);
  assert.equal(nextRoomWave({ ...room('courtyard'), swarm: false }), null);
  assert.equal(nextRoomWave({ ...room('courtyard'), wave: 1 }), null);
});

test('RoomWaves::test_game_ts_delegates_to_the_module', () => {
  assert.match(GAME, /import \{ nextRoomWave \} from '\.\/core\/roomwaves'/);
  assert.doesNotMatch(GAME, /AREA_SECOND_WAVE|waveKinds|Swarm Pact — the next pack/, 'no wave data or rules left in game.ts');
});
