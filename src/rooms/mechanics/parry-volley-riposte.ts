// View for parry-volley-riposte. The rule lives in src/core/mechanics/parry-volley-riposte.ts.
import * as THREE from 'three';
import { PARRY_FRAMES, TURRET, charging, core, type ParryState } from '../../core/mechanics/parry-volley-riposte.ts';
import { box, makeInstance, mat, ring } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

const POOL = 4;

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 10, mat(0x1d2433), -0.05);
  const turretMat = mat(0x6b5a4a, 0xff7a4a, 0);
  box(ctx.group, TURRET.x, TURRET.z, 1.0, 1.2, 1.0, turretMat);
  const lane = box(ctx.group, 0, 0, 18, 0.02, 0.12, new THREE.MeshBasicMaterial({ color: 0x3a4560 }), 0.03);
  lane.castShadow = false;
  const boltMat = new THREE.MeshBasicMaterial({ color: 0xffd84d });
  const bolts = Array.from({ length: POOL }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), boltMat);
    m.visible = false;
    ctx.group.add(m);
    return m;
  });
  const parryRing = ring(ctx.group, 0, 0, 0.9, 0x7ce8ff, 0.08);
  parryRing.visible = false;
  return makeInstance<ParryState>({
    core,
    sync(s) {
      const stagger = s.stagger > 0;
      turretMat.emissiveIntensity = stagger ? 0 : charging(s.frame) ? 0.6 + (s.frame % 10 < 5 ? 0.6 : 0) : 0.1;
      turretMat.color.setHex(stagger ? 0x4a6a8a : 0x6b5a4a);
      bolts.forEach((m, k) => {
        const b = s.bolts[k];
        m.visible = !!b;
        if (b) m.position.set(b.x, 0.7, TURRET.z);
      });
      parryRing.visible = s.parryLeft > 0;
      parryRing.position.set(s.actor.x, 0.08, s.actor.z);
      parryRing.scale.setScalar(0.6 + 0.4 * (s.parryLeft / PARRY_FRAMES));
    },
    hud(s) {
      if (s.done) return 'CLEARED - parried the volley and landed the riposte';
      if (s.failed) return 'FAILED - a bolt got through (press R)';
      const t = s.stagger > 0 ? `turret STAGGERED ${(s.stagger / 60).toFixed(1)} s - strike it` : charging(s.frame) ? 'turret charging' : 'turret armed';
      return `${t}  | deflected ${s.deflected}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'parry-volley-riposte',
  name: 'Parry Volley into Riposte',
  ability: 'dodge-parry',
  secondsAdded: 6,
  blurb: 'Three bolts come down a fixed line. Parry each as it arrives (a 12-frame window). Deflecting the last staggers the turret: close in and strike before it recovers.',
  controls: 'WASD move, L parry, J strike (only counts while the turret is staggered)',
  build,
};
