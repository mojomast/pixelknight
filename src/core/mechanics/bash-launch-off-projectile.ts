// bash-launch-off-projectile: pure rule for Launch Off Incoming Projectile (card #148, ROOM-MECHANICS.md).
// A turret fires a slow orb down a fixed line at the actor, who stands before a pit band. A parry that catches the
// orb inside its PARRY_FRAMES window redirects it and launches the actor along the aim held when parry was pressed,
// LAUNCH_DIST metres in LAUNCH_FRAMES. Landing on the far ledge clears the room; landing anywhere else, or
// being hit by the orb outside the window, or walking into the pit, fails. Ability: dodge-parry.
import {
  ARENA, type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'bash-launch-off-projectile';
export const START = { x: -6, z: 0 };
export const TURRET = { x: -9.5, z: 0 };
export const ORB_SPEED = 0.1;
export const ORB_HIT_R = 0.3;
export const ORB_FIRST = 30;
export const ORB_PERIOD = frames(2.5);
export const PARRY_FRAMES = 12;
export const PARRY_COOLDOWN = frames(0.5);
/** Autopilot parries when the orb is this many frames from the actor (middle of the 12-frame window). */
export const PARRY_LEAD = 6;
/** The pit band: walking inside it falls. */
export const PIT = { minX: -2, maxX: 5 };
/** The ledge beyond the pit, reachable only by the launch. */
export const LEDGE = { minX: 6, hz: 3 };
export const LAUNCH_DIST = 14;
export const LAUNCH_FRAMES = 20;

export interface Orb { x: number; spawn: number }

export interface BashState extends CoreState {
  orbs: Orb[];
  parryLeft: number;
  parryCd: number;
  /** Aim held when parry was pressed (unit vector). */
  dirX: number;
  dirZ: number;
  launchLeft: number;
  redirected: number;
}

/** True on frames when the turret fires an orb. */
export const orbSpawnAt = (frame: number): boolean => frame >= ORB_FIRST && (frame - ORB_FIRST) % ORB_PERIOD === 0;

export function create(): BashState {
  return { frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false, orbs: [], parryLeft: 0, parryCd: 0, dirX: 1, dirZ: 0, launchLeft: 0, redirected: 0 };
}

const fail = (s: BashState, why: string): void => {
  s.actor.hits++;
  s.failed = true;
  log(s, why);
};

export function step(s: BashState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  if (s.launchLeft > 0) {
    const d = LAUNCH_DIST / LAUNCH_FRAMES;
    a.x = Math.max(-ARENA, Math.min(ARENA, a.x + s.dirX * d));
    a.z = Math.max(-ARENA, Math.min(ARENA, a.z + s.dirZ * d));
    if (--s.launchLeft === 0) {
      if (a.x >= LEDGE.minX && Math.abs(a.z) <= LEDGE.hz) { s.done = true; log(s, 'landed-on-ledge'); log(s, 'cleared'); return; }
      fail(s, 'fell-short-of-ledge');
      return;
    }
    s.frame++;
    return;
  }
  stepActor(a, { ...i, dash: false });
  if (a.x > PIT.minX && a.x < PIT.maxX) { fail(s, 'fell-into-pit'); return; }
  if (s.parryCd > 0) s.parryCd--;
  if (i.parry && s.parryCd === 0) {
    s.parryLeft = PARRY_FRAMES;
    s.parryCd = PARRY_COOLDOWN;
    const len = Math.hypot(i.ax, i.az);
    s.dirX = len > 0.01 ? i.ax / len : a.fx;
    s.dirZ = len > 0.01 ? i.az / len : a.fz;
    log(s, 'parry');
  }
  if (orbSpawnAt(s.frame)) { s.orbs.push({ x: TURRET.x, spawn: s.frame }); log(s, 'orb-fired'); }
  const keep: Orb[] = [];
  for (const o of s.orbs) {
    o.x += ORB_SPEED;
    if (o.x >= a.x - ORB_HIT_R) {
      if (s.parryLeft > 0) {
        s.redirected++;
        s.launchLeft = LAUNCH_FRAMES;
        log(s, 'orb-redirected');
        log(s, 'launch');
      } else { fail(s, 'player-hit-by-orb'); return; }
    } else keep.push(o);
  }
  s.orbs = keep;
  if (s.parryLeft > 0) s.parryLeft--;
  s.frame++;
}

/** Frames until the nearest orb reaches the actor (1 means this very step), or Infinity. */
export function framesToImpact(s: BashState): number {
  let best = Infinity;
  for (const o of s.orbs) best = Math.min(best, Math.ceil((s.actor.x - ORB_HIT_R - o.x) / ORB_SPEED));
  return best;
}

/** Parry with the aim held straight at the ledge as the orb arrives. */
export function autopilot(s: BashState): MechInput {
  return framesToImpact(s) <= PARRY_LEAD ? input({ parry: true, ax: 1, az: 0 }) : input({});
}

export const core: MechanicCore<BashState> = { id: ID, create, step, autopilot, budgetFrames: frames(8) };
