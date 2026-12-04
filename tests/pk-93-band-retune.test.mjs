// Card #93 BAND-RETUNE (Kyle 2026-12-04, 12:55 and 2:03 PM ET). Run:
//   node --experimental-strip-types --test tests/pk-93-band-retune.test.mjs
//
// - saltglass-cache: AREA_SQUAD_ADDS makes the lineup burrower, charger, splitter, burrower, splitter, and
//   AREA_SQUAD_SPOTS moves that room's fourth squad spot to (1.6,-3.8). The shared fourth spot
//   (0.2,-6.8) is never reached there on FL-2 (the foe stays in patrol at full HP and the cell
//   caps), so any 4+ foe lineup failed without the override. Measured 12.4-15.1 s on FL-1..FL-6.
// - courtyard and forge: +2 weak fodder each (AREA_EXTRA_FODDER, skeleton/mite through the
//   rules.extraFoes loop). Kyle accepts both rooms short of the band; the other short standard
//   rooms wait for new room mechanics (card #148), not more foes or HP.
// - Both additions roll on a side generator, so the shared room RNG and every other room's
//   pinned numbers are unchanged (tests/pk-p56-remeasure.test.mjs and the band tests guard that).
//
// Mutations that turn this red: delete AREA_SQUAD_SPOTS['saltglass-cache'] (FL-2 caps, the band
// and clear assertions fail), or delete AREA_EXTRA_FODDER's courtyard/forge entries (foe counts
// drop by 2 on every seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell } from './harness/sweep-encounter.mjs';

const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const { AREA_SQUADS, AREA_SQUAD_ADDS, AREA_SQUAD_SPOTS, AREA_EXTRA_FODDER } = await import('../src/areadress.ts');
const { AREAS } = await import('../src/content/areas.ts');
const FL = await import('../scripts/fight-length.mjs');

const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];

test('BandRetune93::test_tables', () => {
  const ids = new Set(AREAS.map((a) => a.id));
  for (const t of [AREA_SQUAD_ADDS, AREA_SQUAD_SPOTS, AREA_EXTRA_FODDER]) for (const k of Object.keys(t)) assert.ok(ids.has(k), `${k} is an area`);
  assert.deepEqual([...AREA_SQUADS['saltglass-cache'], ...AREA_SQUAD_ADDS['saltglass-cache']], ['burrower', 'charger', 'splitter', 'burrower', 'splitter']);
  assert.deepEqual([...AREA_SQUAD_SPOTS['saltglass-cache'][3]], [1.6, -3.8]);
  assert.equal(AREA_SQUAD_SPOTS['gale-aerie'], undefined, "gale-aerie keeps the shared spots");
  assert.deepEqual({ ...AREA_EXTRA_FODDER }, { courtyard: 2, forge: 2 });
});

test('BandRetune93::test_saltglass_every_seed_in_band', async () => {
  const [lo, hi] = FL.bandRange('saltglass-cache', 'standard');
  for (const seed of SEEDS) {
    const c = await runCell({ encounter: 'area:saltglass-cache', seed, weight: DEFAULT_WEIGHT, pilot: 'survivor' });
    console.log(`SALT seed=${seed} fightS=${c.fightS} foes=${c.foeCount}/${c.foesSeen} left=${JSON.stringify(c.left)}`);
    assert.equal(c.survived, true, `${seed}: survivor pilot does not fall`);
    assert.deepEqual(c.left, [], `${seed}: every foe is down`);
    assert.equal(c.foeCount, 5, `${seed}: five-foe lineup`);
    assert.ok(c.fightS >= lo && c.fightS <= hi, `${seed}: fightS ${c.fightS} s inside ${lo}-${hi} s`);
  }
});

// Foe counts with +2 fodder, measured on main 5c87c6d (SW93g): base counts were courtyard
// 5,5,6,5,7,7 and forge 7,7,8,7,9,9.
const FODDER_FOES = { courtyard: [7, 7, 8, 7, 9, 9], forge: [9, 9, 10, 9, 11, 11] };

for (const area of ['courtyard', 'forge']) {
  test(`BandRetune93::test_${area}_fodder_clears`, async () => {
    for (const [i, seed] of SEEDS.entries()) {
      const c = await runCell({ encounter: `area:${area}`, seed, weight: DEFAULT_WEIGHT, pilot: 'survivor' });
      console.log(`FODDER ${area} seed=${seed} fightS=${c.fightS} foes=${c.foeCount}/${c.foesSeen} left=${JSON.stringify(c.left)}`);
      assert.equal(c.foeCount, FODDER_FOES[area][i], `${seed}: ${area} has its +2 fodder`);
      assert.equal(c.survived, true, `${seed}: survivor pilot does not fall`);
      assert.ok(c.ttk !== null, `${seed}: ${area} clears (sleeping statues aside); left ${JSON.stringify(c.left)}`);
    }
  });
}
