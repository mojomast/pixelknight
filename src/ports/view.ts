/**
 * Engine-neutral view port for a simulated actor.
 *
 * Player rules only need to borrow a handful of presentation hooks from whatever draws the
 * actor: visibility, a walk cycle flag, a hit flash, a squash/stretch scale, and an emissive
 * tint. Keeping those behind this port lets the rules run headless (tests, tooling) and be
 * ported away from three.js.
 *
 * A Godot adapter would expose a Sprite3D (or AnimatedSprite3D) with `mesh`/`visible`, drive
 * `walking` from an animation blend, and write `modulate`/`self_modulate` plus scale. A Unity
 * adapter would wrap a SpriteRenderer (enabled, color, transform.localScale) and an emissive
 * material property. Nothing here imports three.js or touches the browser.
 */
export type ScalarSlot = { value: number };

/** One colour channel writer; `set` returns whatever the backing engine returns. */
export type ColorSlot = { value: { set(r: number, g: number, b: number): unknown } };

export type ActorView = {
  mesh: { visible: boolean };
  walking: ScalarSlot;
  flash: ScalarSlot;
  scaleX: ScalarSlot;
  scaleY: ScalarSlot;
  emissive: ColorSlot;
};
