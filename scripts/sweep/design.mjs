import { COMBAT_WEIGHT, NEUTRAL_WEIGHT } from '../../src/content/combatweight.ts';

/**
 * The five M4 combat levers, in table order, each with its five sweep values.
 * @type {{ windup: number[], recovery: number[], hitstop: number[], dodgeIFrame: number[], damage: number[] }}
 */
export const LEVERS = {
  windup: [0.5, 0.75, 1, 1.5, 2],
  recovery: [0.5, 0.75, 1, 1.25, 1.5],
  hitstop: [0, 0.5, 1, 2, 3],
  dodgeIFrame: [0.5, 0.7, 1, 1.4, 2],
  damage: [0.5, 0.75, 1, 1.5, 2],
};

const LEVER_NAMES = Object.keys(LEVERS);

/**
 * Build a fresh weight row with every lever at 1 except an optional override.
 * Keys follow LEVERS order.
 * @param {Record<string, number>} [overrides]
 * @returns {{ windup: number, recovery: number, hitstop: number, dodgeIFrame: number, damage: number }}
 */
function weightRow(overrides = {}) {
  const row = {};
  for (const lever of LEVER_NAMES) row[lever] = lever in overrides ? overrides[lever] : NEUTRAL_WEIGHT[lever];
  return row;
}

/**
 * One-factor-at-a-time arms: a baseline arm (all levers 1) followed by one arm per
 * lever and non-1 value, varying only that lever.
 * @returns {Array<{ id: string, arm: string, lever: string | null, value: number | null, weight: object }>}
 */
export function oatArms() {
  const arms = [
    { id: 'baseline', arm: 'baseline', lever: null, value: null, weight: weightRow() },
  ];
  for (const lever of LEVER_NAMES) {
    for (const value of LEVERS[lever]) {
      if (value === 1) continue;
      arms.push({
        id: `oat:${lever}=${value}`,
        arm: 'oat',
        lever,
        value,
        weight: weightRow({ [lever]: value }),
      });
    }
  }
  return arms;
}

/**
 * Full 2^5 factorial arms between each lever's B level (-1) and A level (+1),
 * in standard order with the first lever changing fastest.
 * @returns {Array<{ id: string, arm: string, levels: Record<string, number>, weight: object }>}
 */
export function factorialArms() {
  const arms = [];
  for (let i = 0; i < 32; i += 1) {
    const levels = {};
    let code = '';
    for (let j = 0; j < LEVER_NAMES.length; j += 1) {
      const level = (i >> j) & 1 ? 1 : -1;
      levels[LEVER_NAMES[j]] = level;
      code += level === 1 ? 'A' : 'B';
    }
    const overrides = {};
    for (const lever of LEVER_NAMES) {
      overrides[lever] = levels[lever] === 1 ? COMBAT_WEIGHT.A[lever] : COMBAT_WEIGHT.B[lever];
    }
    arms.push({ id: `fac:${code}`, arm: 'factorial', levels, weight: weightRow(overrides) });
  }
  return arms;
}

/**
 * Expand arms into experiment cells, nested arm → encounter → pilot → seed.
 * @param {Array<object>} arms
 * @param {{ encounters: string[], pilots: string[], seeds: string[] }} design
 * @returns {Array<{ id: string, armId: string, arm: string, lever: string | null, value: number | null, levels: Record<string, number> | null, weight: object, encounter: string, pilot: string, seed: string }>}
 */
export function expand(arms, { encounters, pilots, seeds }) {
  const cells = [];
  for (const arm of arms) {
    const lever = arm.lever ?? null;
    const value = arm.value ?? null;
    const levels = arm.levels ? { ...arm.levels } : null;
    for (const encounter of encounters) {
      for (const pilot of pilots) {
        for (const seed of seeds) {
          cells.push({
            id: `${arm.id}|${encounter}|${pilot}|${seed}`,
            armId: arm.id,
            arm: arm.arm,
            lever,
            value,
            levels,
            weight: weightRow(arm.weight),
            encounter,
            pilot,
            seed,
          });
        }
      }
    }
  }
  return cells;
}

/**
 * Deterministic seed labels: ['s1', ..., 'sN'].
 * @param {number} n
 * @returns {string[]}
 */
export function seedList(n) {
  const seeds = [];
  for (let i = 1; i <= n; i += 1) seeds.push(`s${i}`);
  return seeds;
}

/**
 * The full M5 battery: every OAT and factorial arm across encounters, pilots and seeds.
 * @param {{ seeds?: string[], encounters: string[], pilots?: string[] }} design
 * @returns {Array<object>}
 */
export function battery({ seeds = seedList(5), encounters, pilots = ['press', 'dodger'] }) {
  return expand([...oatArms(), ...factorialArms()], { encounters, pilots, seeds });
}
