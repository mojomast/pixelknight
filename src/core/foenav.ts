/**
 * Foe pursuit around obstacles.
 *
 * Before this, a foe chased the knight only while a straight line between them was clear.
 * One step behind a pillar and it fell back to wandering toward a random point, which could
 * sit inside a solid, so it could push against a wall indefinitely.
 *
 * Three rules, all applied by steering the foe's wander goal (the foe step itself is unchanged).
 * Rules 2 and 3 fix foes getting stuck and are always on. Rule 1 is opt-in.
 * 1. Hunt (opt-in, Settings → Display → "Foes chase around cover"): a melee foe that has seen
 *    the knight in its room keeps after him for HUNT_MEMORY_S after losing sight, routing around
 *    solids through a shared distance field. Off by default because it changes fight flow; the
 *    owners decide (SPEC Open questions).
 * 2. Detour: a melee foe that sees the knight but makes no progress (snagged on a corner)
 *    routes around the snag for DETOUR_S instead of pushing straight.
 * 3. Unstick: a wandering foe that makes no progress picks a new goal it can walk to.
 *
 * Pure: rooms pass their collision boxes in; nothing here touches three.js or the browser.
 */
import { lineClear, type AABB } from '../collision.ts';
import {
  buildDistances,
  cellCentre,
  cellOf,
  createNavGrid,
  gridLineClear,
  nextWaypoint,
  type NavBox,
  type NavGrid,
} from './navfield.ts';

/** The parts of a foe this module reads and steers. `Enemy` satisfies it. */
export type NavFoe = {
  kind: string;
  x: number;
  z: number;
  alive: boolean;
  state: string;
  goalX: number;
  goalZ: number;
  home: NavBox;
  rand: () => number;
};

/** Placeholder: seconds a foe keeps hunting after it loses sight of the knight. */
export const HUNT_MEMORY_S = 5;
/** Placeholder: seconds a snagged melee foe routes around before charging straight again. */
export const DETOUR_S = 0.7;
/** A foe that moves less than STUCK_MIN_MOVE metres in STUCK_WINDOW_S seconds counts as stuck. */
export const STUCK_WINDOW_S = 0.8;
export const STUCK_MIN_MOVE = 0.2;

/** Foes that hold still on purpose, or whose fight has its own movement script, are left alone. */
const NAV_EXEMPT = new Set(['sentinel', 'boss', 'harrier']);
/** Foes whose plan is to walk up to the knight; only these take detours while they can see him. */
const CLOSERS = new Set(['skeleton', 'golem', 'bulwark', 'mite', 'shade', 'charger']);
/**
 * Melee foes hunt around corners. Ranged and flying foes (wisp, hexer, moth, chanter, caster,
 * gargoyle, swooper, burrower, splitter) keep their old wander when they lose sight: they fight
 * from range, and a caster that follows the knight behind cover changes those fights more than
 * this pass should. They still get the unstick rule.
 */
const HUNTERS = new Set([...CLOSERS, 'beetle', 'lancer', 'seneschal']);

type Memory = { hunt: number; detour: number; winT: number; lastX: number; lastZ: number; stuck: boolean };

export type FoeNav = {
  /** Call once per frame before the foes step. Returns `movers` so the call can wrap the existing expression. */
  frame: (movers: readonly AABB[], foes: readonly NavFoe[]) => readonly AABB[];
  /**
   * Line of sight for one foe, plus steering. Call in place of `lineClear(foe, knight)`.
   * May return false while the foe sees the knight, so a snagged closer walks its detour.
   */
  see: (foe: NavFoe, px: number, pz: number, movers: readonly AABB[], dt: number) => boolean;
  /** Test/debug view of the current grid. */
  grid: () => NavGrid | null;
};

function boundsOf(foes: readonly NavFoe[]): NavBox | null {
  let b: NavBox | null = null;
  for (const f of foes) {
    if (!f.alive) continue;
    const h = f.home;
    b = b
      ? { minX: Math.min(b.minX, h.minX), maxX: Math.max(b.maxX, h.maxX), minZ: Math.min(b.minZ, h.minZ), maxZ: Math.max(b.maxZ, h.maxZ) }
      : { minX: h.minX, maxX: h.maxX, minZ: h.minZ, maxZ: h.maxZ };
  }
  return b;
}

