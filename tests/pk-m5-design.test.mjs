// Approved tests for M5 (#35): scripts/sweep/design.mjs, the sweep's experiment design (pure).
// Bees must not edit this file. Run: node --experimental-strip-types --test tests/pk-m5-design.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const D = await import('../scripts/sweep/design.mjs');
const { COMBAT_WEIGHT, NEUTRAL_WEIGHT } = await import('../src/content/combatweight.ts');
const LEVER_NAMES = ['windup', 'recovery', 'hitstop', 'dodgeIFrame', 'damage'];

// LEVERS: the five M4 table levers, in table order, each with exactly these five values
// (endpoints included; 1 is today; every A and B value lies inside the range).
test('M5Design::test_levers_and_ranges', () => {
  assert.deepEqual(Object.keys(D.LEVERS), LEVER_NAMES);
  assert.deepEqual(D.LEVERS, {
    windup: [0.5, 0.75, 1, 1.5, 2],
    recovery: [0.5, 0.75, 1, 1.25, 1.5],
    hitstop: [0, 0.5, 1, 2, 3],
    dodgeIFrame: [0.5, 0.7, 1, 1.4, 2],
    damage: [0.5, 0.75, 1, 1.5, 2],
  });
  for (const k of LEVER_NAMES) for (const v of ['A', 'B']) {
    const x = COMBAT_WEIGHT[v][k];
    assert.ok(x >= D.LEVERS[k][0] && x <= D.LEVERS[k].at(-1), `${v}.${k} inside the range`);
  }
});

// oatArms(): one-factor-at-a-time. One 'baseline' arm (all levers 1), then for each lever in order
// and each of its values other than 1, an 'oat' arm with only that lever changed.
// Arm shape: { id, arm, lever, value, weight } with weight a full five-lever row.
// ids: 'baseline' and 'oat:<lever>=<value>' (value as JS prints it, e.g. 'oat:hitstop=0').
test('M5Design::test_oat_arms', () => {
  const arms = D.oatArms();
  assert.equal(arms.length, 1 + 5 * 4);
  assert.deepEqual(arms[0], { id: 'baseline', arm: 'baseline', lever: null, value: null, weight: { ...NEUTRAL_WEIGHT } });
  const w = arms.find((a) => a.id === 'oat:windup=0.5');
  assert.deepEqual(w, { id: 'oat:windup=0.5', arm: 'oat', lever: 'windup', value: 0.5, weight: { ...NEUTRAL_WEIGHT, windup: 0.5 } });
  assert.ok(arms.some((a) => a.id === 'oat:hitstop=0'));
  for (const a of arms.slice(1)) {
    const changed = LEVER_NAMES.filter((k) => a.weight[k] !== 1);
    assert.deepEqual(changed, [a.lever]);
    assert.deepEqual(Object.keys(a.weight), LEVER_NAMES);
  }
  assert.equal(new Set(arms.map((a) => a.id)).size, arms.length, 'ids are unique');
});

// factorialArms(): 2^5 full factorial between each lever's B value (coded −1) and A value
// (coded +1), straight from src/content/combatweight.ts. Arm shape:
// { id: 'fac:<code>', arm: 'factorial', levels: { lever: -1 | 1 }, weight }, where <code> is one
// character per lever in LEVERS order, 'A' for +1 and 'B' for −1 (so 'fac:AAAAA' is exactly A).
// Order: standard (Yates) order with the FIRST lever changing fastest, starting at all −1.
test('M5Design::test_factorial_arms', () => {
  const arms = D.factorialArms();
  assert.equal(arms.length, 32);
  assert.equal(arms[0].id, 'fac:BBBBB');
  assert.equal(arms[1].id, 'fac:ABBBB');
  assert.equal(arms[2].id, 'fac:BABBB');
  assert.equal(arms[31].id, 'fac:AAAAA');
  assert.deepEqual(arms[31].weight, COMBAT_WEIGHT.A);
  assert.deepEqual(arms[0].weight, COMBAT_WEIGHT.B);
  assert.deepEqual(arms[1].levels, { windup: 1, recovery: -1, hitstop: -1, dodgeIFrame: -1, damage: -1 });
  assert.equal(arms[1].arm, 'factorial');
  assert.deepEqual(arms[1].weight, { ...COMBAT_WEIGHT.B, windup: COMBAT_WEIGHT.A.windup });
  for (const k of LEVER_NAMES) assert.equal(arms.filter((a) => a.levels[k] === 1).length, 16, 'balanced ' + k);
  assert.equal(new Set(arms.map((a) => a.id)).size, 32);
});

// expand(arms, { encounters, pilots, seeds }): every arm × encounter × pilot × seed, nested in that
// order (arm outermost, seed innermost). Cell shape:
// { id: '<armId>|<encounter>|<pilot>|<seed>', armId, arm, lever, value, levels, weight, encounter, pilot, seed }
// (lever/value/levels copied from the arm when present, otherwise null).
test('M5Design::test_expand_cells', () => {
  const arms = [D.oatArms()[0], D.factorialArms()[5]];
  const cells = D.expand(arms, { encounters: ['e1', 'e2'], pilots: ['press', 'dodger'], seeds: ['s1', 's2', 's3'] });
  assert.equal(cells.length, 2 * 2 * 2 * 3);
  assert.equal(cells[0].id, 'baseline|e1|press|s1');
  assert.equal(cells[1].id, 'baseline|e1|press|s2');
  assert.equal(cells[3].id, 'baseline|e1|dodger|s1');
  assert.equal(cells[12].armId, arms[1].id);
  assert.deepEqual(cells[12].levels, arms[1].levels);
  assert.equal(cells[0].levels, null);
  assert.equal(cells[12].lever, null);
  assert.deepEqual(cells[0].weight, { ...NEUTRAL_WEIGHT });
  assert.equal(new Set(cells.map((c) => c.id)).size, cells.length);
});

// seedList(n): ['s1', ..., 'sn'].  battery({ seeds, encounters, pilots }): the full M5 design —
// expand([...oatArms(), ...factorialArms()], ...) — with the defaults seeds = seedList(5),
// encounters = every key of ENCOUNTERS passed in, pilots = ['press', 'dodger'].
test('M5Design::test_battery', () => {
  assert.deepEqual(D.seedList(3), ['s1', 's2', 's3']);
  const cells = D.battery({ encounters: ['x', 'y'] });
  assert.equal(cells.length, (21 + 32) * 2 * 2 * 5);
  const small = D.battery({ encounters: ['x'], pilots: ['press'], seeds: ['s9'] });
  assert.equal(small.length, 53);
  assert.equal(small[0].id, 'baseline|x|press|s9');
});
