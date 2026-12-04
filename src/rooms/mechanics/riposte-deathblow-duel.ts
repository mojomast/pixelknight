// View for riposte-deathblow-duel. The rule lives in src/core/mechanics/riposte-deathblow-duel.ts.
import * as THREE from 'three';
import { ELITE, PARRY_FRAMES, RIPOSTES_NEEDED, SWING_REACH, core, telling, type DuelState } from '../../core/mechanics/riposte-deathblow-duel.ts';
import { box, disc, makeInstance, mat, ring } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 10, mat(0x1d2433), -0.05);
  const eliteMat = mat(0x7a6a8a, 0xff4a4a, 0);
  const elite = box(ctx.group, ELITE.x, ELITE.z, 1.1, 1.8, 1.1, eliteMat);
  const reach = disc(ctx.group, ELITE.x, ELITE.z, SWING_REACH, new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.12 }), 0.03);
  const parryRing = ring(ctx.group, 0, 0, 0.9, 0x7ce8ff, 0.08);
  parryRing.visible = false;
  return makeInstance<DuelState>({
    core,
    sync(s) {
      const stagger = s.stagger > 0;
      eliteMat.emissiveIntensity = stagger ? 0 : telling(s.frame) ? 0.9 : 0.1;
      eliteMat.color.setHex(stagger ? 0x4a6a8a : 0x7a6a8a);
      elite.scale.y = stagger ? 0.7 : 1;
      reach.visible = telling(s.frame) && !stagger;
      parryRing.visible = s.parryLeft > 0;
      parryRing.position.set(s.actor.x, 0.08, s.actor.z);
      parryRing.scale.setScalar(0.6 + 0.4 * (s.parryLeft / PARRY_FRAMES));
    },
    hud(s) {
      if (s.done) return 'CLEARED - three ripostes landed';
      if (s.failed) return 'FAILED - the heavy swing landed (press R)';
      const t = s.stagger > 0 ? `elite STAGGERED ${(s.stagger / 60).toFixed(1)} s - strike it` : telling(s.frame) ? 'elite winding up' : 'elite guarding';
      return `${t}  | ripostes ${s.ripostes}/${RIPOSTES_NEEDED}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'riposte-deathblow-duel',
  name: 'Riposte Window Duel',
  ability: 'dodge-parry',
  secondsAdded: 8,
  blurb: 'A shielded elite refuses damage. Parry its heavy swing on the beat to stagger it, then strike inside the opening. Three clean cycles end the duel.',
  controls: 'WASD move, L parry on the swing, J strike (only counts while it is staggered)',
  build,
};
