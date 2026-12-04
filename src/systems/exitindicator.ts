/**
 * Off-screen exit edge markers (card #133 CAM-EXIT).
 *
 * Pure projection maths: given the live camera, viewport and the current room's exits, return a
 * marker for each exit that is off screen (or behind the camera) and nothing for exits already in
 * the viewport. The camera, room geometry and door behaviour are untouched; the caller only draws
 * the returned screen-space points. No DOM or scene access lives here.
 */
import { Vector3, type Camera } from 'three';

export type ExitWorldPoint = { id: string; x: number; y: number; z: number };

export type ExitMarker = { exitId: string; x: number; y: number; angle: number };

export type ViewportSize = { w: number; h: number };

/** Room exits only carry a floor position, direction and target id; project them at floor height. */
export type RoomExitPoint = { x: number; z: number; dir: string; toId: string };

const DEFAULT_MARGIN = 24;

/**
 * One marker per exit that projects outside the viewport or sits behind the camera. The marker is
 * clamped to the inner rectangle inset by `margin`, and `angle` is the screen direction to the exit
 * in radians (0 = right, PI/2 = down) so a chevron can point at it.
 */
export function projectExitMarkers(
  camera: Camera,
  viewport: ViewportSize,
  exits: readonly ExitWorldPoint[],
  margin = DEFAULT_MARGIN,
): ExitMarker[] {
  camera.updateMatrixWorld();
  const w = Math.max(1, viewport.w);
  const h = Math.max(1, viewport.h);
  const pad = Math.max(0, Math.min(margin, Math.min(w, h) / 2 - 1));
  const halfW = w / 2 - pad;
  const halfH = h / 2 - pad;
  const point = new Vector3();
  const view = new Vector3();
  const markers: ExitMarker[] = [];

  for (const exit of exits) {
    view.set(exit.x, exit.y, exit.z).applyMatrix4(camera.matrixWorldInverse);
    point.set(exit.x, exit.y, exit.z).project(camera);
    const behind = view.z >= 0;
    const onScreen = !behind
      && Number.isFinite(point.x) && Number.isFinite(point.y)
      && point.x >= -1 && point.x <= 1 && point.y >= -1 && point.y <= 1;
    if (onScreen) continue;

    // Screen direction from the viewport centre. Behind-the-camera points use view space so the
    // marker lands on the side the player must turn toward, not the mirrored projection.
    let dx = behind ? view.x : point.x;
    let dy = behind ? -view.y : -point.y;
    if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) { dx = 0; dy = 1; }

    const tx = Math.abs(dx) > 1e-6 ? halfW / Math.abs(dx) : Infinity;
    const ty = Math.abs(dy) > 1e-6 ? halfH / Math.abs(dy) : Infinity;
    const t = Math.min(tx, ty);
    const x = Math.min(w - pad, Math.max(pad, w / 2 + dx * t));
    const y = Math.min(h - pad, Math.max(pad, h / 2 + dy * t));
    markers.push({
      exitId: exit.id,
      x,
      y,
      angle: Math.atan2(dy, dx),
    });
  }
  return markers;
}

/** Convenience for the frame loop: map built room exits onto the floor-height marker projection. */
export function exitMarkersForRoom(
  camera: Camera,
  viewport: ViewportSize,
  exits: readonly RoomExitPoint[],
  margin = DEFAULT_MARGIN,
): ExitMarker[] {
  return projectExitMarkers(camera, viewport, exits.map((exit) => ({
    id: `${exit.dir}:${exit.toId}`,
    x: exit.x,
    y: 0,
    z: exit.z,
  })), margin);
}
