// Shared pure pieces of the room-mechanic proof of concepts (card #148, docs/pixel-knight/ROOM-MECHANICS.md).
// No three.js, no DOM, no clock, no Math.random: every element is a state machine stepped by a fixed 1/60 s
// frame, so a scripted actor replays the same transcript every time. The gallery (src/rooms/mechanics/) only
// draws what these cores decide, and its autopilot calls the same `autopilot` functions the tests do.

/** The one timestep. Cores never see a variable dt. */
export const DT = 1 / 60;
export const FPS = 60;
/** Seconds to whole frames, so timers are integer counters and never drift. */
export const frames = (seconds: number): number => Math.round(seconds * FPS);

export const WALK_SPEED = 4;
export const DASH_SPEED = 14;
export const DASH_FRAMES = frames(0.2);
export const DASH_COOLDOWN_FRAMES = frames(0.8);
export const ATTACK_RANGE = 1.3;
export const ATTACK_COOLDOWN_FRAMES = frames(0.4);
export const ARENA = 10;
export const ACTOR_RADIUS = 0.3;

/** What the player (or the autopilot) asks for this frame. Aim is a direction, not a position. */
export interface MechInput {
  mx: number;
  mz: number;
  dash: boolean;
  attack: boolean;
  throwing: boolean;
  /** Throw direction (need not be unit length; zero falls back to facing). */
  ax: number;
  az: number;
  // Optional verb bits for the phase B elements. Omitted means false, so the first three cores never read them.
  /** Climb (Rook Climb): start the hop to the next ledge from a ledge. */
  climb?: boolean;
  /** Fire the grapple along (ax, az), or the facing when that is zero. */
  grapple?: boolean;
  /** Parry: opens a short deflect period. */
  parry?: boolean;
  /** Interact: pick up or put down a carried prop (edge-triggered by the core that uses it). */
  interact?: boolean;
}

export const NO_INPUT: Readonly<MechInput> = Object.freeze({ mx: 0, mz: 0, dash: false, attack: false, throwing: false, ax: 0, az: 0 });

export const input = (patch: Partial<MechInput>): MechInput => ({ ...NO_INPUT, ...patch });

export interface Actor {
  x: number;
  z: number;
  /** Unit facing. */
  fx: number;
  fz: number;
  dashLeft: number;
  dashCd: number;
  attackCd: number;
  /** Damaging contacts taken. */
  hits: number;
}

export const newActor = (x: number, z: number): Actor => ({ x, z, fx: 1, fz: 0, dashLeft: 0, dashCd: 0, attackCd: 0, hits: 0 });

export const isDashing = (a: Actor): boolean => a.dashLeft > 0;

/** A blocker an actor may not walk into: axis-aligned box centred at (x, z) with half extents. */
export interface Box { x: number; z: number; hx: number; hz: number }

/** Move for one frame: walk, or dash along the facing. Returns true if a dash started this frame. */
export function stepActor(a: Actor, i: MechInput, solids: readonly Box[] = []): boolean {
  let started = false;
  if (a.dashCd > 0) a.dashCd--;
  if (a.attackCd > 0) a.attackCd--;
  const len = Math.hypot(i.mx, i.mz);
  if (len > 0.01) { a.fx = i.mx / len; a.fz = i.mz / len; }
  if (i.dash && a.dashLeft === 0 && a.dashCd === 0) {
    a.dashLeft = DASH_FRAMES;
    a.dashCd = DASH_COOLDOWN_FRAMES;
    started = true;
  }
  let vx = 0;
  let vz = 0;
  if (a.dashLeft > 0) {
    vx = a.fx * DASH_SPEED;
    vz = a.fz * DASH_SPEED;
    a.dashLeft--;
  } else if (len > 0.01) {
    const k = Math.min(1, len);
    vx = (i.mx / len) * WALK_SPEED * k;
    vz = (i.mz / len) * WALK_SPEED * k;
  }
  moveWithSolids(a, vx * DT, vz * DT, solids);
  a.x = Math.max(-ARENA, Math.min(ARENA, a.x));
  a.z = Math.max(-ARENA, Math.min(ARENA, a.z));
  return started;
}

/** Axis-separated move so an actor slides along a wall instead of sticking to it. */
function moveWithSolids(a: Actor, dx: number, dz: number, solids: readonly Box[]): void {
  const r = ACTOR_RADIUS;
  const blocked = (x: number, z: number) => solids.some((b) => Math.abs(x - b.x) < b.hx + r && Math.abs(z - b.z) < b.hz + r);
  if (!blocked(a.x + dx, a.z)) a.x += dx;
  if (!blocked(a.x, a.z + dz)) a.z += dz;
}

/** Every core keeps these five fields; the registry, gallery and tests only rely on them. */
export interface CoreState {
  frame: number;
  actor: Actor;
  /** Frame-stamped log such as `f123 gate-open`. Identical across replays. */
  events: string[];
  done: boolean;
  failed: boolean;
}

export type CoreStatus = 'running' | 'done' | 'failed';
export const statusOf = (s: CoreState): CoreStatus => (s.done ? 'done' : s.failed ? 'failed' : 'running');

export function log(s: CoreState, what: string): void {
  s.events.push(`f${s.frame} ${what}`);
}

/** The contract each pure core exports. */
export interface MechanicCore<S extends CoreState> {
  id: string;
  create(): S;
  /** Advance exactly one 1/60 s frame. */
  step(s: S, i: MechInput): void;
  /** The documented clear path as a pure function of state (no hidden memory, so replays are exact). */
  autopilot(s: S): MechInput;
  /** Frames after which the test and the gallery give up on the autopilot. */
  budgetFrames: number;
}

export interface RunResult {
  status: CoreStatus;
  frames: number;
  events: string[];
  /** FNV-1a over the event log and final pose: one number to compare two replays. */
  checksum: number;
}

export function checksum(s: CoreState): number {
  let h = 2166136261 >>> 0;
  const feed = (t: string) => {
    for (let k = 0; k < t.length; k++) { h ^= t.charCodeAt(k); h = Math.imul(h, 16777619); }
  };
  for (const e of s.events) feed(`${e}|`);
  feed(`${s.frame}:${s.actor.x.toFixed(4)},${s.actor.z.toFixed(4)},${s.actor.hits}`);
  return h >>> 0;
}

/** Drive a core with any policy until it is done, failed, or out of frames. */
export function run<S extends CoreState>(core: MechanicCore<S>, policy: (s: S) => MechInput, maxFrames = core.budgetFrames): { state: S; result: RunResult } {
  const s = core.create();
  while (s.frame < maxFrames && statusOf(s) === 'running') core.step(s, policy(s));
  return { state: s, result: { status: statusOf(s), frames: s.frame, events: s.events.slice(), checksum: checksum(s) } };
}

/** The shipped autopilot: exactly what `?auto=1` runs in the gallery. */
export const runAutopilot = <S extends CoreState>(core: MechanicCore<S>) => run(core, core.autopilot);
