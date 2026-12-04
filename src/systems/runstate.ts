import type { Mesh } from 'three/webgpu';
import type { GearId } from '../gear';
import type { MetaState } from '../meta';
import type { Verb } from '../region';
import type { RelicId } from '../relics';
import type { ExtraSave } from '../extrasave';
import type { CodexSave } from '../storyflow';

export type GearMarker = { id: GearId; mesh: Mesh; phase: number };
export type RelicMarker = { id: string; mesh: Mesh; phase: number };

/**
 * The state several systems share (GAME-DECOMPOSITION.md section 5).
 * A view over the `createGame` closure: `createGame` builds it with accessor properties over its own
 * `let`s, so there is one copy of each value. Read a field where you use it; never cache it in a local
 * across a call that can reassign it.
 */
export interface RunState {
  save: CodexSave;
  extra: ExtraSave;
  ownedRelics: RelicId[];
  gearMarkers: GearMarker[];
  relicMarkers: RelicMarker[];
  sideHudDirty: boolean;
  /** Mutated in place (`meta.gear = …`), never reassigned. */
  readonly meta: MetaState;
  /** Mutated in place (add/has), never reassigned. */
  readonly verbs: Set<Verb>;
}