function signature(bounds: NavBox, movers: readonly AABB[]): string {
  let sum = 0;
  for (const m of movers) sum += m.minX * 3.1 + m.maxX * 5.3 + m.minZ * 7.7 + m.maxZ * 11.9;
  return `${bounds.minX},${bounds.maxX},${bounds.minZ},${bounds.maxZ}|${movers.length}|${sum.toFixed(2)}`;
}

function inside(b: NavBox, x: number, z: number, pad: number): boolean {
  return x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad;
}

/** `hunt` reads the live setting each frame; tests and headless callers default to hunting on. */
export function createFoeNav(hunt: () => boolean = () => true): FoeNav {
  let grid: NavGrid | null = null;
  let sig = '';
  let fieldCell = -2;
  const memory = new WeakMap<NavFoe, Memory>();

  const routeTo = (foe: NavFoe, px: number, pz: number): boolean => {
    if (!grid) return false;
    const cell = cellOf(grid, px, pz);
    if (cell !== fieldCell) {
      buildDistances(grid, px, pz);
      fieldCell = cell;
    }
    const wp = nextWaypoint(grid, foe.x, foe.z);
    if (!wp) return false;
    foe.goalX = wp.x;
    foe.goalZ = wp.z;
    return true;
  };

  const newWanderGoal = (foe: NavFoe): void => {
    if (!grid) return;
    // A few tries for an open cell inside the foe's home that it can walk to in a straight line.
    for (let t = 0; t < 12; t++) {
      const x = foe.home.minX + foe.rand() * (foe.home.maxX - foe.home.minX);
      const z = foe.home.minZ + foe.rand() * (foe.home.maxZ - foe.home.minZ);
      const i = cellOf(grid, x, z);
      if (i < 0 || grid.blocked[i]) continue;
      const p = cellCentre(grid, i);
      if (Math.hypot(p.x - foe.x, p.z - foe.z) < 1.5) continue;
      if (!gridLineClear(grid, foe.x, foe.z, p.x, p.z)) continue;
      foe.goalX = p.x;
      foe.goalZ = p.z;
      return;
    }
  };

  return {
    frame(movers, foes) {
      const bounds = boundsOf(foes);
      if (!bounds) return movers;
      const next = signature(bounds, movers);
      if (next !== sig) {
        sig = next;
        grid = createNavGrid(bounds, movers);
        fieldCell = -2;
      }
      return movers;
    },
    see(foe, px, pz, movers, dt) {
      const see = lineClear(foe.x, foe.z, px, pz, movers);
      if (!foe.alive || NAV_EXEMPT.has(foe.kind)) return see;
      let m = memory.get(foe);
      if (!m) {
        m = { hunt: 0, detour: 0, winT: 0, lastX: foe.x, lastZ: foe.z, stuck: false };
        memory.set(foe, m);
      }
      // Progress check over a short window.
      m.winT += dt;
      if (m.winT >= STUCK_WINDOW_S) {
        m.stuck = Math.hypot(foe.x - m.lastX, foe.z - m.lastZ) < STUCK_MIN_MOVE;
        m.winT = 0;
        m.lastX = foe.x;
        m.lastZ = foe.z;
      }
      m.detour = Math.max(0, m.detour - dt);
      if (foe.state !== 'patrol') {
        m.stuck = false;
        return see;
      }
      const knightHere = inside(foe.home, px, pz, 0.6);
      if (see && knightHere) {
        m.hunt = HUNT_MEMORY_S;
        const far = Math.hypot(px - foe.x, pz - foe.z) > 2.5;
        if (m.stuck && far && CLOSERS.has(foe.kind) && m.detour <= 0) {
          m.detour = DETOUR_S;
          m.stuck = false;
        }
        if (m.detour > 0 && routeTo(foe, px, pz)) return false;
        return see;
      }
      if (m.hunt > 0 && knightHere && HUNTERS.has(foe.kind) && hunt()) {
        m.hunt = Math.max(0, m.hunt - dt);
        if (!routeTo(foe, px, pz)) m.hunt = 0;
        return see;
      }
      if (m.stuck) {
        m.stuck = false;
        newWanderGoal(foe);
      }
      return see;
    },
    grid: () => grid,
  };
}
