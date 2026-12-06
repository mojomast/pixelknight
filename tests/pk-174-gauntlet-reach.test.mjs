// Approved test (coordinator, card #174). Run:
//   node --experimental-strip-types --test tests/pk-174-gauntlet-reach.test.mjs
// The gauntlet survivor cells stalled at the 150 s cap with a sentinel never hit: the survivor pilot circles a Prism
// Sentinel from any distance, and with a solid prop between the pilot and the sentinel both circling directions push
// into the prop, so the pilot wedged and never reached the sentinel's rear arc. The fix is in the pilot only: with the
// opt-in `sidestep`, a sentinel farther than the circling range is approached like any other foe (rounding the prop).
// No foe, HP, gameplay or band value changes; the default pilot is untouched, so every other area's cells keep their rows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCell } from './harness/sweep-encounter.mjs';

const FL = await import('../scripts/fight-length.mjs');
const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const RESULTS = new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url);
const gauntlet = () => fs.readFileSync(RESULTS, 'utf8').trim().split('\n').map((l) => JSON.parse(l))
  .filter((x) => x.area === 'gauntlet' && x.pilot === 'survivor');

test('GauntletReach::the survivor pilot with sidestep reaches the sentinel on FL-4 and clears the arena', async () => {
  const c = await runCell({ encounter: 'area:gauntlet', seed: 'FL-4', weight: DEFAULT_WEIGHT, pilot: 'survivor', sidestep: true });
  assert.equal(c.arenaCleared, true, 'the arena is cleared, sentinel included');
  assert.ok(c.ttk !== null && c.fightS > 0 && c.capped === false, 'the run ends on the clear, not on the 150 s cap');
  assert.deepEqual(c.left, [], 'no foe is left alive');
});

test('GauntletReach::the default pilot is unchanged: sidestep stays opt-in', async () => {
  const c = await runCell({ encounter: 'area:gauntlet', seed: 'FL-4', weight: DEFAULT_WEIGHT, pilot: 'survivor' });
  assert.equal(c.capped, true, 'without the opt-in the pilot still wedges on the prop (same as before #174)');
  assert.deepEqual(c.left, ['sentinel:patrol:7/7@12.1,-9.7']);
});

test('GauntletReach::only the gauntlet follow-up cells use the sidestep', () => {
  assert.deepEqual(FL.FOLLOW_UP_SIDESTEP, ['gauntlet']);
});

test('GauntletReach::the committed gauntlet survivor cells clear on at least 3 of 6 seeds, FL-4 included, and FL-4 reproduces', async () => {
  const cells = gauntlet();
  assert.equal(cells.length, 6);
  assert.ok(cells.filter((x) => x.arenaCleared).length >= 3, 'at least 3 of 6 clear');
  const fl4 = cells.find((x) => x.seed === 'FL-4');
  assert.equal(fl4.arenaCleared, true, 'FL-4, the diagnosed stall, clears');
  const again = await runCell({ encounter: 'area:gauntlet', seed: 'FL-4', weight: DEFAULT_WEIGHT, pilot: 'survivor', sidestep: true });
  assert.equal(again.fightS, fl4.fightS, 'the committed FL-4 row is a real run of the sidestep pilot');
  for (const c of cells) assert.ok(c.fightS === null || c.duration < 150, 'a cleared run did not hit the cap');
});
