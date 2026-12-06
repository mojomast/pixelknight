// Card #71. Fight-length targets per standard room live in src/content/areas.ts as data. Run:
//   node --experimental-strip-types --test tests/pk-fight-targets.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const R = await import('../src/region.ts');
const A = await import('../src/content/areas.ts');
const T = A.FIGHT_TARGET_S;
// Standard band = a fighting room that is not an elite, boss, puzzle, sanctuary, well or rest room.
const STANDARD_KINDS = new Set(['courtyard', 'crypt', 'forge']);
const standard = R.AREAS.filter((a) => STANDARD_KINDS.has(a.kind) && !a.rest);
const byId = new Map(R.AREAS.map((a) => [a.id, a]));
// The ten standard rooms from Ash Crypt on. courtyard and cloister are the opening ramp (2.5-11 s).
const targeted = standard.filter((a) => a.intensity >= 0.35);

test('FightTargets::covers_the_ten_rooms_from_ash_crypt_on', () => {
  assert.equal(standard.length, 12);
  assert.equal(targeted.length, 10);
  for (const a of targeted) assert.ok(a.id in T, `${a.id} has a target`);
  const ids = new Set(targeted.map((a) => a.id));
  for (const id of Object.keys(T)) {
    assert.ok(byId.has(id), `${id} is a known area`);
    assert.ok(ids.has(id), `${id} is one of the ten standard rooms from Ash Crypt on`);
  }
  for (const id of ['courtyard', 'cloister']) {
    assert.ok(!(id in T), `${id} has no per-room target: opening ramp band 2.5-11 s (Kyle 2026-12-05, card #163)`);
  }
});

test('FightTargets::integers_inside_12_25', () => {
  for (const [id, v] of Object.entries(T)) {
    assert.ok(Number.isInteger(v), `${id} is an integer`);
    assert.ok(v >= 12 && v <= 25, `${id} = ${v} is inside 12-25`);
  }
});

test('FightTargets::non_decreasing_with_intensity', () => {
  const sorted = targeted.slice().sort((a, b) => a.intensity - b.intensity);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(T[sorted[i].id] >= T[sorted[i - 1].id], `${sorted[i].id} >= ${sorted[i - 1].id}`);
  }
});

test('FightTargets::within_1s_of_the_linear_shape', () => {
  for (const a of targeted) {
    const shape = 12 + ((a.intensity - 0.35) / 0.20) * 13;
    assert.ok(Math.abs(T[a.id] - shape) <= 1, `${a.id}: ${T[a.id]} vs ${shape.toFixed(2)}`);
  }
});

test('FightTargets::pace_curve_doc_records_the_opening_ramp_decision', () => {
  const doc = readFileSync(new URL('../docs/pixel-knight/PACE-CURVE.md', import.meta.url), 'utf8');
  assert.ok(doc.includes('2.5-11'), 'PACE-CURVE.md records the 2.5-11 s opening band');
  assert.ok(doc.includes('2026-12-05'), 'PACE-CURVE.md dates the decision 2026-12-05');
});
