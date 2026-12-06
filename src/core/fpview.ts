// View maths for the optional first-person and third-person cameras (Settings → Display → Camera).
//
// Pure: no three.js, no DOM, no wall clock. src/systems/camera-rig.ts turns these numbers into a
// camera pose, and src/input.ts uses fpWishToWorld so movement is relative to where you look. Both
// optional modes share the view yaw, turning, view-relative movement and forward aim; they differ
// only in where the camera sits (fpEye at the knight's eyes, tpEye on a boom behind the knight).
//
// Yaw follows the game's existing convention (src/game.ts `pyaw`): the facing vector is
// (sin yaw, cos yaw) on the ground, so yaw = atan2(facingX, facingZ). +x is east, +z is south.
// The knight starts a room facing north (0, -1), which is yaw = π.
//
// [Claude] Every number in FP and TP below is a placeholder picked so the modes are playable; none of
// it is a design decision. See the SPEC.md Open questions on the first- and third-person cameras.

/** 'top' is the game's default diorama camera; the other two are opt-in. */
export type CameraMode = 'top' | 'first' | 'third';
export const CAMERA_MODES: readonly CameraMode[] = ['top', 'first', 'third'];

/** The view key's cycle: top-down → first person → third person → top-down. */
export function nextCameraMode(mode: CameraMode): CameraMode {
  const i = CAMERA_MODES.indexOf(mode);
  return CAMERA_MODES[(i + 1) % CAMERA_MODES.length] ?? 'top';
}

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

export const TP = {
  /** Boom length: how far behind the knight the camera sits when nothing is in the way. Placeholder. */
  boom: 4.6,
  /** Shortest boom when backed against a wall. Short enough that the camera stays in the room. Placeholder. */
  minBoom: 0.4,
  /** The camera rises this much per unit the boom is shortened, so a short boom looks down over the shoulder. Placeholder. */
  craneRise: 0.35,
  /** Camera height above the floor. Placeholder. */
  height: 2.7,
  /** The camera looks at a point this far ahead of the knight... Placeholder. */
  lookAhead: 2.2,
  /** ...at this height, so the knight sits low in frame and the room ahead stays in view. Placeholder. */
  lookHeight: 1.1,
  /** How far past the knight's walkable bounds the camera may go (walls sit 0.8 out). Placeholder. */
  wallMargin: 0.5,
  /** Vertical field of view in degrees. Placeholder. */
  fov: 55,
} as const;

export type GroundBounds = { minX: number; maxX: number; minZ: number; maxZ: number };

/**
 * Boom length for a knight at (x, z) looking along `yaw`: TP.boom, shortened so the camera stays
 * inside `bounds` grown by TP.wallMargin (it never ends up behind a room wall), but never below
 * TP.minBoom. No bounds (title screen, between rooms) means the full boom.
 */
export function tpBoom(x: number, z: number, yaw: number, bounds: GroundBounds | null): number {
  let boom: number = TP.boom;
  if (bounds) {
    const f = fpForward(yaw);
    const bx = -f.x;
    const bz = -f.z;
    const m = TP.wallMargin;
    if (bx > 1e-6) boom = Math.min(boom, (bounds.maxX + m - x) / bx);
    if (bx < -1e-6) boom = Math.min(boom, (bounds.minX - m - x) / bx);
    if (bz > 1e-6) boom = Math.min(boom, (bounds.maxZ + m - z) / bz);
    if (bz < -1e-6) boom = Math.min(boom, (bounds.minZ - m - z) / bz);
  }
  return Math.max(TP.minBoom, Number.isFinite(boom) ? boom : TP.boom);
}

/** Camera eye and look-at target for the behind-the-knight camera. */
export function tpEye(x: number, z: number, yaw: number, boom: number): {
  eye: { x: number; y: number; z: number };
  look: { x: number; y: number; z: number };
} {
  const f = fpForward(yaw);
  return {
    eye: { x: x - f.x * boom, y: TP.height + Math.max(0, TP.boom - boom) * TP.craneRise, z: z - f.z * boom },
    look: { x: x + f.x * TP.lookAhead, y: TP.lookHeight, z: z + f.z * TP.lookAhead },
  };
}
