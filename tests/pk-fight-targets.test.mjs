// Card #71. Fight-length targets per standard room live in src/content/areas.ts as data. Run:
//   node --experimental-strip-types --test tests/pk-fight-targets.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const R = await import('../src/region.ts');
const A = await import('../src/content/areas.ts');
const T = A.FIGHT_TARGET_S;
// Standard band = a fighting room that is not an elite, boss, puzzle, sanctuary, well or rest room.
const STANDARD_KINDS = new Set(['courtyard', 'crypt', 'forge']);
const standard = R.AREAS.filter((a) => STANDARD_KINDS.has(a.kind) && !a.rest);
const byId = new Map(R.AREAS.map((a) => [a.id, a]));

test('FightTargets::every_standard_room_has_one_and_nothing_else', () => {
  assert.equal(standard.length, 12);
  for (const a of standard) assert.ok(a.id in T, `${a.id} has a target`);
  const ids = new Set(standard.map((a) => a.id));
  for (const id of Object.keys(T)) {
    assert.ok(byId.has(id), `${id} is a known area`);
    assert.ok(ids.has(id), `${id} is a standard room`);
  }
});

test('FightTargets::integers_inside_12_25', () => {
  for (const [id, v] of Object.entries(T)) {
    assert.ok(Number.isInteger(v), `${id} is an integer`);
    assert.ok(v >= 12 && v <= 25, `${id} = ${v} is inside 12-25`);
  }
});

test('FightTargets::non_decreasing_with_intensity', () => {
  const sorted = standard.slice().sort((a, b) => a.intensity - b.intensity);
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(T[sorted[i].id] >= T[sorted[i - 1].id], `${sorted[i].id} >= ${sorted[i - 1].id}`);
  }
});

test('FightTargets::within_1s_of_the_linear_shape', () => {
  for (const a of standard) {
    const shape = 12 + ((a.intensity - 0.15) / 0.4) * 13;
    assert.ok(Math.abs(T[a.id] - shape) <= 1, `${a.id}: ${T[a.id]} vs ${shape.toFixed(2)}`);
  }
});
