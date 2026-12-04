// The element contract for room-mechanic proofs of concept (card #148, docs/pixel-knight/ROOM-MECHANICS.md).
// An element is two halves: a PURE core in src/core/mechanics/<id>.ts (state machine and geometry, no
// three.js, no DOM, replayable) and a view module here that draws it and wires it to a gallery.
// The gallery is the renderer; the pure core is the game rule.
import type * as THREE from 'three';
import type { Box, CoreStatus, MechInput } from '../../core/mechanics/common.ts';

/** A blocker; `active` is omitted for always-solid boxes (walls) and polled for moving ones (a shutter). */
export interface SolidBox extends Box {
  active?: () => boolean;
}

/** A volume that hurts. `active` says whether it can hurt right now (a spike gate when shut). */
export interface HazardVolume {
  id: string;
  shape: 'box' | 'circle';
  x: number;
  z: number;
  /** Half extents for a box. */
  hx?: number;
  hz?: number;
  /** Radius for a circle. */
  r?: number;
  active: () => boolean;
}

/** What an element is given to build into. A real room would hand the same three things over. */
export interface MechCtx {
  /** Everything the element draws goes here; the gallery removes the group when it switches element. */
  group: THREE.Group;
  /** The element pushes its colliders here. */
  solids: SolidBox[];
  /** The element pushes its damage volumes here. */
  hazards: HazardVolume[];
}

/** The player proxy the gallery owns. The element reads `input` and writes the pose back each frame. */
export interface ActorProxy {
  input: MechInput;
  x: number;
  z: number;
  fx: number;
  fz: number;
  dashing: boolean;
  hits: number;
}

export interface MechInstance {
  /** Per-frame hook: step the pure core at a fixed 1/60 s from `actor.input`, then redraw. */
  update(dt: number, actor: ActorProxy): void;
  /** The core's scripted clear path for the current state: exactly what the tests drive. */
  autopilot(): MechInput;
  status(): CoreStatus;
  /** One line for the gallery's text panel. */
  hud(): string;
  /** Frame stamped log of the pure core, for the check script and for screenshots. */
  events(): readonly string[];
  frame(): number;
  reset(): void;
}

/** What the registry holds for each implemented element. */
export interface MechDescriptor {
  id: string;
  name: string;
  /** The progression ability it exercises (`dash`, `projectile`, `combat-none`, ...). */
  ability: string;
  /** Rough seconds it adds to a room, from the document. */
  secondsAdded: number;
  /** One sentence for the gallery panel. */
  blurb: string;
  /** Which keys do the thing. */
  controls: string;
  build(ctx: MechCtx): MechInstance;
}
