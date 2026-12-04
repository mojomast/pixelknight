/**
 * Foe phase template (card #88). Pure rules: no three.js, no DOM.
 *
 * A phased foe has a table of `FoePhase` rows in src/content/foes.ts (`FOE_PHASES`). Each row says
 * from which health fraction it applies and what changes there:
 *   trigger  `atHp`   - the phase is live while hp <= maxHp * atHp (the lowest matching row wins)
 *   tell     `moves`  - the move list it cycles; each move's own wind-up is its tell
 *   pattern  `speed`, `spacing`, `idle` - how fast it moves, the range it holds, and the pause
 *            before each move
 *   look     `tint`   - optional rig tint / emissive applied while the phase is live
 * Recovery after each move is the move's own recovery in src/enemy.ts, so every phase stays
 * punishable. A foe with no row for its current hp has no phase and keeps its own legacy AI.
 *
 * BOSS-A (#89) reuses this: add rows to FOE_PHASES for the boss kind; no new code path is needed.
 */
import { FOE_PHASES } from '../content/foes.ts';

export type TeleKind =
  | 'charge' | 'slash' | 'cast' | 'slam' | 'nova' | 'blink' | 'mine' | 'bash' | 'chant'
  | 'thrust' | 'yank' | 'hex' | 'dive' | 'beam' | 'burrow';

export type PhaseTint = { tint: readonly [number, number, number]; emissive?: readonly [number, number, number] };

export type FoePhase = {
  /** Live while hp <= maxHp * atHp. */
  atHp: number;
  /** Move speed, world units per second. */
  speed: number;
  /** Range the foe holds from the knight. */
  spacing: number;
  /** Seconds of patrol before it starts its next move. */
  idle: number;
  /** Cycled in order by `pattern`. */
  moves: readonly TeleKind[];
  tint?: PhaseTint;
  /** Number of add-wave shades the boss calls when it enters this phase (#140). */
  adds?: number;
  /** Consecutive add waves this phase owes, each of `adds` shades (#140 slice C). */
  waves?: number;
};

export type PhasedFoe = { kind: string; hp: number; maxHp: number };

export type PhaseSubject = PhasedFoe & { variant?: string };

/**
 * Boss phases are the Sovereign Beetle only (#89). The Ash Warden (the `boss` kind when the Glass Vow
 * is taken) keeps its own legacy AI, so FOE_PHASES.boss must never apply to it.
 */
export function phasedKind(e: PhaseSubject): boolean {
  return !(e.kind === 'boss' && e.variant === 'warden');
}

export function livePhase(e: PhaseSubject): FoePhase | null {
  return phasedKind(e) ? phaseOf(e) : null;
}

/** Index of the live phase for a given hp, or -1 when the foe has none (or has no table). */
export function phaseIndexAt(kind: string, hp: number, maxHp: number): number {
  const rows = FOE_PHASES[kind];
  if (!rows) return -1;
  let found = -1;
  let best = Infinity;
  for (let i = 0; i < rows.length; i++) {
    if (hp <= maxHp * rows[i].atHp && rows[i].atHp < best) {
      found = i;
      best = rows[i].atHp;
    }
  }
  return found;
}

export function phaseIndex(foe: PhasedFoe): number {
  return phaseIndexAt(foe.kind, foe.hp, foe.maxHp);
}

export function phaseOf(foe: PhasedFoe): FoePhase | null {
  const index = phaseIndex(foe);
  return index < 0 ? null : FOE_PHASES[foe.kind][index];
}

/**
 * True when `damage` carries the foe out of phase 1 into a deeper phase (the roar moment).
 * "Phase 1" is the span above the first row's trigger for a foe whose rows start below full
 * health (seneschal), or the first row itself (harrier's whole-health row).
 */
export function crossesPhase(foe: PhasedFoe, damage: number): boolean {
  if (!FOE_PHASES[foe.kind]) return false;
  return phaseIndexAt(foe.kind, foe.hp - damage, foe.maxHp) > phaseIndex(foe);
}

/** The parts of a boss and its summons that the add-wave ward needs (#140). */
export type WardBoss = { id: number; waveId?: number };
export type WaveSubject = { kind: string; didPhase: number; wavePhase?: number };

/**
 * True while a boss owes an add wave for a phase it has entered. The cue that announces the
 * crossing is transient (updateEnemy clears it), so the obligation lives on `didPhase` until the
 * game marks the wave spawned with `wavePhase`.
 */
export function bossWaveDue(foe: WaveSubject): boolean {
  return foe.kind === 'boss' && foe.didPhase >= 1 && foe.wavePhase !== foe.didPhase;
}

/**
 * A shade summoned by a boss add wave hunts the knight even when a room prop blocks its line of
 * sight (#140 slice D). Ordinary shades keep their sight-gated patrol, so this only changes wave
 * shades that would otherwise wander while the warded boss waits for them.
 */
export function huntsKnight(foe: { kind: string; summonedBy?: number }): boolean {
  return foe.kind === 'shade' && foe.summonedBy !== undefined;
}

export type WardFoe = {
  alive: boolean;
  kind: string;
  summonedBy?: number;
  waveId?: number;
};

/**
 * True while a shade from the boss's current add wave is still alive. Wave membership is explicit
 * (`summonedBy` + `waveId`); a shade from another wave or another summoner does not ward the boss.
 */
export function bossWarded(boss: WardBoss, foes: readonly WardFoe[]): boolean {
  if (boss.waveId === undefined) return false;
  return foes.some((foe) => foe.alive && foe.kind === 'shade'
    && foe.summonedBy === boss.id && foe.waveId === boss.waveId);
}
