// crossbow-sentry-line: pure rule for the Crossbow Sentry Line (card #148, ROOM-MECHANICS.md). No ability needed.
// Three wall crossbows at x = WALL_X fire hitscan bolts east along fixed lanes (bands of z), each on a metronome:
// every lane has its own fire frame in a shared cycle, with a visible laser tell just before it. A bolt hits the
// first body in its lane, nearest the wall. A chasing foe that stands between the wall and the player in a lane
// soaks the bolt and dies. The room is cleared when the foe has been killed by a bolt and the actor has crossed
// every lane to the exit with no hit, which means crossing right after a lane has fired, on its reload.
// The foe only counts if it soaked a bolt meant for the player (the player in the lane, the foe nearer the wall).
import {
  type CoreState, type MechanicCore, type MechInput,
  DT, WALK_SPEED, frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'crossbow-sentry-line';
export const WALL_X = -8.5;
/** Lane centres in z, north (start side) first. Lane 0 is the bait lane. */
export const LANES: readonly number[] = [2, -1, -4];
export const LANE_HALF = 0.8;
export const CYCLE = frames(2.0);
/** Fire frame of each lane within the cycle: the metronome. */
export const FIRE_AT: readonly number[] = [frames(2.75), frames(2.75) + 40, frames(0.35)];
export const TELL_FRAMES = frames(0.4);
export const START = { x: 2.5, z: 4.5 };
export const BAIT = { x: 2.5, z: LANES[0] };
export const EXIT_Z = -6.5;
/** Starts outside every lane, so it only gets into one by chasing the player there. */
export const FOE_START = { x: -6, z: 4.5 };
export const FOE_SPEED = 2.5;
export const FOE_REACH = 0.9;
export const FOE_WINDUP = frames(0.5);

/** Does lane k fire on this frame? Pure in the frame. */
export const laneFires = (k: number, frame: number): boolean => frame >= FIRE_AT[k] && (frame - FIRE_AT[k]) % CYCLE === 0;
/** Frames until lane k next fires (0 means this frame). */
export function framesToFire(k: number, frame: number): number {
  if (frame <= FIRE_AT[k]) return FIRE_AT[k] - frame;
  return (CYCLE - ((frame - FIRE_AT[k]) % CYCLE)) % CYCLE;
}
/** The laser tell is lit for TELL_FRAMES before a shot. */
export const laneTelling = (k: number, frame: number): boolean => framesToFire(k, frame) <= TELL_FRAMES;

export interface SentryState extends CoreState {
  foe: { x: number; z: number; dead: boolean; killedBy: 'bolt' | null; windup: number };
  /** Last shot per lane: frame it fired and how far east it flew (for the view). */
  shots: { frame: number; toX: number }[];
  crossed: boolean;
  /** A bolt that would have hit the actor hit the foe instead: the foe was lined up in the actor's lane. */
  soaked: boolean;
}

export function create(): SentryState {
  return {
    frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false,
    foe: { x: FOE_START.x, z: FOE_START.z, dead: false, killedBy: null, windup: 0 },
    shots: LANES.map(() => ({ frame: -1, toX: WALL_X })), crossed: false, soaked: false,
  };
}

const inLane = (k: number, z: number): boolean => Math.abs(z - LANES[k]) < LANE_HALF;

export function step(s: SentryState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  const f = s.foe;
  stepActor(a, { ...i, dash: false });
  // The foe chases and hits after a windup, like the pit lure's.
  if (!f.dead) {
    const dx = a.x - f.x;
    const dz = a.z - f.z;
    const d = Math.hypot(dx, dz);
    if (d > FOE_REACH * 0.9) {
      f.x += (dx / d) * FOE_SPEED * DT;
      f.z += (dz / d) * FOE_SPEED * DT;
      f.windup = 0;
    } else if (++f.windup >= FOE_WINDUP) {
      a.hits++;
      s.failed = true;
      log(s, 'player-hit-by-foe');
      return;
    }
  }
  // The metronome: each lane that fires now hits the body nearest the wall.
  for (let k = 0; k < LANES.length; k++) {
    if (!laneFires(k, s.frame)) continue;
    const foeIn = !f.dead && inLane(k, f.z);
    const actorIn = inLane(k, a.z);
    let toX = 12;
    let hit: 'foe' | 'actor' | null = null;
    if (foeIn && (!actorIn || f.x < a.x)) { hit = 'foe'; toX = f.x; }
    else if (actorIn) { hit = 'actor'; toX = a.x; }
    s.shots[k] = { frame: s.frame, toX };
    log(s, `lane${k}-fired${hit ? `-hit-${hit}` : ''}`);
    if (hit === 'foe') {
      f.dead = true;
      f.killedBy = 'bolt';
      log(s, 'foe-down-by-bolt');
      if (actorIn) { s.soaked = true; log(s, 'bolt-soaked'); }
    }
    if (hit === 'actor') { a.hits++; s.failed = true; log(s, 'player-hit-by-bolt'); return; }
  }
  if (a.z <= EXIT_Z && !s.crossed) {
    s.crossed = true;
    log(s, 'crossed');
    if (f.killedBy === 'bolt' && s.soaked) { s.done = true; log(s, 'cleared'); return; }
  }
  s.frame++;
}

const PER_FRAME = (WALK_SPEED * DT);

/**
 * Walking south at WALK_SPEED, would the actor stand in lane k on a frame it fires? Looks at the frames the actor
 * spends inside the band (with a 3-frame margin each side) when it starts moving now.
 */
function crossingIsSafe(s: SentryState, k: number): boolean {
  const z = s.actor.z;
  const top = LANES[k] + LANE_HALF;
  const bottom = LANES[k] - LANE_HALF;
  const enter = Math.max(0, Math.ceil((z - top) / PER_FRAME)) - 3;
  const leave = Math.ceil((z - bottom) / PER_FRAME) + 3;
  for (let j = Math.max(0, enter); j <= leave; j++) if (laneFires(k, s.frame + j)) return false;
  return true;
}

/** Bait the foe into lane 0 and let it take the bolt, then cross each lane just after it has fired. */
export function autopilot(s: SentryState): MechInput {
  const a = s.actor;
  if (!s.foe.dead) {
    const dx = BAIT.x - a.x;
    const dz = BAIT.z - a.z;
    return Math.hypot(dx, dz) < 0.05 ? input({}) : input({ mx: dx, mz: dz });
  }
  for (let k = 0; k < LANES.length; k++) {
    if (a.z < LANES[k] - LANE_HALF) continue; // already past this lane
    if (inLane(k, a.z)) return input({ mz: -1 }); // inside a band: keep going
    return crossingIsSafe(s, k) ? input({ mz: -1 }) : input({});
  }
  return input({ mz: -1 });
}

export const core: MechanicCore<SentryState> = { id: ID, create, step, autopilot, budgetFrames: frames(12) };
