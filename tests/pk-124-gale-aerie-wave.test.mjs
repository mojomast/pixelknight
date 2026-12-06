// Gale Aerie swooper waves (card #124). Kyle 2026-12-04: "add a second swooper wave"; one swooper
// wave plateaus near 20 s (4-8 elites: 13-22 s across FL-1..FL-6), so at 11:16 ET he accepted about
// 20 s with a 15-25 s band. At 19:36 ET he replaced that: "Add one swooper wave and move gale-aerie
// to the 25-45 s named-elite band". So: 7 elite swoopers in the second wave, 7 more in a third wave
// on the same spots, and gale-aerie uses #87's 25-45 s named-elite band (no AREA_BANDS override). Run:
//   node --experimental-strip-types --test tests/pk-124-gale-aerie-wave.test.mjs
//
// The opening pack (harrier, swooper, caster, swooper) clears in about 8.5 s of fight time on
// FL-1..FL-6. AREA_SECOND_WAVE['gale-aerie'] in src/areadress.ts spawns once when that pack is down,
// AREA_THIRD_WAVE['gale-aerie'] once the second wave is down; the room clears only after both fall.
// Measured (bee X124, survivor): 27.62-36.02 s on FL-1..FL-6 with the third wave, 16.75-21.55 s without.
//
// Mutation that turns this red: empty AREA_THIRD_WAVE['gale-aerie'] (or delete the entry). The room
// clears after the second wave, fightS drops to 16.75-21.55 s on every seed and the per-seed band
// assertion fails (all six seeds under 25 s).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell } from './harness/sweep-encounter.mjs';

const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const { AREA_SECOND_WAVE, AREA_THIRD_WAVE, AREA_SQUADS } = await import('../src/areadress.ts');

const FL = await import('../scripts/fight-length.mjs');
const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];
const [lo, hi] = FL.bandRange('gale-aerie', 'elite');
const BAND = { min: lo, max: hi };

test('GaleAerieWave::test_second_wave_is_swoopers', () => {
  const wave = AREA_SECOND_WAVE['gale-aerie'] ?? [];
  assert.ok(wave.length > 0, 'gale-aerie has a second wave');
  for (const foe of wave) assert.equal(foe.kind, 'swooper', 'the second wave is swoopers only');
  assert.equal(wave.length, 7, 'Kyle 2026-12-04: seven swoopers');
  assert.ok(wave.every((f) => f.elite), 'all seven are elite');
  assert.deepEqual(BAND, { min: 25, max: 45 }, 'gale-aerie uses the named-elite band (Kyle 2026-12-04 19:36 ET)');
});

test('GaleAerieWave::test_third_wave_is_swoopers_on_reached_spots', () => {
  const second = AREA_SECOND_WAVE['gale-aerie'] ?? [];
  const third = AREA_THIRD_WAVE['gale-aerie'] ?? [];
  assert.equal(third.length, 7, 'Kyle 2026-12-04 19:36 ET: one more swooper wave (seven elites)');
  for (const foe of third) assert.equal(foe.kind, 'swooper', 'the third wave is swoopers only');
  assert.ok(third.every((f) => f.elite), 'all seven are elite');
  assert.deepEqual(third.map((f) => [f.x, f.z]), second.map((f) => [f.x, f.z]), 'third-wave spots are the second-wave spots the knight already reaches');
});

test('GaleAerieWave::test_every_seed_in_named_elite_band', async () => {
  const wave = AREA_SECOND_WAVE['gale-aerie'] ?? [];
  const roster = (AREA_SQUADS['gale-aerie'] ?? []).length + wave.length + (AREA_THIRD_WAVE['gale-aerie'] ?? []).length;
  const cells = [];
  for (const seed of SEEDS) {
    const c = await runCell({ encounter: 'area:gale-aerie', seed, weight: DEFAULT_WEIGHT, pilot: 'survivor' });
    console.log(`GALE seed=${seed} fightS=${c.fightS} ttk=${c.ttk} foesSeen=${c.foesSeen} hpLeft=${c.hpLeft} left=${JSON.stringify(c.left)}`);
    cells.push([seed, c]);
  }
  for (const [seed, c] of cells) {
    assert.equal(c.survived, true, `${seed}: the survivor pilot does not fall`);
    assert.ok(c.ttk !== null, `${seed}: gale-aerie clears; left ${JSON.stringify(c.left)}`);
    assert.deepEqual(c.left, [], `${seed}: every foe is down`);
    assert.ok(c.foesSeen >= roster, `${seed}: opening pack, second and third waves were all engaged (${c.foesSeen}/${roster})`);
    assert.ok(c.fightS >= BAND.min && c.fightS <= BAND.max, `${seed}: fightS ${c.fightS} s is inside gale-aerie's ${BAND.min}-${BAND.max} s band`);
  }
});
