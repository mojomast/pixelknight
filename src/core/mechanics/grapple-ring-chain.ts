// grapple-ring-chain: pure rule for the Grapple Ring Chain (card #148, ROOM-MECHANICS.md). Needs the Hook.
// A hazard band splits the room. Three rings hang over it, each live for a fixed window and staggered so the next
// goes live before the last dies. Fire along an aim direction: the live ring best aligned with it (inside range)
// is the target, and the actor zips there in a fixed number of frames. A ring that expires while the actor hangs
// on it, or before a zip arrives, drops the actor into the hazard. A permanent anchor on the far platform ends it.
import {
  type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor,
} from './common.ts';

export const ID = 'grapple-ring-chain';
export const START = { x: -8, z: 0 };
/** Permanent anchor on the far platform. Reaching it clears the room. */
export const EXIT_ANCHOR = { x: 8.5, z: 0 };
/** The hazard band lies between these x values; platforms are outside it. */
export const HAZARD_HALF_X = 6.5;
export const RANGE = 7;
/** Minimum cosine between the aim and the direction to a ring (about 23 degrees). */
export const AIM_COS = 0.92;
export const ZIP_SPEED = 16;
export const RING_LIFE = frames(1.7);

export interface Ring { x: number; z: number; activeFrom: number; activeUntil: number }
/** Staggered: ring k+1 goes live 60 frames after ring k, ring k lives 100 frames. */
export const RINGS: readonly Ring[] = [
  { x: -3.5, z: 1.0, activeFrom: 0, activeUntil: RING_LIFE },
  { x: 0.5, z: -1.2, activeFrom: frames(1.0), activeUntil: frames(1.0) + RING_LIFE },
  { x: 4.5, z: 1.0, activeFrom: frames(2.0), activeUntil: frames(2.0) + RING_LIFE },
];

/** Index into RINGS, or -1 for the exit anchor. */
export type Target = number;
export const EXIT_TARGET: Target = -1;

export const ringLive = (k: number, frame: number): boolean => frame >= RINGS[k].activeFrom && frame < RINGS[k].activeUntil;
const anchorPos = (t: Target): { x: number; z: number } => (t === EXIT_TARGET ? EXIT_ANCHOR : RINGS[t]);

/** The anchor the grapple would lock onto from (x, z) when aiming along (ax, az), or null: the green highlight. */
export function aimTarget(x: number, z: number, ax: number, az: number, frame: number): Target | null {
  const len = Math.hypot(ax, az);
  if (len < 0.01) return null;
  let best: Target | null = null;
  let bestDot = AIM_COS;
  const consider = (t: Target, live: boolean) => {
    if (!live) return;
    const p = anchorPos(t);
    const dx = p.x - x;
    const dz = p.z - z;
    const d = Math.hypot(dx, dz);
    if (d < 0.01 || d > RANGE) return;
    const dot = (dx * ax + dz * az) / (d * len);
    if (dot > bestDot) { bestDot = dot; best = t; }
  };
  for (let k = 0; k < RINGS.length; k++) consider(k, ringLive(k, frame));
  consider(EXIT_TARGET, true);
  return best;
}

export type Mode = 'ground' | 'zipping' | 'hanging';

export interface GrappleState extends CoreState {
  mode: Mode;
  /** Ring or anchor being zipped to, or hung from. */
  target: Target | null;
  zipLeft: number;
}

export function create(): GrappleState {
  return { frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false, mode: 'ground', target: null, zipLeft: 0 };
}

const fall = (s: GrappleState, why: string): void => {
  s.actor.hits++;
  s.failed = true;
  log(s, why);
};

export function step(s: GrappleState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  if (s.mode !== 'zipping' && i.grapple) {
    const ax = i.ax !== 0 || i.az !== 0 ? i.ax : a.fx;
    const az = i.ax !== 0 || i.az !== 0 ? i.az : a.fz;
    const t = aimTarget(a.x, a.z, ax, az, s.frame);
    if (t !== null) {
      const p = anchorPos(t);
      const d = Math.hypot(p.x - a.x, p.z - a.z);
      s.mode = 'zipping';
      s.target = t;
      s.zipLeft = Math.max(1, Math.ceil(d / (ZIP_SPEED / 60)));
      a.fx = (p.x - a.x) / d;
      a.fz = (p.z - a.z) / d;
      log(s, `grapple-fired ${t === EXIT_TARGET ? 'exit' : `ring${t}`}`);
    }
  }
  if (s.mode === 'zipping' && s.target !== null) {
    const p = anchorPos(s.target);
    s.zipLeft--;
    if (s.target !== EXIT_TARGET && !ringLive(s.target, s.frame)) {
      fall(s, `ring${s.target}-expired-mid-zip`);
      return;
    }
    if (s.zipLeft <= 0) {
      a.x = p.x;
      a.z = p.z;
      s.mode = 'hanging';
      log(s, `arrived ${s.target === EXIT_TARGET ? 'exit' : `ring${s.target}`}`);
      if (s.target === EXIT_TARGET) { s.done = true; log(s, 'cleared'); return; }
    } else {
      a.x += (p.x - a.x) / (s.zipLeft + 1);
      a.z += (p.z - a.z) / (s.zipLeft + 1);
    }
  } else if (s.mode === 'hanging' && s.target !== null && s.target !== EXIT_TARGET && !ringLive(s.target, s.frame)) {
    fall(s, `ring${s.target}-expired-while-hanging`);
    return;
  }
  s.frame++;
}

/** Fire at the next ring in the authored order the moment it is live (aim straight at it); the exit after the last. */
export function autopilot(s: GrappleState): MechInput {
  if (s.mode === 'zipping') return input({});
  const next = s.mode === 'ground' ? 0 : s.target === null ? 0 : s.target + 1;
  const t: Target = next >= RINGS.length ? EXIT_TARGET : next;
  if (t !== EXIT_TARGET && !ringLive(t, s.frame)) return input({});
  const p = anchorPos(t);
  return input({ grapple: true, ax: p.x - s.actor.x, az: p.z - s.actor.z });
}

export const core: MechanicCore<GrappleState> = { id: ID, create, step, autopilot, budgetFrames: frames(10) };
