// spike-pit-lure: pure rule for the Spike Pit Lure (card #148, ROOM-MECHANICS.md). No ability needed.
// A floor plate arms when anything stands on it and fires after a fuse. The spikes hurt a foe far more
// than the player. The point is the bait: stand on the plate so the foe walks onto it, leave in time.
// Completion needs the foe killed BY THE SPIKES with the player unhurt, so beating it with the sword
// (or standing still and eating the spikes) never counts.
import {
  ATTACK_COOLDOWN_FRAMES, ATTACK_RANGE, DT,
  type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'spike-pit-lure';
export const PLATE = { x: 0, z: 0, r: 1.2 };
export const FUSE_FRAMES = frames(1.2);
/** The player leaves with this much fuse left: dash covers the plate in about 0.09 s. */
export const LEAVE_FRAMES = frames(0.3);
export const FOE_SPEED = 2.5;
export const FOE_HP = 3;
export const SPIKE_FOE_DAMAGE = 3;
export const FOE_REACH = 0.9;
export const FOE_WINDUP = frames(0.5);

export type PlateMode = 'idle' | 'armed' | 'fired';

export interface Plate {
  mode: PlateMode;
  fuse: number;
  /** Frames since it fired; only kept when `rearm` is finite. */
  since?: number;
}

/** Frames the spikes stay up after firing when the plate lives in a real room. */
export const SPIKES_UP_FRAMES = frames(0.25);

/**
 * One frame of the plate. `occupied` is whether anything stands on it. Returns true on the frame the spikes fire.
 * `rearm` is how many frames after firing it resets to idle: Infinity (the gallery) is one shot, a live room
 * passes a finite number so the plate can be used again. Pure: no clock, no random.
 */
export function stepPlate(p: Plate, occupied: boolean, rearm = Infinity): boolean {
  if (p.mode === 'idle' && occupied) {
    p.mode = 'armed';
    p.fuse = FUSE_FRAMES;
  } else if (p.mode === 'armed' && --p.fuse <= 0) {
    p.mode = 'fired';
    p.since = 0;
    return true;
  } else if (p.mode === 'fired' && ++(p.since as number) >= rearm) {
    p.mode = 'idle';
  }
  return false;
}

export interface PitState extends CoreState {
  plate: Plate;
  foe: { x: number; z: number; hp: number; dead: boolean; killedBy: 'spikes' | 'melee' | null; windup: number };
}

export function create(): PitState {
  return {
    frame: 0, actor: newActor(-3, 0), events: [], done: false, failed: false,
    plate: { mode: 'idle', fuse: 0 },
    foe: { x: -5, z: 0, hp: FOE_HP, dead: false, killedBy: null, windup: 0 },
  };
}

const onPlate = (x: number, z: number): boolean => Math.hypot(x - PLATE.x, z - PLATE.z) < PLATE.r;

export function step(s: PitState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  const f = s.foe;
  stepActor(a, i);
  // Light attack: 1 damage to a foe in front and in reach.
  if (i.attack && a.attackCd === 0) {
    a.attackCd = ATTACK_COOLDOWN_FRAMES;
    const dx = f.x - a.x;
    const dz = f.z - a.z;
    if (!f.dead && Math.hypot(dx, dz) <= ATTACK_RANGE && dx * a.fx + dz * a.fz > 0) {
      f.hp -= 1;
      log(s, 'sword-hit');
      if (f.hp <= 0) { f.dead = true; f.killedBy = 'melee'; log(s, 'foe-down-by-sword'); }
    }
  }
  // The foe walks at the player and swings after a windup.
  if (!f.dead) {
    const dx = a.x - f.x;
    const dz = a.z - f.z;
    const d = Math.hypot(dx, dz);
    if (d > FOE_REACH * 0.9) {
      f.x += (dx / d) * FOE_SPEED * DT;
      f.z += (dz / d) * FOE_SPEED * DT;
      f.windup = 0;
    } else if (++f.windup >= FOE_WINDUP) {
      f.windup = 0;
      a.hits++;
      s.failed = true;
      log(s, 'player-hit-by-foe');
      return;
    }
  }
  // The plate: anything on it arms it; the fuse runs out; the spikes fire once on whoever is still there.
  const wasIdle = s.plate.mode === 'idle';
  const fired = stepPlate(s.plate, onPlate(a.x, a.z) || (!f.dead && onPlate(f.x, f.z)));
  if (wasIdle && s.plate.mode === 'armed') log(s, 'plate-armed');
  if (fired) {
    log(s, 'plate-fired');
    if (onPlate(a.x, a.z)) {
      a.hits++;
      s.failed = true;
      log(s, 'player-hit-by-spikes');
    }
    if (!f.dead && onPlate(f.x, f.z)) {
      f.hp -= SPIKE_FOE_DAMAGE;
      if (f.hp <= 0) { f.dead = true; f.killedBy = 'spikes'; log(s, 'foe-impaled'); }
    }
    if (!s.failed && f.killedBy === 'spikes') { s.done = true; log(s, 'cleared'); }
  }
  s.frame++;
}

/** Stand on the plate, let the foe follow onto it, dash off with the fuse nearly spent. */
export function autopilot(s: PitState): MechInput {
  const a = s.actor;
  const p = s.plate;
  if (p.mode === 'armed' && p.fuse <= LEAVE_FRAMES) return input({ mx: 1, dash: true });
  if (p.mode === 'fired' || s.foe.dead) return input({});
  const dx = PLATE.x - a.x;
  const dz = PLATE.z - a.z;
  if (Math.hypot(dx, dz) < 0.05) return input({});
  return input({ mx: dx, mz: dz });
}

export const core: MechanicCore<PitState> = { id: ID, create, step, autopilot, budgetFrames: frames(8) };
