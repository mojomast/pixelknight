// primed-egg-blast: pure rule for the Primed Explosive Egg (card #148, ROOM-MECHANICS.md). Ability: projectile.
// A javelin that strikes the egg primes it; a short fuse later it bursts for heavy damage in a radius,
// then regrows in place so each wave can use it again. The foes here are a patrol that walks past on a
// fixed lane (a PoC stand-in for a real pack), so their position is a pure function of the frame and
// the autopilot can predict where they will be when the fuse ends.
// Completion: at least KILLS_NEEDED foes killed by the blast and the player outside the radius.
import {
  DT, type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'primed-egg-blast';
export const EGG = { x: 0, z: 0, r: 0.6 };
export const BLAST_RADIUS = 3;
export const FUSE_FRAMES = frames(1.5);
export const REGROW_FRAMES = frames(6);
export const JAVELIN_SPEED = 18;
export const JAVELIN_RANGE = 14;
export const THROW_COOLDOWN_FRAMES = frames(0.5);
export const FOE_HP = 4;
export const BLAST_FOE_DAMAGE = 6;
export const JAVELIN_FOE_DAMAGE = 1;
export const KILLS_NEEDED = 2;
export const FOE_COUNT = 3;
export const PATROL_SPEED = 1.2;
export const PATROL_HALF = 6;
export const PATROL_LANE_Z = 1.2;
export const FOE_GAP = 0.9;
export const FOE_RADIUS = 0.5;
export const START = { x: 0, z: -7 };

/** Foe i's x on frame f: a pure ping-pong along the lane, so the cluster is always predictable. */
export function foeX(i: number, frame: number): number {
  const span = PATROL_HALF * 2;
  const phase = (((FOE_GAP * i + PATROL_SPEED * frame * DT) % (span * 2)) + span * 2) % (span * 2);
  return -PATROL_HALF + (phase <= span ? phase : span * 2 - phase);
}

export type EggMode = 'idle' | 'primed' | 'regrowing';

export interface EggState extends CoreState {
  egg: { mode: EggMode; timer: number };
  javelin: { x: number; z: number; vx: number; vz: number; life: number } | null;
  throwCd: number;
  foes: { hp: number; dead: boolean; killedByBlast: boolean }[];
  blastKills: number;
}

export function create(): EggState {
  const actor = newActor(START.x, START.z);
  actor.fx = 0;
  actor.fz = 1;
  return {
    frame: 0, actor, events: [], done: false, failed: false,
    egg: { mode: 'idle', timer: 0 }, javelin: null, throwCd: 0,
    foes: Array.from({ length: FOE_COUNT }, () => ({ hp: FOE_HP, dead: false, killedByBlast: false })),
    blastKills: 0,
  };
}

const eggDistance = (x: number, z: number): number => Math.hypot(x - EGG.x, z - EGG.z);

export function step(s: EggState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  stepActor(a, i);
  // Throw: one javelin in flight, aimed along (ax, az) or the facing.
  if (s.throwCd > 0) s.throwCd--;
  if (i.throwing && s.throwCd === 0 && !s.javelin) {
    const len = Math.hypot(i.ax, i.az);
    const dx = len > 0.01 ? i.ax / len : a.fx;
    const dz = len > 0.01 ? i.az / len : a.fz;
    s.javelin = { x: a.x, z: a.z, vx: dx * JAVELIN_SPEED * DT, vz: dz * JAVELIN_SPEED * DT, life: Math.round((JAVELIN_RANGE / JAVELIN_SPEED) * 60) };
    s.throwCd = THROW_COOLDOWN_FRAMES;
    log(s, 'throw');
  }
  const j = s.javelin;
  if (j) {
    j.x += j.vx;
    j.z += j.vz;
    if (--j.life <= 0) { s.javelin = null; log(s, 'javelin-expired'); }
    else if (s.egg.mode === 'idle' && eggDistance(j.x, j.z) < EGG.r) {
      s.javelin = null;
      s.egg.mode = 'primed';
      s.egg.timer = FUSE_FRAMES;
      log(s, 'egg-primed');
    } else {
      for (let k = 0; k < s.foes.length; k++) {
        const foe = s.foes[k];
        if (foe.dead) continue;
        if (Math.hypot(j.x - foeX(k, s.frame), j.z - PATROL_LANE_Z) < FOE_RADIUS) {
          foe.hp -= JAVELIN_FOE_DAMAGE;
          s.javelin = null;
          log(s, `javelin-hit-foe${k}`);
          break;
        }
      }
    }
  }
  const e = s.egg;
  if (e.mode === 'primed' && --e.timer <= 0) {
    log(s, 'egg-burst');
    if (eggDistance(a.x, a.z) < BLAST_RADIUS) {
      a.hits++;
      s.failed = true;
      log(s, 'player-in-blast');
    }
    for (let k = 0; k < s.foes.length; k++) {
      const foe = s.foes[k];
      if (foe.dead || Math.hypot(foeX(k, s.frame) - EGG.x, PATROL_LANE_Z - EGG.z) >= BLAST_RADIUS) continue;
      foe.hp -= BLAST_FOE_DAMAGE;
      if (foe.hp <= 0) { foe.dead = true; foe.killedByBlast = true; s.blastKills++; log(s, `foe${k}-down`); }
    }
    e.mode = 'regrowing';
    e.timer = REGROW_FRAMES;
    if (!s.failed && s.blastKills >= KILLS_NEEDED) { s.done = true; log(s, 'cleared'); }
  } else if (e.mode === 'regrowing' && --e.timer <= 0) {
    e.mode = 'idle';
    log(s, 'egg-regrown');
  }
  s.frame++;
}

/** Frames a javelin thrown from the actor's spot needs to reach the egg. */
export const travelFrames = (x: number, z: number): number => Math.ceil(Math.max(0, eggDistance(x, z) - EGG.r) / (JAVELIN_SPEED * DT));

/** Throw when every living foe will be inside the blast radius at the moment the fuse ends. */
export function autopilot(s: EggState): MechInput {
  if (s.egg.mode !== 'idle' || s.javelin || s.throwCd > 0) return input({});
  const a = s.actor;
  const burst = s.frame + travelFrames(a.x, a.z) + FUSE_FRAMES;
  let alive = 0;
  let inside = 0;
  for (let k = 0; k < s.foes.length; k++) {
    if (s.foes[k].dead) continue;
    alive++;
    if (Math.hypot(foeX(k, burst) - EGG.x, PATROL_LANE_Z - EGG.z) < BLAST_RADIUS - 0.2) inside++;
  }
  if (alive > 0 && inside === alive) return input({ throwing: true, ax: EGG.x - a.x, az: EGG.z - a.z });
  return input({});
}

export const core: MechanicCore<EggState> = { id: ID, create, step, autopilot, budgetFrames: frames(20) };
