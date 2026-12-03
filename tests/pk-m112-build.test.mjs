// Card #112 MEAS: the fight-length harness can run a cell with a build. These tests pin the
// no-build path (unchanged) and prove the r3-t1 loadout reaches the knight's real stats.
//   node --experimental-strip-types --test tests/pk-m112-build.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCell } from './harness/sweep-encounter.mjs';
import { BUILDS } from '../scripts/fight-length.mjs';
import { computeBuildStats } from '../src/relics.ts';
import { defaultMeta } from '../src/meta.ts';
import { ensureSkills } from '../src/build.ts';
import { TUNE } from '../src/tune.ts';

const { DEFAULT_WEIGHT } = await import('../src/content/combatweight.ts');
const RESULTS = new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url);
const FIXED = { encounter: 'area:cloister', seed: 'FL-1', pilot: 'press' };

test('M112::test_no_build_unchanged', async () => {
  const committed = fs.readFileSync(RESULTS, 'utf8')
    .trim().split('\n').map((line) => JSON.parse(line))
    .find((cell) => cell.area === 'cloister' && cell.seed === FIXED.seed && cell.pilot === FIXED.pilot);
  assert.ok(committed, 'the fixed no-build cell is in the committed results');
  const cell = await runCell({ ...FIXED, weight: DEFAULT_WEIGHT });
  assert.equal(cell.fightS, committed.fightS, 'no build: fight time is exactly the committed number');
  assert.equal(cell.ttk, committed.ttk, 'no build: clear time is unchanged');
  assert.equal(cell.foeCount, committed.foeCount, 'no build: the same foes');
  assert.equal('build' in cell, false, 'a no-build cell does not gain a build field');
});

test('M112::test_build_applied', async () => {
  const build = BUILDS['r3-t1'];
  const meta = { ...defaultMeta(), skills: [...build.skills] };
  ensureSkills(meta);
  const expected = computeBuildStats(build.relics, meta);
  assert.ok(expected.maxHpBonus > 0, 'r3-t1 spends its tree tier on a Max HP node');
  assert.ok(expected.roomShields > 0, 'r3-t1 carries shield stats');
  const cell = await runCell({ ...FIXED, weight: DEFAULT_WEIGHT, build });
  assert.ok(cell.build, 'a build cell records the loadout it ran with');
  assert.deepEqual(new Set(cell.build.relics), new Set(build.relics), 'the relic list reached the run');
  assert.deepEqual(cell.build.skills, meta.skills, 'the owned skills reached the run');
  assert.equal(cell.build.maxHp, TUNE.playerHp + expected.maxHpBonus, 'the knight has the build Max HP');
  assert.equal(cell.build.maxShield, expected.roomShields, 'the knight has the build room shields');
  assert.notEqual(cell.build.maxHp, TUNE.playerHp, 'the build is not silently ignored');
});
