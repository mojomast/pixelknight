// View for bash-launch-off-projectile. The rule lives in src/core/mechanics/bash-launch-off-projectile.ts.
import * as THREE from 'three';
import { LEDGE, PARRY_FRAMES, PIT, TURRET, core, type BashState } from '../../core/mechanics/bash-launch-off-projectile.ts';
import { box, makeInstance, mat, ring } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

const POOL = 3;

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 10, mat(0x1d2433), -0.05);
  const pitMat = new THREE.MeshBasicMaterial({ color: 0x05070c });
  const pit = box(ctx.group, (PIT.minX + PIT.maxX) / 2, 0, PIT.maxX - PIT.minX, 0.12, 10, pitMat, 0.01);
  pit.castShadow = false;
  box(ctx.group, (LEDGE.minX + 10) / 2, 0, 10 - LEDGE.minX, 0.4, LEDGE.hz * 2, mat(0x3b4a66, 0x7ce8ff, 0.1));
  box(ctx.group, TURRET.x, TURRET.z, 1.0, 1.2, 1.0, mat(0x6b5a4a, 0xff7a4a, 0.3));
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xc58cff });
  const orbs = Array.from({ length: POOL }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), orbMat);
    m.visible = false;
    ctx.group.add(m);
    return m;
  });
  const parryRing = ring(ctx.group, 0, 0, 0.9, 0x7ce8ff, 0.08);
  parryRing.visible = false;
  return makeInstance<BashState>({
    core,
    sync(s) {
      orbs.forEach((m, k) => {
        const o = s.orbs[k];
        m.visible = !!o;
        if (o) m.position.set(o.x, 0.7, TURRET.z);
      });
      parryRing.visible = s.parryLeft > 0;
      parryRing.position.set(s.actor.x, 0.08, s.actor.z);
      parryRing.scale.setScalar(0.6 + 0.4 * (s.parryLeft / PARRY_FRAMES));
    },
    hud(s) {
      if (s.done) return 'CLEARED - the parry launched you onto the ledge';
      if (s.failed) return 'FAILED - orb, pit or a short launch (press R)';
      return s.launchLeft > 0 ? 'launching' : `orbs in flight ${s.orbs.length}  | redirected ${s.redirected}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'bash-launch-off-projectile',
  name: 'Launch Off Incoming Projectile',
  ability: 'dodge-parry',
  secondsAdded: 4,
  blurb: 'A slow orb crosses the room toward you and a pit blocks the way. Parry it as it arrives while holding the direction of the far ledge: the parry launches you across.',
  controls: 'WASD move, hold D (right) and press L to parry toward the ledge',
  build,
};
