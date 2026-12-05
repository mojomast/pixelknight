// First-person view maths for the optional first-person camera (Settings → Display).
//
// Pure: no three.js, no DOM, no wall clock. src/systems/camera-rig.ts turns these numbers into a
// camera pose, and src/input.ts uses fpWishToWorld so movement is relative to where you look.
//
// Yaw follows the game's existing convention (src/game.ts `pyaw`): the facing vector is
// (sin yaw, cos yaw) on the ground, so yaw = atan2(facingX, facingZ). +x is east, +z is south.
// The knight starts a room facing north (0, -1), which is yaw = π.
//
// [Claude] Every number in FP below is a placeholder picked so the mode is playable; none of it is
// a design decision. See the SPEC.md Open question on the first-person camera.

export const FP = {
  /** Camera height above the floor. The knight sprite is about 1.6 tall. Placeholder. */
  eyeHeight: 1.35,
  /** Vertical field of view in degrees (the top-down camera uses TUNE.camFov = 35). Placeholder. */
  fov: 62,
  /** Fixed look-down angle in radians so floor telegraphs stay in view. Placeholder. */
  pitch: -0.1,
  /** Turn speed for the turn keys and the right stick, radians per second. Placeholder. */
  turnSpeed: 2.6,
  /** Mouse-look sensitivity while the pointer is locked, radians per pixel. Placeholder. */
  mouseSens: 0.0032,
  /** How far ahead of the knight the swing aim point sits. Matches the right-stick aim reach. */
  aimReach: 4,
} as const;

const TAU = Math.PI * 2;

/** Wraps any angle into (-π, π]. */
export function wrapYaw(yaw: number): number {
  if (!Number.isFinite(yaw)) return Math.PI;
  let y = yaw % TAU;
  if (y <= -Math.PI) y += TAU;
  else if (y > Math.PI) y -= TAU;
  return y;
}

/** Yaw for a facing vector; a zero vector falls back to north (π). */
export function yawFromFacing(facingX: number, facingZ: number): number {
  if (Math.hypot(facingX, facingZ) < 1e-6) return Math.PI;
  return wrapYaw(Math.atan2(facingX, facingZ));
}

/** Unit ground vector the view looks along. */
export function fpForward(yaw: number): { x: number; z: number } {
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

/**
 * Rotates a screen-style wish (x = right, z = back, as src/input.ts reports it for the top-down
 * camera) into a world-space wish for a view facing `yaw`. "Up" walks forward, "left"/"right"
 * strafe. Length is preserved, so diagonal clamping done by the caller still holds.
 */
export function fpWishToWorld(yaw: number, wishX: number, wishZ: number): { x: number; z: number } {
  const s = Math.sin(yaw);
  const c = Math.cos(yaw);
  const forward = -wishZ;
  // right = (-cos yaw, sin yaw): for yaw = π (north) that is east.
  return { x: s * forward - c * wishX, z: c * forward + s * wishX };
}

/**
 * Next yaw after one frame of turning. `axis` is -1…1 from the turn keys or the right stick
 * (positive turns right, i.e. clockwise seen from above); `mouseDx` is locked-pointer pixels.
 */
export function fpTurn(yaw: number, dt: number, axis: number, mouseDx: number): number {
  const a = Math.max(-1, Math.min(1, Number.isFinite(axis) ? axis : 0));
  const m = Number.isFinite(mouseDx) ? mouseDx : 0;
  // Turning right from north (π) must face east (π/2), so a right turn lowers yaw.
  return wrapYaw(yaw - a * FP.turnSpeed * Math.max(0, dt) - m * FP.mouseSens);
}

/** Camera eye position and look-at target for a knight standing at (x, z) facing `yaw`. */
export function fpEye(x: number, z: number, yaw: number): {
  eye: { x: number; y: number; z: number };
  look: { x: number; y: number; z: number };
} {
  const f = fpForward(yaw);
  const flat = Math.cos(FP.pitch);
  return {
    eye: { x, y: FP.eyeHeight, z },
    look: { x: x + f.x * flat, y: FP.eyeHeight + Math.sin(FP.pitch), z: z + f.z * flat },
  };
}

/** Ground point the knight's swings and casts aim at: straight ahead along the view. */
export function fpAim(x: number, z: number, yaw: number): { x: number; z: number } {
  const f = fpForward(yaw);
  return { x: x + f.x * FP.aimReach, z: z + f.z * FP.aimReach };
}
