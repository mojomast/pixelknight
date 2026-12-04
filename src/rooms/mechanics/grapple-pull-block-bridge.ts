// View for grapple-pull-block-bridge. The rule lives in src/core/mechanics/grapple-pull-block-bridge.ts.
import * as THREE from 'three';
import { BRIDGE_HZ, PIT, SLOT, core, type BridgeState } from '../../core/mechanics/grapple-pull-block-bridge.ts';
import { box, makeInstance, mat, ring } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 10, mat(0x1d2433), -0.05);
  const pit = box(ctx.group, (PIT.minX + PIT.maxX) / 2, 0, PIT.maxX - PIT.minX, 0.12, 10, new THREE.MeshBasicMaterial({ color: 0x05070c }), 0.01);
  pit.castShadow = false;
  const slot = ring(ctx.group, SLOT.x, SLOT.z, BRIDGE_HZ, 0x7ce8ff, 0.1);
  const block = box(ctx.group, 0, 0, 1.6, 0.5, 1.6, mat(0x8a93a6, 0x7ce8ff, 0.15));
  const line = box(ctx.group, 0, 0, 1, 0.03, 0.05, new THREE.MeshBasicMaterial({ color: 0x7ce8ff }), 0.9);
  line.castShadow = false;
  return makeInstance<BridgeState>({
    core,
    sync(s) {
      const b = s.block;
      block.visible = b.mode !== 'lost';
      block.position.set(b.x, b.mode === 'bridged' ? 0.15 : 0.25, b.z);
      slot.visible = b.mode !== 'bridged';
      const hooked = b.mode === 'pulling';
      line.visible = hooked;
      if (hooked) {
        const dx = s.actor.x - b.x;
        const dz = s.actor.z - b.z;
        line.position.set((s.actor.x + b.x) / 2, 0.9, (s.actor.z + b.z) / 2);
        line.scale.x = Math.hypot(dx, dz);
        line.rotation.y = -Math.atan2(dz, dx);
      }
    },
    hud(s) {
      if (s.done) return 'CLEARED - crossed the block bridge';
      if (s.failed) return 'FAILED - into the pit (press R)';
      return `block ${s.block.mode}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'grapple-pull-block-bridge',
  name: 'Grapple-Pull Block Bridge',
  ability: 'grapple',
  secondsAdded: 7,
  blurb: 'A metal block is wedged across the pit. Hook it from straight on and it slides into the slot as a bridge. Pull from the wrong angle and it drops into the pit.',
  controls: 'WASD move, K hook (aim along the facing, stand on the pit line)',
  build,
};
