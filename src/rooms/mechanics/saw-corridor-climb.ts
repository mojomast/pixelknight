// View for saw-corridor-climb. The rule lives in src/core/mechanics/saw-corridor-climb.ts.
import * as THREE from 'three';
import { CLIMB_FRAMES, LEDGES, SEGMENT_SAW, core, sawDanger, type ClimbState } from '../../core/mechanics/saw-corridor-climb.ts';
import { box, ease, makeInstance, mat, spikes } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 12, 0.1, 18, mat(0x1d2433), -0.05);
  // Shaft walls with thorn strips (scenery in the PoC: no rule is attached to them).
  box(ctx.group, -2.4, 0, 0.5, 1.2, 15, mat(0x2a3246));
  box(ctx.group, 2.4, 0, 0.5, 1.2, 15, mat(0x2a3246));
  const thornPts: [number, number][] = [];
  for (let z = -5; z <= 5; z += 0.7) { thornPts.push([-2.0, z], [2.0, z]); }
  spikes(ctx.group, thornPts, mat(0x6b8f4a, 0x1a3010, 0.3), 0.1, 0.5);
  const ledgeMat = mat(0x5a6482);
  LEDGES.forEach((z, k) => box(ctx.group, 0, z, 2.6, 0.3, 0.9, k === LEDGES.length - 1 ? mat(0x7ce8ff, 0x7ce8ff, 0.5) : ledgeMat, 0.15));
  let frameNow = 0;
  // One disc per guarded stretch, parked at the wall when quiet and swung into the shaft when dangerous.
  const sawMat = mat(0xd9dde6, 0xff3322, 0.2);
  const saws = SEGMENT_SAW.map((saw, k) => {
    const mid = (LEDGES[k] + LEDGES[k + 1]) / 2;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 24), sawMat);
    m.castShadow = true;
    m.position.set(saw === 0 ? -3.2 : 3.2, 0.5, mid);
    ctx.group.add(m);
    return { m, saw, mid, home: saw === 0 ? -3.2 : 3.2 };
  });
  for (const w of saws) {
    ctx.hazards.push({ id: `saw-${w.saw}-seg`, shape: 'circle', x: 0, z: w.mid, r: 1.0, active: () => sawDanger(w.saw, frameNow) });
  }
  return makeInstance<ClimbState>({
    core,
    onReset() { frameNow = 0; },
    sync(s, dt) {
      frameNow = s.frame;
      for (const w of saws) {
        w.m.position.x = ease(w.m.position.x, sawDanger(w.saw, s.frame) ? 0 : w.home, dt, 18);
        w.m.rotation.y += dt * 18;
      }
    },
    hud(s) {
      if (s.done) return 'CLEARED - top ledge reached';
      if (s.failed) return 'FAILED - a saw caught you mid-climb (press R)';
      if (s.climbLeft > 0) return `climbing ${(s.climbLeft / 60).toFixed(1)} s left`;
      const k = s.ledge;
      const quiet = sawDanger(SEGMENT_SAW[k], s.frame) ? 'saw cutting - wait' : `saw quiet (hop takes ${(CLIMB_FRAMES / 60).toFixed(1)} s)`;
      return `ledge ${k + 1}/${LEDGES.length}  | ${quiet}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'saw-corridor-climb',
  name: 'Saw Corridor Climb',
  ability: 'climb',
  secondsAdded: 12,
  blurb: 'Climb ledge to ledge up a shaft. Each hop takes half a second and a saw guards it: start only when the saw will stay quiet for the whole hop.',
  controls: 'C or Space climb to the next ledge (hold is fine; only starts from a ledge)',
  build,
};
