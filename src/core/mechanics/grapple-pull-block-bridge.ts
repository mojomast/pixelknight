// grapple-pull-block-bridge: pure rule for the Grapple-Pull Block Bridge (card #148, ROOM-MECHANICS.md). Needs the Hook.
// A metal block is wedged on the far side of a pit. Fired along an aim that points at it (inside AIM_COS and RANGE),
// the hook drags it toward the actor for PULL_FRAMES, PULL_DIST metres in all. A block that ends within SNAP_R of
// the slot snaps in and makes a bridge BRIDGE_HZ wide; a block that ends anywhere else over the pit is lost and
// the run fails. Walking the pit with no bridge, or off the bridge's width, falls. The far side clears it.
import {
  type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'grapple-pull-block-bridge';
export const START = { x: -6, z: 0 };
export const BLOCK_START = { x: 7, z: 0 };
export const SLOT = { x: 1.5, z: 0 };
export const SNAP_R = 0.6;
export const PIT = { minX: 0, maxX: 3 };
export const BRIDGE_HZ = 1;
export const EXIT_X = 8.5;
export const RANGE = 16;
export const AIM_COS = 0.92;
export const PULL_FRAMES = 20;
export const PULL_DIST = BLOCK_START.x - SLOT.x;

export type BlockMode = 'wedged' | 'pulling' | 'bridged' | 'lost';

export interface BridgeState extends CoreState {
  block: { x: number; z: number; mode: BlockMode; vx: number; vz: number; left: number };
}

/** True when aiming along (ax, az) from (x, z) would lock onto the block at (bx, bz). */
export function aimsAtBlock(x: number, z: number, ax: number, az: number, bx: number, bz: number): boolean {
  const len = Math.hypot(ax, az);
  const d = Math.hypot(bx - x, bz - z);
  if (len < 0.01 || d < 0.01 || d > RANGE) return false;
  return ((bx - x) * ax + (bz - z) * az) / (d * len) > AIM_COS;
}

export function create(): BridgeState {
  return { frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false, block: { x: BLOCK_START.x, z: BLOCK_START.z, mode: 'wedged', vx: 0, vz: 0, left: 0 } };
}

const fall = (s: BridgeState, why: string): void => {
  s.actor.hits++;
  s.failed = true;
  log(s, why);
};

const overPit = (x: number): boolean => x > PIT.minX && x < PIT.maxX;

export function step(s: BridgeState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  const b = s.block;
  stepActor(a, { ...i, dash: false });
  if (i.grapple && b.mode === 'wedged') {
    const ax = i.ax !== 0 || i.az !== 0 ? i.ax : a.fx;
    const az = i.ax !== 0 || i.az !== 0 ? i.az : a.fz;
    if (aimsAtBlock(a.x, a.z, ax, az, b.x, b.z)) {
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      const dist = Math.min(PULL_DIST, Math.max(0, d - 1));
      b.mode = 'pulling';
      b.left = PULL_FRAMES;
      b.vx = ((a.x - b.x) / d) * (dist / PULL_FRAMES);
      b.vz = ((a.z - b.z) / d) * (dist / PULL_FRAMES);
      log(s, 'grapple-fired block');
    }
  }
  if (b.mode === 'pulling') {
    b.x += b.vx;
    b.z += b.vz;
    if (--b.left === 0) {
      if (Math.hypot(b.x - SLOT.x, b.z - SLOT.z) <= SNAP_R) {
        b.x = SLOT.x;
        b.z = SLOT.z;
        b.mode = 'bridged';
        log(s, 'block-snapped');
      } else if (overPit(b.x)) {
        b.mode = 'lost';
        fall(s, 'block-fell-into-pit');
        return;
      } else {
        b.mode = 'wedged';
        log(s, 'block-dropped-off-slot');
      }
    }
  }
  if (overPit(a.x) && !(b.mode === 'bridged' && Math.abs(a.z - SLOT.z) <= BRIDGE_HZ)) { fall(s, 'fell-into-pit'); return; }
  if (a.x >= EXIT_X) { s.done = true; log(s, 'cleared'); return; }
  s.frame++;
}

/** Hook the block from the start tile, then walk the middle of the bridge to the far side. */
export function autopilot(s: BridgeState): MechInput {
  const a = s.actor;
  if (s.block.mode === 'wedged') return input({ grapple: true, ax: s.block.x - a.x, az: s.block.z - a.z });
  if (s.block.mode === 'bridged') return input({ mx: 1, mz: SLOT.z - a.z });
  return input({});
}

export const core: MechanicCore<BridgeState> = { id: ID, create, step, autopilot, budgetFrames: frames(10) };
