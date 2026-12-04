// Card #140 slice A (measurement tooling only). The survivor pilot's non-sentinel approach gains
// an opt-in sidestep so it rounds a solid prop instead of wedging on it. Slice A keeps the default
// `survivor` cells byte-identical (the #131 report and the committed fight-length rows stay valid),
// so this test enables the sidestep explicitly.
//
// Run: node --experimental-strip-types --test tests/pk-140-pilot-sidestep.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCell } from './harness/sweep-encounter.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';
import { buildRows } from '../scripts/sanctum-length-report.mjs';

const ENCOUNTER = 'area:sanctum';
const PILOT = 'survivor';
const CAP_SECONDS = 240;

// Committed SANCTUM-LEN.md row for FL-1, the unblocked control seed, plus its fightS from
// docs/pixel-knight/fight-length/results.jsonl. These are the old numbers, not new ones: an
// unblocked run must stay bit-identical after the sidestep is added.
const FL1 = { duration: 9.7, fightS: 8.45, firstHit: 1.25, hitsTaken: 3, damageFrames: 18 };

function runSanctum(seed) {
  return runCell({
    encounter: ENCOUNTER,
    seed,
    weight: DEFAULT_WEIGHT,
    pilot: PILOT,
    sidestep: true,
  });
}

test('PilotSidestep::blocked seeds engage the boss before the cap', async () => {
  // FL-2 and FL-4 are the two #131 seeds whose centre lane holds a scattered pillar solid. With the
  // straight-line approach the knight wedges on its near face and never reaches the 1.75 m attack
  // range; the sidestep rounds the prop and the boss takes damage.
  for (const seed of ['FL-2', 'FL-4']) {
    const cell = await runSanctum(seed);
    const [row] = buildRows([cell]);

    assert.ok(cell.presses > 0, seed + ' presses at the boss');
    assert.equal(row.classification, 'engaged', seed + ' damages the boss');
    assert.ok(row.bossHp !== null, seed + ' leaves the boss in the end-state list or dead');
    assert.ok(
      row.bossHp === 0 || (row.bossMax !== null && row.bossHp < row.bossMax),
      seed + ' boss HP is below full',
    );
    assert.ok(
      typeof cell.engageS === 'number' && cell.engageS > 0 && cell.engageS < CAP_SECONDS,
      seed + ' first exchange happens before the 240 s cap, got ' + cell.engageS,
    );
    assert.ok(cell.duration <= CAP_SECONDS, seed + ' run ends at or before the cap');
  }
});

test('PilotSidestep::the unblocked control seed is unchanged', async () => {
  // FL-1 has no solid on the spawn-to-boss lane, so the movement tracker never stays stuck and the
  // axes are exactly the straight steering they were before the sidestep existed.
  const cell = await runSanctum('FL-1');

  assert.equal(cell.ttk, FL1.duration, 'FL-1 still clears in the committed duration');
  assert.equal(cell.duration, FL1.duration, 'FL-1 still clears in the committed duration');
  assert.equal(cell.fightS, FL1.fightS, 'FL-1 still has the committed fight length');
  assert.equal(cell.engageS, FL1.firstHit, 'FL-1 still lands the first boss hit at the committed time');
  assert.equal(cell.hitsTaken, FL1.hitsTaken, 'FL-1 still takes the committed number of hits');
  assert.equal(cell.damageFrames, FL1.damageFrames, 'FL-1 still deals the committed damage frames');
});
