/**
 * Soft target: with the mouse and right stick idle, the knight faces a nearby foe so pad,
 * keyboard and touch swings land. There is no lock button.
 *
 * Before: the nearest foe within SOFT_TARGET_RANGE won, even one behind a wall, and with two
 * foes close by the player could not choose. Now:
 * - a foe must be in sight (some part of its body, or within point-blank reach), so the knight
 *   does not turn to face a foe on the far side of a wall;
 * - when the player pushes the stick, foes in that direction are preferred, so the push picks
 *   the target. A foe behind the knight can still win when it is the only one in reach, so
 *   swinging while backing off still faces the threat, as before.
 */
import { lineClear, type AABB } from '../collision.ts';

export type SoftFoe = { x: number; z: number; r: number; alive: boolean; awake: boolean; kind: string };

/** Unchanged from the old inline rule (game.ts aimPoint). */
export const SOFT_TARGET_RANGE = 5.2;
/**
 * Placeholder: how much the stick direction outweighs distance. A foe straight behind
 * counts as (1 + 2 * BIAS) times as far away as it is; one straight ahead counts as its distance.
 */
export const SOFT_TARGET_BIAS = 0.9;
/** Stick pushes shorter than this are treated as no push. */
export const SOFT_TARGET_PUSH = 0.35;

/** Within this distance a foe counts as in sight regardless: a swing from here reaches it. */
export const SOFT_TARGET_POINT_BLANK = 2;

/**
 * Sight to any part of the foe's body: its centre or either flank. A big foe beside a pillar
 * stays targetable even when the line to its centre clips the pillar's corner.
 */
function inSight(px: number, pz: number, f: SoftFoe, d: number, solids: readonly AABB[]): boolean {
  if (d <= SOFT_TARGET_POINT_BLANK || lineClear(px, pz, f.x, f.z, solids)) return true;
  const sx = (-(f.z - pz) / d) * f.r * 0.9;
  const sz = ((f.x - px) / d) * f.r * 0.9;
  return lineClear(px, pz, f.x + sx, f.z + sz, solids) || lineClear(px, pz, f.x - sx, f.z - sz, solids);
}

export function softTarget(
  px: number,
  pz: number,
  wishX: number,
  wishZ: number,
  foes: readonly SoftFoe[],
  solids: readonly AABB[],
): { x: number; z: number } | null {
  const push = Math.hypot(wishX, wishZ);
  const steer = push > SOFT_TARGET_PUSH;
  let best: SoftFoe | null = null;
  let bestScore = Infinity;
  for (const f of foes) {
    // A sleeping gargoyle is posing as a statue: never give it away.
    if (!f.alive || (f.kind === 'gargoyle' && !f.awake)) continue;
    const dx = f.x - px;
    const dz = f.z - pz;
    const d = Math.hypot(dx, dz);
    if (d >= SOFT_TARGET_RANGE) continue;
    const cos = steer && d > 1e-4 ? (dx * wishX + dz * wishZ) / (d * push) : 1;
    const score = d * (1 + SOFT_TARGET_BIAS * (1 - cos));
    if (score >= bestScore) continue;
    if (!inSight(px, pz, f, d, solids)) continue;
    best = f;
    bestScore = score;
  }
  return best ? { x: best.x, z: best.z } : null;
}
