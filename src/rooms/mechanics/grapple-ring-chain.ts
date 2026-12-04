// View for grapple-ring-chain. The rule lives in src/core/mechanics/grapple-ring-chain.ts.
import * as THREE from 'three';
import { EXIT_ANCHOR, HAZARD_HALF_X, RINGS, START, aimTarget, core, ringLive, type GrappleState } from '../../core/mechanics/grapple-ring-chain.ts';
import { box, makeInstance, mat } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  const lava = mat(0x6a1a10, 0xff4a1a, 0.7);
  box(ctx.group, 0, 0, HAZARD_HALF_X * 2, 0.1, 9, lava, -0.02);
  ctx.hazards.push({ id: 'hazard-band', shape: 'box', x: 0, z: 0, hx: HAZARD_HALF_X, hz: 4.5, active: () => true });
  const platform = mat(0x3a4560);
  box(ctx.group, START.x - 0.8, 0, 3.4, 0.3, 9, platform);
  box(ctx.group, EXIT_ANCHOR.x + 0.2, 0, 3.4, 0.3, 9, mat(0x7ce8ff, 0x7ce8ff, 0.25));
  const ringMeshes = RINGS.map((r) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 10, 28), new THREE.MeshBasicMaterial({ color: 0x555d70 }));
    m.rotation.x = Math.PI / 2;
    m.position.set(r.x, 1.4, r.z);
    ctx.group.add(m);
    return m;
  });
  const exit = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 10, 28), new THREE.MeshBasicMaterial({ color: 0x7ce8ff }));
  exit.rotation.x = Math.PI / 2;
  exit.position.set(EXIT_ANCHOR.x, 1.4, EXIT_ANCHOR.z);
  ctx.group.add(exit);
  const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xf4e6c8 }));
  rope.visible = false;
  ctx.group.add(rope);
  return makeInstance<GrappleState>({
    core,
    sync(s) {
      const a = s.actor;
      const aimed = s.mode === 'zipping' ? null : aimTarget(a.x, a.z, a.fx, a.fz, s.frame);
      ringMeshes.forEach((m, k) => {
        const live = ringLive(k, s.frame);
        const left = RINGS[k].activeUntil - s.frame;
        const flashing = live && left < 30 && s.frame % 8 < 4;
        (m.material as THREE.MeshBasicMaterial).color.setHex(!live ? 0x555d70 : aimed === k ? 0x6dff8f : flashing ? 0xff7a4a : 0xffd84d);
        m.scale.setScalar(live ? 1 : 0.7);
      });
      const t = s.target;
      const anchoring = s.mode !== 'ground' && t !== null;
      rope.visible = anchoring;
      if (anchoring) {
        const p = t === -1 ? EXIT_ANCHOR : RINGS[t];
        const pos = rope.geometry.attributes.position as THREE.BufferAttribute;
        pos.setXYZ(0, a.x, 0.9, a.z);
        pos.setXYZ(1, p.x, 1.4, p.z);
        pos.needsUpdate = true;
      }
    },
    hud(s) {
      if (s.done) return 'CLEARED - across the hazard';
      if (s.failed) return 'FAILED - fell into the hazard (press R)';
      const live = RINGS.map((_, k) => (ringLive(k, s.frame) ? `${((RINGS[k].activeUntil - s.frame) / 60).toFixed(1)}s` : '--')).join('  ');
      return `${s.mode}  | rings ${live}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'grapple-ring-chain',
  name: 'Grapple Ring Chain',
  ability: 'grapple',
  secondsAdded: 6,
  blurb: 'Three rings over a hazard go live one after another and each lasts 1.7 s. Aim until the ring turns green, fire, and fire again before the one you hang from expires.',
  controls: 'WASD aim (faces that way), K fire the grapple',
  build,
};
