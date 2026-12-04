// parry-volley-riposte: pure rule for the Parry Volley into Riposte (card #148, ROOM-MECHANICS.md).
// A turret on a fixed line fires a volley of VOLLEY_BOLTS bolts at a fixed gap, after a visible charge. A parry
// opens a PARRY_FRAMES deflect window (the card's 12-frame fairness contract); a bolt that reaches the actor
// inside it is deflected, one that reaches it outside it ends the run. Deflecting the LAST bolt of a volley
// staggers the turret for STAGGER_FRAMES, and only a strike inside that window (the riposte) clears the room.
// A strike on an unstaggered turret just clangs off it.
import {
  ATTACK_COOLDOWN_FRAMES, ATTACK_RANGE,
  type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'parry-volley-riposte';
export const TURRET = { x: 5.5, z: 0 };
export const START = { x: 1, z: 0 };
export const BOLT_SPEED = 0.2;
/** A bolt reaches the actor when its x falls to the actor's x plus this. */
export const BOLT_HIT_R = 0.3;
export const VOLLEY_BOLTS = 3;
export const BOLT_GAP = frames(0.65);
export const VOLLEY_START = frames(1.0);
export const VOLLEY_PERIOD = frames(5.0);
/** Charge tell shown before the first bolt of each volley. */
export const CHARGE_FRAMES = frames(0.5);
export const PARRY_FRAMES = 12;
export const PARRY_COOLDOWN = frames(0.5);
export const STAGGER_FRAMES = frames(1.5);
/** The turret is struck from within this distance of its centre. */
export const RIPOSTE_REACH = ATTACK_RANGE + 0.5;
/** Autopilot presses parry when a bolt is this many frames from the actor: the middle of the 12-frame deflect span. */
export const PARRY_LEAD = 6;

export interface Bolt { spawn: number; volley: number; index: number; x: number }

export interface ParryState extends CoreState {
  bolts: Bolt[];
  parryLeft: number;
  parryCd: number;
  deflected: number;
  /** Frames of stagger left; 0 when the turret is armed. */
  stagger: number;
  /** Volley number whose remaining bolts were cancelled by a stagger. */
  cancelled: number;
  riposted: boolean;
}

/** Frames to the next bolt spawn, as a pure function of frame (the schedule the view and tests read). */
export function boltSpawnAt(frame: number): { volley: number; index: number } | null {
  if (frame < VOLLEY_START) return null;
  const rel = (frame - VOLLEY_START) % VOLLEY_PERIOD;
  if (rel % BOLT_GAP !== 0) return null;
  const index = rel / BOLT_GAP;
  return index < VOLLEY_BOLTS ? { volley: Math.floor((frame - VOLLEY_START) / VOLLEY_PERIOD), index } : null;
}

/** True during the charge tell before a volley's first bolt. */
export function charging(frame: number): boolean {
  if (frame < VOLLEY_START - CHARGE_FRAMES) return false;
  const rel = (frame - (VOLLEY_START - CHARGE_FRAMES)) % VOLLEY_PERIOD;
  return rel < CHARGE_FRAMES;
}

export function create(): ParryState {
  return {
    frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false,
    bolts: [], parryLeft: 0, parryCd: 0, deflected: 0, stagger: 0, cancelled: -1, riposted: false,
  };
}

export function step(s: ParryState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  stepActor(a, { ...i, dash: false });
  if (s.parryCd > 0) s.parryCd--;
  if (i.parry && s.parryCd === 0) {
    s.parryLeft = PARRY_FRAMES;
    s.parryCd = PARRY_COOLDOWN;
    log(s, 'parry');
  }
  // Strike: only a staggered turret in reach takes it.
  if (i.attack && a.attackCd === 0) {
    a.attackCd = ATTACK_COOLDOWN_FRAMES;
    if (Math.hypot(TURRET.x - a.x, TURRET.z - a.z) <= RIPOSTE_REACH) {
      if (s.stagger > 0) {
        s.riposted = true;
        s.done = true;
        log(s, 'riposte');
        log(s, 'cleared');
        return;
      }
      log(s, 'clang');
    }
  }
  // The turret fires on the schedule unless it is staggered or this volley was cancelled.
  if (s.stagger > 0) s.stagger--;
  const spawn = boltSpawnAt(s.frame);
  if (spawn && s.stagger === 0 && spawn.volley !== s.cancelled) {
    s.bolts.push({ spawn: s.frame, volley: spawn.volley, index: spawn.index, x: TURRET.x });
    if (spawn.index === 0) log(s, `volley-${spawn.volley}`);
  }
  // Bolts fly along the fixed line and are resolved against the actor.
  const keep: Bolt[] = [];
  for (const b of s.bolts) {
    b.x -= BOLT_SPEED;
    if (b.x <= a.x + BOLT_HIT_R) {
      if (s.parryLeft > 0) {
        s.deflected++;
        log(s, `deflect volley=${b.volley} bolt=${b.index}`);
        if (b.index === VOLLEY_BOLTS - 1) {
          s.stagger = STAGGER_FRAMES;
          s.cancelled = b.volley;
          log(s, 'turret-staggered');
        }
      } else {
        a.hits++;
        s.failed = true;
        log(s, `player-hit-by-bolt volley=${b.volley} bolt=${b.index}`);
        return;
      }
    } else {
      keep.push(b);
    }
  }
  s.bolts = keep;
  if (s.parryLeft > 0) s.parryLeft--;
  s.frame++;
}

/** Frames until the nearest bolt reaches the actor (1 means this very step), or Infinity. */
export function framesToImpact(s: ParryState): number {
  let best = Infinity;
  for (const b of s.bolts) best = Math.min(best, Math.ceil((b.x - (s.actor.x + BOLT_HIT_R)) / BOLT_SPEED));
  return best;
}

/** Parry on the incoming frame; when the turret staggers, close in and strike. */
export function autopilot(s: ParryState): MechInput {
  const a = s.actor;
  if (s.stagger > 0) {
    const dx = TURRET.x - a.x;
    if (Math.hypot(dx, TURRET.z - a.z) <= RIPOSTE_REACH - 0.1) return input({ attack: true });
    return input({ mx: dx, mz: TURRET.z - a.z });
  }
  return framesToImpact(s) <= PARRY_LEAD ? input({ parry: true }) : input({});
}

export const core: MechanicCore<ParryState> = { id: ID, create, step, autopilot, budgetFrames: frames(12) };
