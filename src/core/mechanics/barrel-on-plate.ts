// barrel-on-plate: pure rule for the Barrel on Pressure Plate (card #148, ROOM-MECHANICS.md). No ability needed.
// A door is open only while the plate carries weight, and only the barrel is heavy enough. Between the barrel and
// the plate lies a field of hazard tiles with one winding safe path. Carrying costs speed and the dash. Walking on
// a hazard tile hurts; so does dropping the barrel onto one (it is lost). So: lift it, walk the path, set it down
// on the plate, then walk through the open door. Standing on the plate yourself does nothing.
import {
  type Box, type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'barrel-on-plate';
export const START = { x: -7, z: 0.5 };
export const BARREL_START = { x: -5.6, z: 0.5 };
export const PICKUP_R = 1.0;
/** The barrel is put down this far in front of the actor. */
export const DROP_DIST = 0.9;
export const CARRY_SPEED_SCALE = 0.6;
export const PLATE = { x: 6.5, z: 0.5, r: 0.8 };
export const DOOR: Box = { x: 9.2, z: 0.5, hx: 0.2, hz: 3 };
/** Past this x (through an open door) the room is cleared. */
export const EXIT_X = 9.7;

/** Hazard field: tile (tx, tz) covers x in [tx, tx+1) and z in [tz, tz+1). */
export const GRID = { minX: -4, maxX: 4, minZ: -3, maxZ: 3 };
/** The only safe tiles in the field, in walking order. Every other tile in GRID is a hazard. */
export const SAFE_PATH: readonly (readonly [number, number])[] = [
  [-4, 0], [-3, 0], [-2, 0], [-2, 1], [-1, 1], [0, 1], [0, 0], [0, -1], [1, -1], [2, -1], [2, 0], [3, 0],
];

export const tileOf = (x: number, z: number): [number, number] => [Math.floor(x), Math.floor(z)];
export const inGrid = (x: number, z: number): boolean => x >= GRID.minX && x < GRID.maxX && z >= GRID.minZ && z < GRID.maxZ;
const pathIndex = (tx: number, tz: number): number => SAFE_PATH.findIndex(([px, pz]) => px === tx && pz === tz);
export function isHazard(x: number, z: number): boolean {
  if (!inGrid(x, z)) return false;
  const [tx, tz] = tileOf(x, z);
  return pathIndex(tx, tz) < 0;
}
const centre = (t: readonly [number, number]): { x: number; z: number } => ({ x: t[0] + 0.5, z: t[1] + 0.5 });

export interface BarrelState extends CoreState {
  barrel: { x: number; z: number; carried: boolean; lost: boolean };
  plateHeld: boolean;
  doorOpen: boolean;
  interactPrev: boolean;
}

export function create(): BarrelState {
  return {
    frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false,
    barrel: { x: BARREL_START.x, z: BARREL_START.z, carried: false, lost: false },
    plateHeld: false, doorOpen: false, interactPrev: false,
  };
}

export function step(s: BarrelState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  const b = s.barrel;
  // Carrying: no dash, and the walk is slowed to a fixed fraction of whatever was asked.
  let move = i;
  if (b.carried) {
    const len = Math.hypot(i.mx, i.mz);
    const k = len > 0.01 ? (Math.min(1, len) * CARRY_SPEED_SCALE) / len : 0;
    move = { ...i, dash: false, mx: i.mx * k, mz: i.mz * k };
  }
  stepActor(a, move, s.doorOpen ? [] : [DOOR]);
  if (isHazard(a.x, a.z)) {
    a.hits++;
    s.failed = true;
    log(s, 'stepped-on-hazard');
    return;
  }
  const press = !!i.interact && !s.interactPrev;
  s.interactPrev = !!i.interact;
  if (press) {
    if (b.carried) {
      b.carried = false;
      b.x = a.x + a.fx * DROP_DIST;
      b.z = a.z + a.fz * DROP_DIST;
      log(s, 'barrel-dropped');
      if (isHazard(b.x, b.z)) {
        b.lost = true;
        a.hits++;
        s.failed = true;
        log(s, 'barrel-lost-in-hazard');
        return;
      }
    } else if (!b.lost && Math.hypot(b.x - a.x, b.z - a.z) <= PICKUP_R) {
      b.carried = true;
      log(s, 'barrel-lifted');
    }
  }
  if (b.carried) { b.x = a.x; b.z = a.z; }
  const held = !b.carried && !b.lost && Math.hypot(b.x - PLATE.x, b.z - PLATE.z) < PLATE.r;
  if (held !== s.plateHeld) { s.plateHeld = held; log(s, held ? 'plate-weighted' : 'plate-released'); }
  if (held !== s.doorOpen) { s.doorOpen = held; log(s, held ? 'door-open' : 'door-closed'); }
  if (a.x >= EXIT_X && s.doorOpen) { s.done = true; log(s, 'cleared'); return; }
  s.frame++;
}

const walkTo = (s: BarrelState, x: number, z: number): MechInput => {
  const dx = x - s.actor.x;
  const dz = z - s.actor.z;
  return Math.hypot(dx, dz) < 0.05 ? input({}) : input({ mx: dx, mz: dz });
};

/** Walk the safe path toward (gx, gz) on the far side: tile centre to tile centre, then straight on. */
export function route(s: BarrelState, gx: number, gz: number): MechInput {
  const a = s.actor;
  if (!inGrid(a.x, a.z)) {
    if (a.x < GRID.minX) return walkTo(s, centre(SAFE_PATH[0]).x, centre(SAFE_PATH[0]).z);
    return walkTo(s, gx, gz);
  }
  const [tx, tz] = tileOf(a.x, a.z);
  const idx = pathIndex(tx, tz);
  if (idx < 0) return input({});
  if (idx + 1 >= SAFE_PATH.length) return walkTo(s, gx, gz);
  const c = centre(SAFE_PATH[idx + 1]);
  return walkTo(s, c.x, c.z);
}

/** Lift the barrel, walk the path, set it down on the plate from the near side, walk through the door. */
export function autopilot(s: BarrelState): MechInput {
  const a = s.actor;
  const b = s.barrel;
  if (s.doorOpen) return route(s, EXIT_X + 0.2, DOOR.z);
  if (b.carried) {
    const spot = { x: PLATE.x - DROP_DIST, z: PLATE.z };
    if (Math.hypot(spot.x - a.x, spot.z - a.z) < 0.06) return input({ interact: true });
    return route(s, spot.x, spot.z);
  }
  if (b.lost) return input({});
  if (Math.hypot(b.x - a.x, b.z - a.z) > PICKUP_R - 0.2) return walkTo(s, b.x, b.z);
  return input({ interact: true });
}

export const core: MechanicCore<BarrelState> = { id: ID, create, step, autopilot, budgetFrames: frames(20) };
