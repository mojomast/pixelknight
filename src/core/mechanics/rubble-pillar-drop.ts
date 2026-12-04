// rubble-pillar-drop: pure rule for the Rubble Pillar Drop (card #148, ROOM-MECHANICS.md). Ability: projectile.
// Four cracked pillars stand on a lane. A javelin at a pillar's base cracks it; FALL_FRAMES later (a visible
// shadow tell) the rubble lands and crushes anything within RUBBLE_R of the pillar, foes and actor alike. Two foes
// patrol the lane on a fixed ping-pong, so where they will be is a pure function of the frame. Crush
// KILLS_NEEDED foes with the actor clear of the rubble to clear the room. A pillar can only fall once.
import {
  DT, type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'rubble-pillar-drop';
export const START = { x: 0, z: -7 };
export const PILLARS: readonly { x: number; z: number }[] = [
  { x: -5, z: 0 }, { x: -1.7, z: 0 }, { x: 1.7, z: 0 }, { x: 5, z: 0 },
];
export const PILLAR_R = 0.6;
export const RUBBLE_R = 2.2;
export const FALL_FRAMES = frames(0.75);
export const JAVELIN_SPEED = 18;
export const JAVELIN_RANGE = 14;
export const THROW_COOLDOWN_FRAMES = frames(0.5);
export const FOE_COUNT = 2;
export const KILLS_NEEDED = 2;
export const PATROL_SPEED = 1.2;
export const PATROL_HALF = 6;
export const FOE_GAP = 0.9;
export const LANE_Z = 0;

/** Foe i's x on frame f: a pure ping-pong along the lane. */
export function foeX(i: number, frame: number): number {
  const span = PATROL_HALF * 2;
  const phase = (((FOE_GAP * i + PATROL_SPEED * frame * DT) % (span * 2)) + span * 2) % (span * 2);
  return -PATROL_HALF + (phase <= span ? phase : span * 2 - phase);
}

export type PillarMode = 'standing' | 'falling' | 'fallen';

export interface RubbleState extends CoreState {
  pillars: { mode: PillarMode; timer: number }[];
  javelin: { x: number; z: number; vx: number; vz: number; life: number } | null;
  throwCd: number;
  foes: { dead: boolean }[];
  crushed: number;
}

export function create(): RubbleState {
  const actor = newActor(START.x, START.z);
  actor.fx = 0;
  actor.fz = 1;
  return {
    frame: 0, actor, events: [], done: false, failed: false,
    pillars: PILLARS.map(() => ({ mode: 'standing' as PillarMode, timer: 0 })),
    javelin: null, throwCd: 0,
    foes: Array.from({ length: FOE_COUNT }, () => ({ dead: false })),
    crushed: 0,
  };
}

export function step(s: RubbleState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  stepActor(a, i);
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
    else {
      const k = PILLARS.findIndex((p, n) => s.pillars[n].mode === 'standing' && Math.hypot(j.x - p.x, j.z - p.z) < PILLAR_R);
      if (k >= 0) {
        s.javelin = null;
        s.pillars[k] = { mode: 'falling', timer: FALL_FRAMES };
        log(s, `pillar${k}-cracked`);
      }
    }
  }
  for (let k = 0; k < PILLARS.length; k++) {
    const p = s.pillars[k];
    if (p.mode !== 'falling' || --p.timer > 0) continue;
    p.mode = 'fallen';
    const at = PILLARS[k];
    log(s, `pillar${k}-rubble`);
    if (Math.hypot(a.x - at.x, a.z - at.z) < RUBBLE_R) {
      a.hits++;
      s.failed = true;
      log(s, 'player-under-rubble');
    }
    for (let n = 0; n < s.foes.length; n++) {
      if (s.foes[n].dead || Math.hypot(foeX(n, s.frame) - at.x, LANE_Z - at.z) >= RUBBLE_R) continue;
      s.foes[n].dead = true;
      s.crushed++;
      log(s, `foe${n}-crushed`);
    }
    if (!s.failed && s.crushed >= KILLS_NEEDED) { s.done = true; log(s, 'cleared'); }
  }
  s.frame++;
}

/** Frames a javelin from (x, z) needs to reach pillar k's base. */
export const travelFrames = (x: number, z: number, k: number): number =>
  Math.ceil(Math.max(0, Math.hypot(PILLARS[k].x - x, PILLARS[k].z - z) - PILLAR_R) / (JAVELIN_SPEED * DT));

/** Throw at the first standing pillar that every living foe will be under when the rubble lands. */
export function autopilot(s: RubbleState): MechInput {
  if (s.javelin || s.throwCd > 0) return input({});
  const a = s.actor;
  for (let k = 0; k < PILLARS.length; k++) {
    if (s.pillars[k].mode !== 'standing') continue;
    const land = s.frame + travelFrames(a.x, a.z, k) + FALL_FRAMES;
    let alive = 0;
    let under = 0;
    for (let n = 0; n < s.foes.length; n++) {
      if (s.foes[n].dead) continue;
      alive++;
      if (Math.hypot(foeX(n, land) - PILLARS[k].x, LANE_Z - PILLARS[k].z) < RUBBLE_R - 0.4) under++;
    }
    if (alive > 0 && under === alive) return input({ throwing: true, ax: PILLARS[k].x - a.x, az: PILLARS[k].z - a.z });
  }
  return input({});
}

export const core: MechanicCore<RubbleState> = { id: ID, create, step, autopilot, budgetFrames: frames(20) };
