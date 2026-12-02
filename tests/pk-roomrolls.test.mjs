// Approved tests for O6. Bees must not edit this file.
// Seed stream must stay identical after makeBlueprint is removed.
// The first three visit counts consume the same rng.shuffle draws makeBlueprint used.
// Behaviour: the removed five-room helpers are gone from the live rooms module (not just its
// text), while game/docs source pins stay because they are documented seed guards.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { harnessImport } from './harness/game.mjs';

const { SeededRng } = await import('../src/rng.ts');
const R = await import('../src/core/roomrolls.ts');

const PINS = {"o6-daily-pin": [0.468479439150542, 0.630054694134742, 0.376559654250741, 0.6921536091249436, 0.7487471459899098, 0.1495640545617789, 0.1256041203159839, 0.7557111578062177, 0.342032715678215, 0.21306370245292783, 0.8210684098303318, 0.8964333187323064, 0.44684576196596026, 0.9384249786380678, 0.012980869971215725, 0.20946198259480298, 0.6273348389659077, 0.9209947842173278, 0.07697673793882132, 0.030930719804018736, 0.6590338326059282, 0.8190468044485897, 0.7714856574311852, 0.44268614146858454, 0.2675523110665381, 0.27321586944162846, 0.9333422624040395, 0.7653855802491307, 0.3216498256660998, 0.5301899388432503, 0.1230243428144604, 0.9081595886964351], "DAILY-2026-12-01": [0.7194643190596253, 0.5114311205688864, 0.10654842364601791, 0.3269210131838918, 0.45457842596806586, 0.13274012273177505, 0.9911575664300472, 0.12503136531449854, 0.8634994204621762, 0.6067614271305501, 0.35126364533789456, 0.25335022853687406, 0.533596107037738, 0.2220903083216399, 0.11673848307691514, 0.8375360092613846, 0.5352992750704288, 0.52639898378402, 0.8736438760533929, 0.17758058477193117, 0.4548485295381397, 0.7280685428995639, 0.22872448107227683, 0.6289654751308262, 0.020344694377854466, 0.4987013104837388, 0.17265152698382735, 0.3469384959898889, 0.6445822580717504, 0.4998579772654921, 0.7354599256068468, 0.5264013872947544]};

test('RoomRolls::test_fixed_seeds_match_prechange_stream', () => {
  for (const [seed, expected] of Object.entries(PINS)) {
    const rng = new SeededRng(seed);
    for (let i = 0; i < 8; i++) R.advanceLegacyRoomRolls(rng, i);
    const next = Array.from({ length: 32 }, () => rng.next());
    assert.deepEqual(next, expected, seed);
  }
});

test('RoomRolls::test_no_dead_5room_exports_remain', async () => {
  const rooms = await harnessImport('../../src/rooms.ts');
  assert.ok(!('TOTAL_ROOMS' in rooms), 'TOTAL_ROOMS is not exported');
  assert.ok(!('makeBlueprint' in rooms), 'makeBlueprint is not exported');
  const game = readFileSync(new URL('../src/game.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(game, /\bTOTAL_ROOMS\b/);
  assert.doesNotMatch(game, /\bmakeBlueprint\b/);
  assert.doesNotMatch(game, /\bsrc\/world\.ts\b/);
  assert.ok(!existsSync(new URL('../src/world.ts', import.meta.url)));
  const arch = readFileSync(new URL('../docs/pixel-knight/ARCHITECTURE.md', import.meta.url), 'utf8');
  const how = readFileSync(new URL('../docs/pixel-knight/HOWTO.md', import.meta.url), 'utf8');
  assert.doesNotMatch(arch, /\bmakeBlueprint\b/);
  assert.doesNotMatch(how, /\bmakeBlueprint\b/);
});
