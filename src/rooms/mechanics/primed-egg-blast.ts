// View for primed-egg-blast. The rule lives in src/core/mechanics/primed-egg-blast.ts.
import * as THREE from 'three';
import {
  BLAST_RADIUS, EGG, FOE_COUNT, FUSE_FRAMES, KILLS_NEEDED, PATROL_HALF, PATROL_LANE_Z, core, foeX,
  type EggState,
} from '../../core/mechanics/primed-egg-blast.ts';
import { box, makeInstance, mat, ring } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0, 22, 0.1, 18, mat(0x1d2433), -0.05);
  const eggMat = mat(0xe8d9a8, 0xff8a2a, 0.3);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(EGG.r, 24, 18), eggMat);
  egg.scale.y = 1.25;
  egg.castShadow = true;
  ctx.group.add(egg);
  const blast = ring(ctx.group, EGG.x, EGG.z, BLAST_RADIUS, 0xff5533);
  blast.visible = false;
  const lane = new THREE.Mesh(new THREE.BoxGeometry(PATROL_HALF * 2 + 2, 0.02, 0.5), new THREE.MeshBasicMaterial({ color: 0x2f3b55 }));
  lane.position.set(0, 0.01, PATROL_LANE_Z);
  ctx.group.add(lane);
  const foeMat = mat(0xc2453a, 0x401010, 0.4);
  const foes = Array.from({ length: FOE_COUNT }, () => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 8), foeMat);
    m.castShadow = true;
    ctx.group.add(m);
    return m;
  });
  const jav = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), new THREE.MeshBasicMaterial({ color: 0x7ce8ff }));
  jav.rotation.order = 'YXZ';
  jav.rotation.x = Math.PI / 2;
  jav.visible = false;
  ctx.group.add(jav);
  ctx.hazards.push({ id: 'egg-blast', shape: 'circle', x: EGG.x, z: EGG.z, r: BLAST_RADIUS, active: () => blast.visible });
  const inst = makeInstance<EggState>({
    core,
    sync(s) {
      const primed = s.egg.mode === 'primed';
      egg.visible = s.egg.mode !== 'regrowing';
      const pulse = primed ? 1 - s.egg.timer / FUSE_FRAMES : 0;
      egg.position.set(EGG.x, 0.7, EGG.z);
      eggMat.emissiveIntensity = primed ? 0.6 + Math.abs(Math.sin(s.frame * (0.1 + pulse * 0.5))) * 1.6 : 0.3;
      blast.visible = primed;
      ((blast.material) as THREE.MeshBasicMaterial).opacity = 0.35 + pulse * 0.6;
      foes.forEach((m, k) => {
        const foe = s.foes[k];
        m.position.set(foeX(k, s.frame), foe.dead ? 0.15 : 0.55, PATROL_LANE_Z);
        m.scale.set(1, foe.dead ? 0.2 : 1, 1);
        m.rotation.z = foe.dead ? Math.PI / 2 : 0;
      });
      jav.visible = s.javelin !== null;
      if (s.javelin) {
        jav.position.set(s.javelin.x, 0.7, s.javelin.z);
        jav.rotation.y = Math.atan2(s.javelin.vx, s.javelin.vz);
      }
    },
    hud(s) {
      if (s.done) return `CLEARED - ${s.blastKills} foes down, you were clear of the blast`;
      if (s.failed) return 'FAILED - you were inside the blast (press R)';
      const mode = s.egg.mode === 'primed' ? `fuse ${(s.egg.timer / 60).toFixed(1)} s` : s.egg.mode === 'regrowing' ? `regrowing ${(s.egg.timer / 60).toFixed(1)} s` : 'ready';
      return `egg ${mode}  | blast kills ${s.blastKills}/${KILLS_NEEDED}`;
    },
  });
  return inst;
}

export const descriptor: MechDescriptor = {
  id: 'primed-egg-blast',
  name: 'Primed Explosive Egg',
  ability: 'projectile',
  secondsAdded: 5,
  blurb: 'Throw the javelin at the egg so the 1.5 s fuse ends while the patrol is inside the ring. Stay outside it.',
  controls: 'WASD move (sets facing), K throw along facing',
  build,
};
