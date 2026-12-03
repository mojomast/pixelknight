// Approved tests for O5. Bees must not edit this file.
// Flinch cooldown, pack separation, and first-encounter counter tips live in src/core/foerules.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const F = await import('../src/core/foerules.ts');
const { BESTIARY } = await import('../src/bestiary.ts');

test('FoeRules::test_boss_five_lights_can_act_within_decision_timer', () => {
  const e = F.createFeelState({ kind: 'boss' });
  // Five light hits, 0.08s apart, the pattern that stunlocks today (hurt lasts 0.22s).
  for (let i = 0; i < 5; i++) {
    F.applyLightHit(e);
    F.tickFeel(e, 0.08);
  }
  // From the first hit: 0.22s hurt + 0.68s idle decision = 0.90s. After 0.40s of hits, 0.50s remains.
  F.tickFeel(e, 0.50);
  assert.equal(F.canDecide(e), true, 'boss should be able to start an attack by t=0.90s after the first light');
});

test('FoeRules::test_two_foes_on_one_point_separate_beyond_radii', () => {
  const a = { x: 0, z: 0, r: 0.56 };
  const b = { x: 0, z: 0, r: 0.46 };
  F.separatePair(a, b);
  const d = Math.hypot(a.x - b.x, a.z - b.z);
  assert.ok(d >= a.r + b.r - 1e-9, `distance ${d} should be at least ${a.r + b.r}`);
  assert.ok(d > 0, 'they must actually move');
});

test('FoeRules::test_first_encounter_shows_each_counter_once', () => {
  assert.equal(BESTIARY.filter((f) => f.counter && f.counter.length > 0).length, 22); // #82 adds ashbound
  const seen = new Set();
  const first = F.counterTip(seen, 'beetle', BESTIARY);
  assert.equal(first, BESTIARY.find((f) => f.kind === 'beetle').counter);
  assert.equal(F.counterTip(seen, 'beetle', BESTIARY), null, 'second encounter is silent');
  const moth = F.counterTip(seen, 'moth', BESTIARY);
  assert.equal(moth, BESTIARY.find((f) => f.kind === 'moth').counter);
  assert.equal(seen.size, 2);
});
