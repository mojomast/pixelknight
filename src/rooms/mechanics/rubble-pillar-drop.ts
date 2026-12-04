// View for rubble-pillar-drop. The rule lives in src/core/mechanics/rubble-pillar-drop.ts.
import * as THREE from 'three';
import { FALL_FRAMES, FOE_COUNT, KILLS_NEEDED, LANE_Z, PILLARS, RUBBLE_R, core, foeX, type RubbleState } from '../../core/mechanics/rubble-pillar-drop.ts';
import { box, disc, makeInstance, mat } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 10, mat(0x1d2433), -0.05);
  const pillarMat = mat(0x8a8272, 0xff7a4a, 0);
  const pillars = PILLARS.map((p) => box(ctx.group, p.x, p.z, 0.9, 3, 0.9, pillarMat.clone()));
  const shadows = PILLARS.map((p) => {
    const d = disc(ctx.group, p.x, p.z, RUBBLE_R, new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.25 }), 0.03);
    d.visible = false;
    return d;
  });
  const foes = Array.from({ length: FOE_COUNT }, () => box(ctx.group, 0, LANE_Z, 0.6, 1.0, 0.6, mat(0xb55a5a)));
  const javelin = box(ctx.group, 0, 0, 0.5, 0.08, 0.08, new THREE.MeshBasicMaterial({ color: 0xffd84d }), 0.7);
  javelin.visible = false;
  return makeInstance<RubbleState>({
    core,
    sync(s) {
      s.pillars.forEach((p, k) => {
        pillars[k].visible = p.mode !== 'fallen';
        pillars[k].rotation.z = p.mode === 'falling' ? 0.15 * Math.sin(s.frame) : 0;
        (pillars[k].material as THREE.MeshStandardMaterial).emissiveIntensity = p.mode === 'falling' ? 0.8 : 0;
        shadows[k].visible = p.mode === 'falling';
        shadows[k].scale.setScalar(0.5 + 0.5 * (1 - p.timer / FALL_FRAMES));
      });
      foes.forEach((f, n) => {
        f.visible = !s.foes[n].dead;
        f.position.x = foeX(n, s.frame);
      });
      javelin.visible = !!s.javelin;
      if (s.javelin) {
        javelin.position.set(s.javelin.x, 0.7, s.javelin.z);
        javelin.rotation.y = -Math.atan2(s.javelin.vz, s.javelin.vx);
      }
    },
    hud(s) {
      if (s.done) return 'CLEARED - the rubble took the foes';
      if (s.failed) return 'FAILED - you were under the rubble (press R)';
      return `crushed ${s.crushed}/${KILLS_NEEDED}  | pillars left ${s.pillars.filter((p) => p.mode === 'standing').length}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'rubble-pillar-drop',
  name: 'Rubble Pillar Drop',
  ability: 'projectile',
  secondsAdded: 4,
  blurb: 'Four cracked pillars stand on the lane the foes patrol. A javelin at a base brings one down after a short shadow tell. Time it for when the foes are under it, from outside the shadow.',
  controls: 'WASD move, K throw along facing (face a pillar from outside its shadow)',
  build,
};
