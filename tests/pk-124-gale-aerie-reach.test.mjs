// Gale Aerie reachability (card #124). Run:
//   node --experimental-strip-types --test tests/pk-124-gale-aerie-reach.test.mjs
//
// Before the fix, the survivor pilot capped at 150 s on FL-1, FL-4, FL-5 and FL-6 with a Rime
// Cantor and a Gale Swooper still at full 5/5 HP. The second swooper spawned at (0.26,-8.74)
// behind the elite room's solid crystal at (0,-7.8). The pilot wedged on the crystal's north
// face at z=-6.78 (0.42 m player radius) and stood 1.96 m from the swooper, just outside the
// harness's 1.75 m attack band, so it never swung; the caster held its ~6.2 m stand-off.
//
// Mutation that turns this red: restore `size: 'large'` for gale-aerie in src/content/areas.ts.
// The swooper's spawn scales back behind the crystal and FL-1/4/5/6 cap with the two untouched
// foes, so their `ttk !== null` and `left` assertions fail.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell } from './harness/sweep-encounter.mjs';

const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');

const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];

test('GaleAerieReach::test_all_seeds_clear', async () => {
  for (const seed of SEEDS) {
    const c = await runCell({
      encounter: 'area:gale-aerie',
      seed,
      weight: DEFAULT_WEIGHT,
      pilot: 'survivor',
    });
    assert.equal(c.pilot, 'survivor');
    assert.equal(c.survived, true, `${seed}: the survivor pilot does not fall`);
    assert.equal(c.capped, false, `${seed}: gale-aerie does not hit the 150 s cap`);
    assert.ok(c.ttk !== null, `${seed}: gale-aerie clears; left ${JSON.stringify(c.left)}`);
    assert.deepEqual(c.left, [], `${seed}: every foe is down, none left at full HP`);
    const untouched = c.left.filter((foe) => {
      const hp = foe.match(/:(\d+)\/(\d+)@/);
      return hp !== null && hp[1] === hp[2];
    });
    assert.deepEqual(untouched, [], `${seed}: no foe ends the encounter at full HP with zero hits`);
    assert.ok(c.damageFrames > 0, `${seed}: the roster took damage`);
    assert.ok(c.foesSeen >= 4, `${seed}: the whole four-foe roster was engaged`);
    assert.deepEqual(c.weight, { ...DEFAULT_WEIGHT }, `${seed}: measured on the shipped feel`);
  }
});
