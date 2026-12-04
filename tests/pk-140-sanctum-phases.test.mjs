// Sovereign Beetle length, slice C (card #140):
//   node --experimental-strip-types --test tests/pk-140-sanctum-phases.test.mjs
// The boss gets a third phase at one third health, its add waves grow from the phase data, and the
// boss is warded while a shade from its current wave is alive. The last test is the card's
// red/green: the six sanctum seeds engage and their mean fight length lands in the 60-90 s band.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport } from './harness/game.mjs';
import { collectReport } from '../scripts/sanctum-length-report.mjs';

const enemyModule = await harnessImport('../../src/enemy.ts');
const phases = await harnessImport('../../src/core/foephases.ts');
const foes = await harnessImport('../../src/content/foes.ts');
const { fakeFoeView } = await import('./harness/foeview.mjs');

const bounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };

function spawnBoss() {
  const foe = enemyModule.createEnemy('boss', 0, 0, fakeFoeView(), bounds, false, 1, 'sovereign');
  foe.awake = true;
  foe.state = 'idle';
  foe.stateT = 0;
  return foe;
}

test('SanctumPhases::test_boss_has_three_phases_and_growing_add_waves', () => {
  const rows = foes.FOE_PHASES.boss;
  assert.equal(rows.length, 3, 'phase 1, 2 and 3');
  assert.deepEqual(rows.map((row) => row.atHp), [1, 0.66, 0.33], 'three thresholds');
  assert.equal(rows[0].adds, undefined, 'the whole-health row has no add wave');
  assert.equal(rows[1].adds, 2, 'phase 2 calls two shades');
  assert.equal(rows[2].adds, 3, 'phase 3 calls three shades');
});

test('SanctumPhases::test_each_crossing_cues_addwave_once', () => {
  const foe = spawnBoss();
  const max = foe.maxHp;

  // Cross 0.66 from just above it.
  foe.hp = Math.ceil(max * 0.67);
  foe.cue = null;
  foe.invuln = 0;
  const toPhase2 = foe.hp - Math.floor(max * 0.65);
  assert.equal(enemyModule.strikeEnemy(foe, toPhase2, 1, 0, 1, false, 0), 'hit');
  assert.equal(phases.phaseIndex(foe), 1);
  assert.equal(foe.didPhase, 1);
  assert.equal(foe.cue, 'addwave', 'the 0.66 crossing calls a wave');

  // Cross 0.33 from just above it.
  foe.cue = null;
  foe.invuln = 0;
  foe.hp = Math.ceil(max * 0.34);
  assert.equal(phases.phaseIndex(foe), 1, 'still in phase 2 before the hit');
  const toPhase3 = foe.hp - Math.floor(max * 0.32);
  assert.equal(enemyModule.strikeEnemy(foe, toPhase3, 1, 0, 1, false, 0), 'hit');
  assert.equal(phases.phaseIndex(foe), 2);
  assert.equal(foe.didPhase, 2);
  assert.equal(foe.cue, 'addwave', 'the 0.33 crossing calls another wave');

  // No second wave for the same phase.
  foe.cue = null;
  foe.invuln = 0;
  assert.equal(enemyModule.strikeEnemy(foe, 1, 1, 0, 1, false, 0), 'hit');
  assert.notEqual(foe.cue, 'addwave', 'the wave fires once per phase entry');
});

test('SanctumPhases::test_wave_obligation_survives_the_transient_cue', () => {
  const foe = spawnBoss();
  const max = foe.maxHp;

  // Cross 0.66: strikeEnemy announces the wave only through the cue it sets that frame.
  foe.hp = Math.ceil(max * 0.67);
  foe.cue = null;
  foe.invuln = 0;
  enemyModule.strikeEnemy(foe, foe.hp - Math.floor(max * 0.65), 1, 0, 1, false, 0);
  assert.equal(phases.bossWaveDue(foe), true, 'crossing 0.66 owes the two-shade wave');

  // updateEnemy clears cue at the top of every frame, so the cue alone cannot be the only record.
  foe.invuln = 0;
  enemyModule.updateEnemy(foe, 1 / 60, 3, 0, [], true, false, 0, 1);
  assert.notEqual(foe.cue, 'addwave', 'the crossing cue does not survive the next frame');
  assert.equal(phases.bossWaveDue(foe), true, 'the wave is still owed after the cue is wiped');

  // Marking the wave spawned clears the obligation, so it cannot fire twice.
  foe.wavePhase = foe.didPhase;
  assert.equal(phases.bossWaveDue(foe), false, 'a spawned wave is not owed twice');

  // The 0.33 crossing owes the three-shade wave the same way.
  foe.hp = Math.ceil(max * 0.34);
  foe.cue = null;
  foe.invuln = 0;
  enemyModule.strikeEnemy(foe, foe.hp - Math.floor(max * 0.32), 1, 0, 1, false, 0);
  assert.equal(foe.didPhase, 2);
  assert.equal(phases.bossWaveDue(foe), true, 'crossing 0.33 owes the three-shade wave');
  foe.invuln = 0;
  enemyModule.updateEnemy(foe, 1 / 60, 3, 0, [], true, false, 0, 1);
  assert.equal(phases.bossWaveDue(foe), true, 'the second wave is still owed after the cue is wiped');
});

test('SanctumPhases::test_boss_ward_tracks_only_its_live_wave_shades', () => {
  const boss = { id: 7, waveId: 101 };
  const wave = { alive: true, kind: 'shade', summonedBy: 7, waveId: 101 };

  assert.equal(phases.bossWarded(boss, [wave]), true, 'a live wave shade wards the boss');
  assert.equal(phases.bossWarded(boss, []), false, 'no shades means no ward');
  assert.equal(phases.bossWarded(boss, [{ ...wave, alive: false }]), false, 'the last shade died');
  assert.equal(phases.bossWarded(boss, [{ ...wave, waveId: 100 }]), false, 'an older wave does not ward');
  assert.equal(phases.bossWarded(boss, [{ ...wave, summonedBy: 8 }]), false, 'another summoner does not ward');
  assert.equal(phases.bossWarded({ id: 7 }, [wave]), false, 'a boss with no wave is not warded');
  assert.equal(
    phases.bossWarded(boss, [{ alive: true, kind: 'moth', summonedBy: 7, waveId: 101 }]),
    false,
    'only wave shades count',
  );
});

test('SanctumPhases::test_mean_fight_length_in_band', async () => {
  const report = await collectReport();
  assert.equal(report.rows.length, 6, 'all six survivor seeds are measured');
  assert.equal(report.summary.engaged, 6, 'all six seeds engage the boss');
  assert.equal(report.summary.notEngaged, 0, 'no seed stalls outside the fight');
  assert.equal(report.summary.cleared, 6, 'all six seeds finish the fight');

  const fights = report.rows.map((row) => row.fightS);
  assert.ok(fights.every((value) => typeof value === 'number'), 'every seed has a fight time');
  const mean = fights.reduce((sum, value) => sum + value, 0) / fights.length;
  assert.ok(
    mean >= 60 && mean <= 90,
    'mean sanctum fight is 60-90 s, got ' + mean.toFixed(1) + ' s',
  );
});
