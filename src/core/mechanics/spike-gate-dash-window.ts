// spike-gate-dash-window: pure rule for the Spike Gate Dash Window (card #148, ROOM-MECHANICS.md).
// A spiked shutter cycles closed -> open on a fixed frame clock. Closed, it is a wall; the player may
// not dash through it (the dash ignores its spike damage, not its collider). Open for a short window,
// it lets one through. A walker is still inside when it snaps shut and is crushed back to the start.
import {
  type Actor, type Box, type CoreState, type MechanicCore, type MechInput,
  frames, input, isDashing, log, newActor, stepActor,
} from './common.ts';

export const ID = 'spike-gate-dash-window';
/** Whole cycle and the open slice at its end: 2.6 s shut, 0.4 s open (generous on purpose). */
export const CYCLE_FRAMES = frames(3.0);
export const OPEN_FRAMES = frames(0.4);
/** Gate zone on the x axis (centre 0). Corridor is 3 wide (|z| <= 1.5) and walled. */
export const ZONE_HALF_X = 1.0;
export const CORRIDOR_HALF_Z = 1.5;
/** Where the player is marked to stand, and where a crushed player is put back. */
export const EDGE_X = -1.4;
export const START_X = -3.5;
/** Past this the gate is cleared. */
export const EXIT_X = ZONE_HALF_X + 0.35;

/** Open on the last OPEN_FRAMES of each cycle. A pure function of the frame, so anyone can poll it. */
export const gateOpen = (frame: number): boolean => frame % CYCLE_FRAMES >= CYCLE_FRAMES - OPEN_FRAMES;
/** Frames until the next open frame begins (0 when already open). */
export const framesUntilOpen = (frame: number): number => (gateOpen(frame) ? 0 : CYCLE_FRAMES - OPEN_FRAMES - (frame % CYCLE_FRAMES));

export interface GateState extends CoreState {
  open: boolean;
  crushes: number;
  dashes: number;
}

const WALLS: readonly Box[] = [
  { x: 0, z: CORRIDOR_HALF_Z + 0.5, hx: 12, hz: 0.5 },
  { x: 0, z: -(CORRIDOR_HALF_Z + 0.5), hx: 12, hz: 0.5 },
];
const SHUTTER: Box = { x: 0, z: 0, hx: ZONE_HALF_X, hz: CORRIDOR_HALF_Z };

export const solidsFor = (open: boolean): readonly Box[] => (open ? WALLS : [...WALLS, SHUTTER]);

const inZone = (a: Actor): boolean => Math.abs(a.x) < ZONE_HALF_X;

export function create(): GateState {
  return { frame: 0, actor: newActor(START_X, 0), events: [], done: false, failed: false, open: gateOpen(0), crushes: 0, dashes: 0 };
}

export function step(s: GateState, i: MechInput): void {
  if (s.done) return;
  const open = gateOpen(s.frame);
  if (open !== s.open) { s.open = open; log(s, open ? 'gate-open' : 'gate-closed'); }
  if (stepActor(s.actor, i, solidsFor(open))) { s.dashes++; log(s, `dash x=${s.actor.x.toFixed(2)}`); }
  // Shut with someone inside and not dashing: the spikes get them and they go back to the start.
  if (!open && inZone(s.actor) && !isDashing(s.actor)) {
    s.crushes++;
    s.actor.hits++;
    s.actor.x = START_X;
    s.actor.z = 0;
    log(s, 'crushed');
  }
  if (s.actor.x >= EXIT_X) { s.done = true; log(s, 'cleared'); }
  s.frame++;
}

/** Walk to the marked edge, then dash on the first open frame. No aiming. */
export function autopilot(s: GateState): MechInput {
  const a = s.actor;
  if (a.x < EDGE_X - 0.1) return input({ mx: 1 });
  if (gateOpen(s.frame)) return input({ mx: 1, dash: true });
  return input({});
}

export const core: MechanicCore<GateState> = { id: ID, create, step, autopilot, budgetFrames: frames(12) };
