// Camera rig: where the gameplay camera sits each frame, moved out of the sync() step in game.ts.
//
// Three modes (Settings → Display → Camera, or the view key, T by default, which cycles them):
// - 'top' (default): the HD-2D diorama camera, unchanged from game.ts. It trails `focus`, takes
//   screen shake, and keeps the tilt-shift band on the knight.
// - 'first': the camera sits at the knight's eyes and the knight's own sprite is hidden.
// - 'third': the camera rides a boom behind the knight, shortened against room walls.
// Both opt-in modes look along a view yaw. Movement is view-relative (input.setViewYaw), swings
// aim straight ahead, tilt-shift is off, and the view turns with pointer-locked mouse look (click
// the game), the turn keys (U/O by default) or the right stick. Maths: src/core/fpview.ts.
//
// The opt-in modes only apply during a live run with the knight alive. The title screen, the death
// beat and the results screen keep the top-down camera.
import type { DirectionalLight, PerspectiveCamera } from 'three/webgpu';
import { FP, TP, fpAim, fpEye, fpTurn, nextCameraMode, tpBoom, tpEye, yawFromFacing } from '../core/fpview.ts';
import type { CameraMode, GroundBounds } from '../core/fpview.ts';
import type { InputSource } from '../ports/input';
import type { PostController } from '../post';
import { TUNE } from '../tune';

export type CameraRigDeps = {
  camera: PerspectiveCamera;
  sun: DirectionalLight;
  post: Pick<PostController, 'setFocusY' | 'setTiltShift'>;
  input: Pick<InputSource, 'setViewYaw' | 'takeLook' | 'setPointerLock'>;
  player: { x: number; z: number; facingX: number; facingZ: number };
  projectToScreen: (x: number, y: number, z: number) => { y: number };
  getViewportH: () => number;
  /** Walkable bounds of the current room, for the third-person boom; null when there is no room. */
  getBounds: () => GroundBounds | null;
  /** The mode to show now: the setting during a live run with the knight alive, otherwise 'top'. */
  wantMode: () => CameraMode;
  /** The stored setting, and a way to store a new one (the view key cycles it). */
  getModeSetting: () => CameraMode;
  setModeSetting: (mode: CameraMode) => void;
};

/** [Claude] Placeholders: shake is harsher close to the knight, so the opt-in modes scale it down. */
const SHAKE: Record<CameraMode, number> = { top: 1, first: 0.35, third: 0.6 };

export function createCameraRig(deps: CameraRigDeps) {
  const { camera, sun, post, input, player } = deps;
  let mode: CameraMode = 'top';
  let yaw = Math.PI;
  let live = false;

  const setMode = (next: CameraMode): void => {
    if (next === mode) return;
    const wasTop = mode === 'top';
    mode = next;
    // Leaving top-down, start looking where the knight faces, so switching never spins the view.
    // First ↔ third keeps the current yaw.
    if (wasTop) yaw = yawFromFacing(player.facingX, player.facingZ);
    camera.fov = mode === 'first' ? FP.fov : mode === 'third' ? TP.fov : TUNE.camFov;
    camera.updateProjectionMatrix();
    post.setTiltShift(mode === 'top');
    input.setViewYaw(mode === 'top' ? null : yaw);
    if (mode === 'top') input.setPointerLock(false);
  };

  return {
    mode: (): CameraMode => mode,
    /** First person hides the knight's own sprite; the other modes show it. */
    hidesKnight: (): boolean => mode === 'first',

    toggle(): void {
      deps.setModeSetting(nextCameraMode(deps.getModeSetting()));
    },

    /** Called once per frame on the live gameplay path only (not in menus, pause, map or modals). */
    look(dt: number): void {
      live = true;
      setMode(deps.wantMode());
      if (mode === 'top') return;
      input.setPointerLock(true);
      const { axis, mouseDx } = input.takeLook();
      yaw = fpTurn(yaw, dt, axis, mouseDx);
      input.setViewYaw(yaw);
    },

    /** Swing aim in the opt-in modes (straight ahead), or null to keep the top-down mouse/stick/soft aim. */
    aim(): { x: number; z: number } | null {
      return mode === 'top' ? null : fpAim(player.x, player.z, yaw);
    },

    /** Places the camera, the tilt-shift band and the sun's shadow frustum. Called every frame. */
    place(focus: { x: number; z: number }, shake: number, elapsed: number): void {
      setMode(deps.wantMode());
      // Mouse look only while play is live; menus, pause and the map get the cursor back.
      if (!live) input.setPointerLock(false);
      live = false;

      const n = (seed: number) => Math.sin(elapsed * 43 + seed) * 0.55 + Math.sin(elapsed * 27 + seed * 1.6) * 0.45;
      const k = SHAKE[mode];
      const sx = n(1) * 0.34 * shake * k;
      const sy = n(2) * 0.18 * shake * k;
      const sz = n(3) * 0.3 * shake * k;
      if (mode === 'top') {
        camera.position.set(focus.x + sx, TUNE.camHeight + sy, focus.z + TUNE.camBack + sz);
        camera.lookAt(focus.x + sx, TUNE.camPitchLook + sy, focus.z + sz);
        // Keep Tilt-Shift sharp band centered on the hero's projected screen Y!
        const heroProj = deps.projectToScreen(player.x, 0.85, player.z);
        post.setFocusY(1 - heroProj.y / Math.max(1, deps.getViewportH()));
      } else {
        const { eye, look } = mode === 'first'
          ? fpEye(player.x, player.z, yaw)
          : tpEye(player.x, player.z, yaw, tpBoom(player.x, player.z, yaw, deps.getBounds()));
        camera.position.set(eye.x + sx, eye.y + sy, eye.z + sz);
        camera.lookAt(look.x + sx, look.y + sy, look.z + sz);
        post.setFocusY(0.5);
      }

      // Directional shadow frustum tracks focus cleanly
      sun.position.set(focus.x + 8.5, 17, focus.z + 5.5);
      sun.target.position.set(focus.x, 0, focus.z);
      const span = 14;
      Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span });
      sun.shadow.camera.updateProjectionMatrix();
    },
  };
}

export type CameraRig = ReturnType<typeof createCameraRig>;
