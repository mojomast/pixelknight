/**
 * Off-screen threat markers: a marker on the screen edge for each awake foe the camera cannot
 * see, so a wisp casting from out of frame or a beetle charging in from below never lands a
 * hit the player had no way to read. A foe winding up (`tele`) or mid-charge is marked `hot`.
 *
 * Projection and clamping reuse the exit markers' maths (systems/exitindicator.ts). No DOM
 * here; hud.ts draws what this returns.
 */
import type { Camera } from 'three';
import { projectExitMarkers, type ViewportSize } from './exitindicator.ts';

export type ThreatFoe = { id: number; x: number; z: number; alive: boolean; awake: boolean; state: string };

export type ThreatMarker = { id: number; x: number; y: number; angle: number; hot: boolean };

/** Placeholder: foes farther than this from the knight get no marker (rooms are rarely wider). */
export const THREAT_RANGE = 22;
/** Inset from the screen edge. Wider than the exit markers' 24 px so the two kinds do not sit on top of each other. */
export const THREAT_MARGIN = 44;
/** Marker anchor height: roughly a foe's chest. */
const THREAT_Y = 0.8;

export function isHot(state: string): boolean {
  return state === 'tele' || state === 'charge';
}

export function threatMarkers(
  camera: Camera,
  viewport: ViewportSize,
  foes: readonly ThreatFoe[],
  px: number,
  pz: number,
  margin = THREAT_MARGIN,
): ThreatMarker[] {
  const live = foes.filter((f) => f.alive && f.awake && Math.hypot(f.x - px, f.z - pz) <= THREAT_RANGE);
  const byId = new Map(live.map((f) => [String(f.id), f]));
  return projectExitMarkers(camera, viewport, live.map((f) => ({ id: String(f.id), x: f.x, y: THREAT_Y, z: f.z })), margin)
    .map((m) => ({ id: Number(m.exitId), x: m.x, y: m.y, angle: m.angle, hot: isHot(byId.get(m.exitId)!.state) }));
}
