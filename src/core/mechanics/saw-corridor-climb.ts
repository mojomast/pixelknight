// saw-corridor-climb: pure rule for the Saw Corridor Climb (card #148, ROOM-MECHANICS.md). Needs the climb verb.
// A shaft of ledges (z falls as you go up). Between each pair of ledges one of two buzz-saws sweeps the shaft on a
// fixed frame cycle, the two offset from each other. A climb is a committed hop of CLIMB_FRAMES; if the saw for
// that stretch is in its danger phase on ANY frame of the hop, it touches the actor and the run fails. On a
// ledge the actor is always safe, so the whole puzzle is waiting for a window long enough and then going.
// The thorn strips on the walls are scenery in this proof of concept (see the doc): they carry no rule.
import {
  type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor,
} from './common.ts';

export const ID = 'saw-corridor-climb';
/** Ledge heights as z values, bottom first. The last one is the exit. */
export const LEDGES: readonly number[] = [6, 3, 0, -3, -6];
export const SHAFT_X = 0;
export const CLIMB_FRAMES = frames(0.5);
/** Each saw: 2.0 s cycle, 1.1 s of it dangerous, so 0.9 s (54 frames) safe against a 0.5 s hop. */
export const SAW_CYCLE = frames(2.0);
export const SAW_DANGER = frames(1.1);
/** Saw A has no offset, saw B runs half a cycle behind it. */
export const SAW_OFFSET: readonly number[] = [0, frames(1.0)];
/** Which saw guards the stretch between ledge k and ledge k+1. */
export const SEGMENT_SAW: readonly number[] = [0, 1, 0, 1];

/** True while the saw can cut. A pure function of the frame, so the view, the autopilot and the tests all poll it. */
export const sawDanger = (saw: number, frame: number): boolean => (frame + SAW_OFFSET[saw]) % SAW_CYCLE < SAW_DANGER;

/** A hop from ledge k started on `frame` is safe when the saw is quiet on every frame it lasts. */
export function climbIsSafe(segment: number, frame: number): boolean {
  const saw = SEGMENT_SAW[segment];
  for (let j = 0; j < CLIMB_FRAMES; j++) if (sawDanger(saw, frame + j)) return false;
  return true;
}

export interface ClimbState extends CoreState {
  /** Index of the ledge the actor stands on or last left. */
  ledge: number;
  /** Frames left in the current hop; 0 when standing on a ledge. */
  climbLeft: number;
  climbs: number;
}

export function create(): ClimbState {
  const actor = newActor(SHAFT_X, LEDGES[0]);
  actor.fx = 0;
  actor.fz = -1;
  return { frame: 0, actor, events: [], done: false, failed: false, ledge: 0, climbLeft: 0, climbs: 0 };
}

export function step(s: ClimbState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  const top = LEDGES.length - 1;
  if (s.climbLeft === 0 && i.climb && s.ledge < top) {
    s.climbLeft = CLIMB_FRAMES;
    s.climbs++;
    log(s, `climb-start ledge=${s.ledge}`);
  }
  if (s.climbLeft > 0) {
    if (sawDanger(SEGMENT_SAW[s.ledge], s.frame)) {
      a.hits++;
      s.failed = true;
      log(s, `saw-touch segment=${s.ledge}`);
      return;
    }
    s.climbLeft--;
    const from = LEDGES[s.ledge];
    const to = LEDGES[s.ledge + 1];
    a.z = from + (to - from) * ((CLIMB_FRAMES - s.climbLeft) / CLIMB_FRAMES);
    if (s.climbLeft === 0) {
      s.ledge++;
      a.z = LEDGES[s.ledge];
      log(s, `ledge-reached ${s.ledge}`);
      if (s.ledge === top) { s.done = true; log(s, 'cleared'); }
    }
  }
  s.frame++;
}

/** On a ledge, hop as soon as a whole hop fits in the saw's quiet period. */
export function autopilot(s: ClimbState): MechInput {
  if (s.climbLeft > 0 || s.ledge >= LEDGES.length - 1) return input({});
  return climbIsSafe(s.ledge, s.frame) ? input({ climb: true }) : input({});
}

export const core: MechanicCore<ClimbState> = { id: ID, create, step, autopilot, budgetFrames: frames(15) };
