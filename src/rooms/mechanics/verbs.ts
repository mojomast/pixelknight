// Verb adapter for room mechanics (card #148). The five elements that need the knight's verbs (throw, climb, hook, parry,
// carry) cannot read them off a position, so this derives one `VerbFrame` per game tick from what the room tick already
// has: the Player, plus three sources game.ts passes through the one existing `updateRoomProps` call. It duplicates
// nothing: every level-type verb is read straight off a Player field; the two edge-type verbs (throw, hook, interact) are
// latched here so a one-tick press is not lost between the game's tick and the mechanics' fixed 1/60 s frames.
//
// Where each verb comes from:
//   dashing    Player.state === 'dodge'
//   attacking  Player.state === 'attack'
//   throwing   Player.cue === 'javelin' (set for one tick by updatePlayer), or javelinCd jumping to a fresh cooldown
//   riposting  Player.riposteT > 0 (the Q cast's guard window; the only new Player field, set in verbs-cast.ts)
//   parrying   riposting, or attacking (a swing's cone already deflects foe bolts in game.ts; the element adds the facing test)
//   hooking    Player.hookT > 0 (a foe was just yanked by the real Hook)
//   hookCast   the Hook key's press edge, while the run has the grapple verb (input.actionDown('grapple'), verbs.has)
//   interact   the confirm key's press edge (Enter / pad A, the game's own interact binding; E is the javelin in the
//              default binds, so the javelin key is not used for it)
//   climbing   interact edge while the run has the climb verb (Rook Climb has no key of its own: it is only a gate walk today)
//   carrying   NOT derivable from Player: whether the knight holds a prop is the barrel's own state, kept in the latch
//              by the barrel adapter so the other adapters can read it
// No three.js and no clock in here.

/** The slice of Player the adapter reads. Every field after x/z is optional so a bare `{ x, z }` still works. */
export interface PlayerView {
  x: number;
  z: number;
  facingX?: number;
  facingZ?: number;
  state?: string;
  cue?: string | null;
  javelinCd?: number;
  javelinMaxCd?: number;
  hookT?: number;
  riposteT?: number;
}

/** A live projectile as the egg needs it (ProjectileManager's list satisfies this). */
export interface ProjectileView { owner: string; kind: string; x: number; z: number; r: number }

/** What game.ts hands the room tick besides the Player. All optional: a room built without them still runs. */
export interface LiveSources {
  projectiles?: { list: readonly ProjectileView[]; remove(p: ProjectileView): void };
  input?: { actionDown(action: 'grapple' | 'confirm'): boolean };
  verbs?: { has(verb: string): boolean };
}

export interface VerbFrame {
  /** The element's own fixed-step frame counter (not wall time). */
  frame: number;
  /** Aim: the knight's facing (the game turns the mouse or right stick into facing before this runs). */
  ax: number;
  az: number;
  dashing: boolean;
  attacking: boolean;
  throwing: boolean;
  riposting: boolean;
  parrying: boolean;
  hooking: boolean;
  hookCast: boolean;
  interact: boolean;
  climbing: boolean;
  carrying: boolean;
}

/** Per-room memory for the edge detectors. Lives on `room.mechanics`, so a new room starts clean. */
export interface VerbLatch {
  prevConfirm: boolean;
  prevGrapple: boolean;
  prevJavelinCd: number;
  carrying: boolean;
}

export const newLatch = (): VerbLatch => ({ prevConfirm: false, prevGrapple: false, prevJavelinCd: 0, carrying: false });

/** The press edges of one game tick, held per element until its next fixed frame consumes them. */
export interface Edges { throwing: boolean; hookCast: boolean; interact: boolean; climbing: boolean }
export const noEdges = (): Edges => ({ throwing: false, hookCast: false, interact: false, climbing: false });

/** Read this game tick's verbs (call once per tick; it advances the edge detectors). `frame` is left 0 for the caller to set. */
export function sampleVerbs(latch: VerbLatch, p: PlayerView, live?: LiveSources): VerbFrame {
  const confirm = !!live?.input?.actionDown('confirm');
  const grapple = !!live?.input?.actionDown('grapple');
  const javelinCd = p.javelinCd ?? 0;
  const throwing = p.cue === 'javelin' || (javelinCd > latch.prevJavelinCd + 0.01 && javelinCd >= (p.javelinMaxCd ?? Infinity) - 0.05);
  const interact = confirm && !latch.prevConfirm;
  const hookCast = grapple && !latch.prevGrapple && !!live?.verbs?.has('grapple');
  latch.prevConfirm = confirm;
  latch.prevGrapple = grapple;
  latch.prevJavelinCd = javelinCd;
  const attacking = p.state === 'attack';
  const riposting = (p.riposteT ?? 0) > 0;
  return {
    frame: 0,
    ax: p.facingX ?? 0,
    az: p.facingZ ?? 0,
    dashing: p.state === 'dodge',
    attacking,
    throwing,
    riposting,
    parrying: attacking || riposting,
    hooking: (p.hookT ?? 0) > 0,
    hookCast,
    interact,
    climbing: interact && !!live?.verbs?.has('climb'),
    carrying: latch.carrying,
  };
}

/** Fold one tick's edges into an element's held edges. */
export function holdEdges(held: Edges, v: VerbFrame): void {
  held.throwing ||= v.throwing;
  held.hookCast ||= v.hookCast;
  held.interact ||= v.interact;
  held.climbing ||= v.climbing;
}

/** The frame an element's rule sees: this tick's levels, the held edges (on its first fixed frame only), its own frame count. */
export function frameFor(v: VerbFrame, held: Edges, frame: number, first: boolean): VerbFrame {
  const out = { ...v, frame };
  if (first) {
    out.throwing = held.throwing;
    out.hookCast = held.hookCast;
    out.interact = held.interact;
    out.climbing = held.climbing;
    held.throwing = held.hookCast = held.interact = held.climbing = false;
  } else {
    out.throwing = out.hookCast = out.interact = out.climbing = false;
  }
  return out;
}
