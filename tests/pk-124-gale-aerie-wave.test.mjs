// Gale Aerie second swooper wave (card #124, Kyle 2026-12-04: "add a second swooper wave" so the
// room lands in the 25-45 s named-elite band from #87). Run:
//   node --experimental-strip-types --test tests/pk-124-gale-aerie-wave.test.mjs
//
// The opening pack (harrier, swooper, caster, swooper) clears in about 8.5 s of fight time on
// FL-1..FL-6, 16.5 s under the band floor. AREA_SECOND_WAVE['gale-aerie'] in src/areadress.ts
// spawns once when that pack is down; the room clears only after the wave falls too.
//
// Mutation that turns this red: empty AREA_SECOND_WAVE['gale-aerie'] (or delete the entry). The
// room clears on the opening pack alone, fightS drops back to about 8.5 s on every seed and the
// per-seed band assertion fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell } from './harness/sweep-encounter.mjs';

const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const { AREA_SECOND_WAVE, AREA_SQUADS } = await import('../src/areadress.ts');

const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];
const BAND = { min: 25, max: 45 };

test('GaleAerieWave::test_second_wave_is_swoopers', () => {
  const wave = AREA_SECOND_WAVE['gale-aerie'] ?? [];
  assert.ok(wave.length > 0, 'gale-aerie has a second wave');
  for (const foe of wave) assert.equal(foe.kind, 'swooper', 'the second wave is swoopers only');
});

test('GaleAerieWave::test_every_seed_in_named_elite_band', async () => {
  const wave = AREA_SECOND_WAVE['gale-aerie'] ?? [];
  const roster = (AREA_SQUADS['gale-aerie'] ?? []).length + wave.length;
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
    assert.ok(c.foesSeen >= roster, `${seed}: opening pack and second wave were all engaged (${c.foesSeen}/${roster})`);
    assert.ok(c.fightS >= BAND.min && c.fightS <= BAND.max, `${seed}: fightS ${c.fightS} s is inside the ${BAND.min}-${BAND.max} s named-elite band`);
  }
});
