import type { ColorSlot, ScalarSlot } from './view.ts';

/**
 * Engine-neutral view port for a foe, the sibling of `ActorView` in `./view.ts`.
 *
 * The foe step (src/enemy.ts) decides state, intent, telegraph timing and damage, and writes
 * the result through these slots: the sprite flags, a tint/emissive colour, and the telegraph
 * lane and danger disc (visibility, placement, fill progress, colour). The timings that drive
 * those writes stay in the model. How a slot is drawn belongs to the view.
 *
 * A Godot adapter would back `mesh` with a Node3D, `lane`/`disc` with decal or MeshInstance3D
 * nodes and the slots with shader parameters; a Unity adapter would use transforms plus
 * MaterialPropertyBlock values. The shapes are structural, so three.js objects satisfy them
 * without a wrapper. Nothing here imports three.js or touches the browser.
 */

/** A placeable, hideable node (a three.js Object3D, a Godot Node3D, a Unity Transform). */
export type NodeSlot = {
  visible: boolean;
  position: { y: number; set(x: number, y: number, z: number): unknown };
  rotation: { y: number };
  scale: { setScalar(s: number): unknown };
};

/** Directional charge/slash lane. */
export type LaneView = { mesh: NodeSlot; fill: ScalarSlot; color: ColorSlot };

/** Ground danger disc. */
export type DiscView = { mesh: NodeSlot; progress: ScalarSlot; color: ColorSlot };

/** A swappable drawn model attached to the foe mesh (dispose is idempotent on the view side). */
export type FoeModelHandle = {
  root: { rotation: { y: number } };
  update(dt: number, state: string): void;
  dispose(): void;
};

export type FoeView = {
  mesh: NodeSlot;
  lane: LaneView;
  disc: DiscView;
  walking: ScalarSlot;
  alert: ScalarSlot;
  flash: ScalarSlot;
  scaleX: ScalarSlot;
  scaleY: ScalarSlot;
  tint: ColorSlot;
  emissive: ColorSlot;
  model: FoeModelHandle | null;
};
