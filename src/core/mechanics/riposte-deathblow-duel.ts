// riposte-deathblow-duel: pure rule for the Riposte Window Duel (card #148, ROOM-MECHANICS.md). Ability: dodge-parry.
// A shielded elite swings a heavy blow on a fixed beat after a visible tell. A parry that is open on the swing frame
// (a PARRY_FRAMES window) staggers it; a strike inside the stagger is a riposte. Strikes at an unstaggered elite
// clang off its shield. A swing that lands with no parry open ends the run; one that falls short of the actor
// (out of reach) just whiffs. RIPOSTES_NEEDED clean cycles clear the room.
import {
  ATTACK_COOLDOWN_FRAMES, ATTACK_RANGE,
  type CoreState, type MechanicCore, type MechInput,
  frames, input, log, newActor, stepActor,
} from './common.ts';

export const ID = 'riposte-deathblow-duel';
export const ELITE = { x: 5, z: 0 };
export const START = { x: 1, z: 0 };
export const SWING_START = frames(1.5);
export const SWING_PERIOD = frames(3);
export const TELL_FRAMES = frames(0.5);
export const SWING_REACH = 2.5;
export const PARRY_FRAMES = 12;
export const PARRY_COOLDOWN = frames(0.5);
export const STAGGER_FRAMES = frames(1.2);
export const RIPOSTE_REACH = ATTACK_RANGE + 0.5;
export const RIPOSTES_NEEDED = 3;
/** Autopilot parries this many frames before the swing lands. */
export const PARRY_LEAD = 6;

export interface DuelState extends CoreState {
  parryLeft: number;
  parryCd: number;
  stagger: number;
  ripostes: number;
  deflected: number;
}

export const swings = (frame: number): boolean => frame >= SWING_START && (frame - SWING_START) % SWING_PERIOD === 0;

/** Frames until the next swing lands (0 means this very frame). */
export function framesToSwing(frame: number): number {
  if (frame <= SWING_START) return SWING_START - frame;
  return (SWING_PERIOD - ((frame - SWING_START) % SWING_PERIOD)) % SWING_PERIOD;
}

/** True during the tell before a swing. */
export const telling = (frame: number): boolean => framesToSwing(frame) <= TELL_FRAMES;

export function create(): DuelState {
  return { frame: 0, actor: newActor(START.x, START.z), events: [], done: false, failed: false, parryLeft: 0, parryCd: 0, stagger: 0, ripostes: 0, deflected: 0 };
}

const dist = (s: DuelState): number => Math.hypot(ELITE.x - s.actor.x, ELITE.z - s.actor.z);

export function step(s: DuelState, i: MechInput): void {
  if (s.done || s.failed) return;
  const a = s.actor;
  stepActor(a, { ...i, dash: false });
  if (s.parryCd > 0) s.parryCd--;
  if (i.parry && s.parryCd === 0) { s.parryLeft = PARRY_FRAMES; s.parryCd = PARRY_COOLDOWN; log(s, 'parry'); }
  if (i.attack && a.attackCd === 0) {
    a.attackCd = ATTACK_COOLDOWN_FRAMES;
    if (dist(s) <= RIPOSTE_REACH) {
      if (s.stagger > 0) {
        s.stagger = 0;
        s.ripostes++;
        log(s, `riposte ${s.ripostes}`);
        if (s.ripostes >= RIPOSTES_NEEDED) { s.done = true; log(s, 'cleared'); return; }
      } else log(s, 'clang');
    }
  }
  if (s.stagger > 0) s.stagger--;
  if (swings(s.frame) && s.stagger === 0) {
    if (dist(s) > SWING_REACH) log(s, 'swing-whiffed');
    else if (s.parryLeft > 0) { s.deflected++; s.stagger = STAGGER_FRAMES; log(s, 'swing-deflected'); log(s, 'elite-staggered'); }
    else { a.hits++; s.failed = true; log(s, 'player-hit-by-swing'); return; }
  }
  if (s.parryLeft > 0) s.parryLeft--;
  s.frame++;
}

/** Close to striking reach, parry on the beat, strike while it is staggered. */
export function autopilot(s: DuelState): MechInput {
  const a = s.actor;
  const inReach = dist(s) <= RIPOSTE_REACH - 0.1;
  if (s.stagger > 0) return inReach ? input({ attack: true }) : input({ mx: ELITE.x - a.x, mz: ELITE.z - a.z });
  if (!inReach) return input({ mx: ELITE.x - a.x, mz: ELITE.z - a.z });
  return framesToSwing(s.frame) <= PARRY_LEAD ? input({ parry: true }) : input({});
}

export const core: MechanicCore<DuelState> = { id: ID, create, step, autopilot, budgetFrames: frames(12) };
