// View for spike-pit-lure. The rule lives in src/core/mechanics/spike-pit-lure.ts.
import * as THREE from 'three';
import { FUSE_FRAMES, PLATE, core, type PitState } from '../../core/mechanics/spike-pit-lure.ts';
import { box, disc, makeInstance, mat, ring, spikes } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 14, mat(0x1d2433), -0.05);
  const plateMat = mat(0x3a2f35, 0x000000, 0);
  disc(ctx.group, PLATE.x, PLATE.z, PLATE.r, plateMat);
  const marker = ring(ctx.group, PLATE.x, PLATE.z, PLATE.r, 0xff7a4a);
  const pts: [number, number][] = [];
  for (let a = 0; a < 12; a++) pts.push([Math.cos(a) * 0.8 * (a % 2 ? 0.5 : 1), Math.sin(a) * 0.8 * (a % 2 ? 0.5 : 1)]);
  pts.push([0, 0]);
  const cones = spikes(ctx.group, pts, mat(0xe6e0d0, 0xff5533, 0.4), 0.1, 0.7);
  const foeMat = mat(0xc2453a, 0x401010, 0.4);
  const foe = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 8), foeMat);
  foe.castShadow = true;
  ctx.group.add(foe);
  ctx.hazards.push({ id: 'spike-plate', shape: 'circle', x: PLATE.x, z: PLATE.z, r: PLATE.r, active: () => inst.status() === 'running' });
  let firedAt = -1;
  const inst = makeInstance<PitState>({
    core,
    onReset() { firedAt = -1; },
    sync(s) {
      const armed = s.plate.mode === 'armed';
      if (s.plate.mode === 'fired' && firedAt < 0) firedAt = s.frame;
      const rise = s.plate.mode === 'fired' ? 1 : armed ? 0.08 : 0;
      for (const c of cones) c.scale.y = Math.max(0.05, rise);
      const frac = armed ? 1 - s.plate.fuse / FUSE_FRAMES : 0;
      plateMat.emissive.setHex(0xff3322);
      plateMat.emissiveIntensity = armed ? 0.3 + frac * 1.2 + (s.plate.fuse % 12 < 6 ? 0.3 : 0) : s.plate.mode === 'fired' ? 1.4 : 0;
      (marker.material as THREE.MeshBasicMaterial).color.setHex(armed ? 0xffd84d : 0xff7a4a);
      foe.visible = true;
      foe.position.set(s.foe.x, s.foe.dead ? 0.15 : 0.55, s.foe.z);
      foe.scale.set(1, s.foe.dead ? 0.2 : 1, 1);
      foe.rotation.z = s.foe.dead ? Math.PI / 2 : 0;
    },
    hud(s) {
      if (s.done) return 'CLEARED - the foe was impaled and you walked away';
      if (s.failed) return 'FAILED - you were hit (press R)';
      const f = s.plate.mode === 'armed' ? `fuse ${(s.plate.fuse / 60).toFixed(1)} s` : s.plate.mode;
      return `plate ${f}  | foe hp ${Math.max(0, s.foe.hp)}${s.foe.killedBy === 'melee' ? '  (killed by sword: does not count, press R)' : ''}`;
    },
  });
  return inst;
}

export const descriptor: MechDescriptor = {
  id: 'spike-pit-lure',
  name: 'Spike Pit Lure',
  ability: 'combat-none',
  secondsAdded: 5,
  blurb: 'The plate arms when anything stands on it. Wait on it until the foe follows, then dash off before it fires.',
  controls: 'WASD move, Space dash, J sword (a sword kill does not count)',
  build,
};
