// Behaviour: the foe step (src/enemy.ts) runs with no renderer. It only writes a FoeView port,
// so this suite hand-builds a fake view and imports nothing but the enemy module. See L2 in
// docs/pixel-knight/PORT-AUDIT.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEnemy, updateEnemy, strikeEnemy, separateEnemies, hasAnyStatus, wakeBoss } from '../src/enemy.ts';

const bounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };
const DT = 1 / 60;

function fakeView() {
  const node = () => ({ visible: false, position: { y: 0, set() {} }, rotation: { y: 0 }, scale: { setScalar() {} } });
  const color = () => ({ value: { set() {} } });
  return {
    mesh: node(),
    lane: { mesh: node(), fill: { value: 0 }, color: color() },
    disc: { mesh: node(), progress: { value: 0 }, color: color() },
    walking: { value: 0 },
    alert: { value: 0 },
    flash: { value: 0 },
    scaleX: { value: 1 },
    scaleY: { value: 1 },
    tint: color(),
    emissive: color(),
    model: null,
  };
}

const make = (kind, x = 0, z = 0) => createEnemy(kind, x, z, fakeView(), bounds);
const step = (e) => updateEnemy(e, DT, 1, 0, [], true, false, 0, 1);

test('FoeStep::test_spawn_stats_match_bestiary_numbers', () => {
  const beetle = make('beetle');
  assert.equal(beetle.hp, 5);
  assert.equal(beetle.r, 0.56);
  const golem = make('golem');
  assert.equal(golem.hp, 8);
  assert.equal(golem.r, 0.78);
  const boss = make('boss');
  assert.equal(boss.hp, 18);
  assert.equal(boss.r, 1.05);
  assert.equal(boss.state, 'sleep');
});

test('FoeStep::test_telegraph_then_recover_timing', () => {
  const e = make('beetle');
  e.state = 'patrol';
  e.stateT = 2;
  step(e);
  assert.equal(e.state, 'tele', 'a close player starts a telegraph');
  assert.equal(e.view.alert.value, 1, 'the alert slot is written through the view');
  assert.equal(e.view.lane.mesh.visible, true, 'a charge telegraph shows the lane');
  const teleDur = e.teleDur;
  assert.ok(teleDur > 0, 'tele seconds are set');
  let t = 0;
  while (e.state === 'tele' && t < teleDur + 1) {
    step(e);
    t += DT;
  }
  assert.notEqual(e.state, 'tele', 'the telegraph ends');
  assert.ok(Math.abs(t - teleDur) <= 3 * DT, `tele lasted ${t.toFixed(3)}s against ${teleDur}s`);
  for (let i = 0; i < 600 && e.state !== 'recover'; i++) step(e);
  assert.equal(e.state, 'recover', 'the move ends in recover');
  assert.equal(e.view.lane.mesh.visible, false, 'the lane hides once the move is over');
});

test('FoeStep::test_strike_reduces_hp_and_opens_a_break', () => {
  const e = make('beetle');
  const hp = e.hp;
  assert.equal(strikeEnemy(e, 1, 1, 0, 1, false, 0), 'hit');
  assert.equal(e.hp, hp - 1);
  assert.equal(e.view.flash.value, 1, 'the hit flash goes through the view');
  const brittle = make('skeleton');
  assert.equal(strikeEnemy(brittle, 1, 1, 0, 1, false, brittle.poiseMax), 'hit');
  assert.equal(brittle.broken, true, 'a full poise hit opens a break');
  const doomed = make('wisp');
  assert.equal(strikeEnemy(doomed, 99, 1, 0), 'kill');
  assert.equal(doomed.alive, false);
});

test('FoeStep::test_separate_pushes_overlapping_foes_apart', () => {
  const a = make('beetle', 0, 0);
  const b = make('beetle', 0.1, 0);
  const before = Math.hypot(b.x - a.x, b.z - a.z);
  separateEnemies([a, b]);
  const after = Math.hypot(b.x - a.x, b.z - a.z);
  assert.ok(after > before, `distance ${before} -> ${after}`);
});

test('FoeStep::test_status_and_boss_wake', () => {
  const e = make('beetle');
  assert.equal(hasAnyStatus(e), false);
  e.burnT = 1;
  assert.equal(hasAnyStatus(e), true);
  const boss = make('boss');
  assert.equal(boss.awake, false);
  wakeBoss(boss);
  assert.equal(boss.awake, true);
  assert.equal(boss.state, 'idle');
});
