// Camera rig: where the gameplay camera sits each frame, moved out of the sync() step in game.ts.
//
// Two modes:
// - Top-down (default): the HD-2D diorama camera, unchanged from game.ts: it trails `focus`, takes
//   screen shake, and keeps the tilt-shift band on the knight.
// - First person (optional, Settings → Display → "First-person camera", or the view key, T by
//   default): the camera sits at the knight's eyes and looks along a view yaw. Movement turns
//   view-relative (input.setViewYaw), swings aim straight ahead, the knight's own sprite is hidden,
//   and tilt-shift is off. Mouse look uses pointer lock (click the game to take it); the turn keys
//   (U/O by default) and the right stick turn too. Maths are in src/core/fpview.ts.
//
// First person is only used during a live run with the knight alive; the title screen, the death
// beat and the results screen keep the top-down camera.
import type { DirectionalLight, PerspectiveCamera } from 'three/webgpu';
import { FP, fpAim, fpEye, fpTurn, yawFromFacing } from '../core/fpview.ts';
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
  /** True when the setting is on and a run is live with the knight alive. */
  wantFirstPerson: () => boolean;
  /** Persists a new value for the first-person setting (the view key flips it). */
  setFirstPerson: (on: boolean) => void;
  isFirstPersonSetting: () => boolean;
};

/** [Claude] Placeholder: eye-level shake is much harsher than diorama shake, so it is scaled down. */
const FP_SHAKE = 0.35;

export function createCameraRig(deps: CameraRigDeps) {
  const { camera, sun, post, input, player } = deps;
  let firstPerson = false;
  let yaw = Math.PI;
  let live = false;

  const setMode = (on: boolean): void => {
    if (on === firstPerson) return;
    firstPerson = on;
    // Start looking where the knight faces, so switching never spins the view.
    if (on) yaw = yawFromFacing(player.facingX, player.facingZ);
    camera.fov = on ? FP.fov : TUNE.camFov;
    camera.updateProjectionMatrix();
    post.setTiltShift(!on);
    input.setViewYaw(on ? yaw : null);
    if (!on) input.setPointerLock(false);
  };

  return {
    isFirstPerson: (): boolean => firstPerson,

    toggle(): void {
      deps.setFirstPerson(!deps.isFirstPersonSetting());
    },

    /** Called once per frame on the live gameplay path only (not in menus, pause, map or modals). */
    look(dt: number): void {
      live = true;
      setMode(deps.wantFirstPerson());
      if (!firstPerson) return;
      input.setPointerLock(true);
      const { axis, mouseDx } = input.takeLook();
      yaw = fpTurn(yaw, dt, axis, mouseDx);
      input.setViewYaw(yaw);
    },

    /** Swing aim in first person (straight ahead), or null to keep the top-down mouse/stick/soft aim. */
    aim(): { x: number; z: number } | null {
      return firstPerson ? fpAim(player.x, player.z, yaw) : null;
    },

    /** Places the camera, the tilt-shift band and the sun's shadow frustum. Called every frame. */
    place(focus: { x: number; z: number }, shake: number, elapsed: number): void {
      setMode(deps.wantFirstPerson());
      // Mouse look only while play is live; menus, pause and the map get the cursor back.
      if (!live) input.setPointerLock(false);
      live = false;

      const n = (seed: number) => Math.sin(elapsed * 43 + seed) * 0.55 + Math.sin(elapsed * 27 + seed * 1.6) * 0.45;
      const sx = n(1) * 0.34 * shake;
      const sy = n(2) * 0.18 * shake;
      const sz = n(3) * 0.3 * shake;
      if (firstPerson) {
        const { eye, look } = fpEye(player.x, player.z, yaw);
        camera.position.set(eye.x + sx * FP_SHAKE, eye.y + sy * FP_SHAKE, eye.z + sz * FP_SHAKE);
        camera.lookAt(look.x + sx * FP_SHAKE, look.y + sy * FP_SHAKE, look.z + sz * FP_SHAKE);
        post.setFocusY(0.5);
      } else {
        camera.position.set(focus.x + sx, TUNE.camHeight + sy, focus.z + TUNE.camBack + sz);
        camera.lookAt(focus.x + sx, TUNE.camPitchLook + sy, focus.z + sz);
        // Keep Tilt-Shift sharp band centered on the hero's projected screen Y!
        const heroProj = deps.projectToScreen(player.x, 0.85, player.z);
        post.setFocusY(1 - heroProj.y / Math.max(1, deps.getViewportH()));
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
