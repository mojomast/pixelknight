/** Engine-neutral foe feel rules: flinch cooldown, pack separation and counter tips. */

// At least HURT_DURATION + BOSS_DECISION (0.22 + 0.68), so light spam can't re-flinch a boss before it decides (card #20).
export const FLINCH_COOLDOWN = 0.9;
export const HURT_DURATION = 0.22;
export const BOSS_DECISION = 0.68;
export const BOSS_DECISION_ENRAGED = 0.48;

export type FeelState = {
  kind: string;
  state: 'hurt' | 'idle';
  stateT: number;
  flinchCd: number;
  decision: number;
};

export type FeelOptions = {
  kind?: string;
  enraged?: boolean;
  decision?: number;
};

export type FeelBody = {
  x: number;
  z: number;
  r: number;
};

export type CounterFoe = {
  kind: string;
  counter: string;
};

export function createFeelState(opts: FeelOptions = {}): FeelState {
  const kind = opts.kind ?? 'foe';
  const decision = opts.decision
    ?? (kind === 'boss' ? (opts.enraged ? BOSS_DECISION_ENRAGED : BOSS_DECISION) : 0);
  return { kind, state: 'idle', stateT: 0, flinchCd: 0, decision };
}

/** Enter hurt only when the flinch cooldown is ready. Damage and knockback are the caller's job. */
export function applyLightHit(e: FeelState): boolean {
  if (e.flinchCd > 0) return false;
  e.flinchCd = FLINCH_COOLDOWN;
  e.state = 'hurt';
  e.stateT = 0;
  return true;
}

/** Count down the flinch gate; advance hurt to idle after HURT_DURATION, then bank idle time. */
export function tickFeel(e: FeelState, dt: number): void {
  if (dt <= 0) return;
  e.flinchCd = Math.max(0, e.flinchCd - dt);
  let remaining = dt;
  if (e.state === 'hurt') {
    const left = HURT_DURATION - e.stateT;
    if (remaining < left) {
      e.stateT += remaining;
      return;
    }
    remaining -= Math.max(0, left);
    e.state = 'idle';
    e.stateT = 0;
  }
  e.stateT += remaining;
}

/** True when the foe is idle and has held that state for its decision timer. */
export function canDecide(e: FeelState): boolean {
  return e.state === 'idle' && e.stateT + 1e-9 >= e.decision;
}

/** Push two overlapping circular bodies apart until their edges no longer intersect. */
export function separatePair(a: FeelBody, b: FeelBody): void {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const min = a.r + b.r;
  const d = Math.hypot(dx, dz);
  if (d >= min) return;
  let nx = 1;
  let nz = 0;
  if (d > 1e-6) {
    nx = dx / d;
    nz = dz / d;
  }
  const push = (min - d) / 2;
  a.x -= nx * push;
  a.z -= nz * push;
  b.x += nx * push;
  b.z += nz * push;
}

/** First sight of a kind yields its bestiary counter tip once; later sightings are silent. */
export function counterTip(
  seen: Set<string>,
  kind: string,
  bestiary: readonly CounterFoe[],
): string | null {
  if (seen.has(kind)) return null;
  seen.add(kind);
  const entry = bestiary.find((foe) => foe.kind === kind);
  return entry && entry.counter.length > 0 ? entry.counter : null;
}
