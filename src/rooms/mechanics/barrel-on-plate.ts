// View for barrel-on-plate. The rule lives in src/core/mechanics/barrel-on-plate.ts.
import * as THREE from 'three';
import { DOOR, GRID, PLATE, core, isHazard, type BarrelState } from '../../core/mechanics/barrel-on-plate.ts';
import { box, disc, makeInstance, mat } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  box(ctx.group, 0, 0.5, 24, 0.1, 10, mat(0x1d2433), -0.05);
  const hazardMat = mat(0x6a1a10, 0xff4a1a, 0.55);
  const safeMat = mat(0x4a5370);
  for (let tx = GRID.minX; tx < GRID.maxX; tx++) {
    for (let tz = GRID.minZ; tz < GRID.maxZ; tz++) {
      const bad = isHazard(tx + 0.5, tz + 0.5);
      box(ctx.group, tx + 0.5, tz + 0.5, 0.94, bad ? 0.04 : 0.12, 0.94, bad ? hazardMat : safeMat, bad ? 0.0 : 0.04);
      if (bad) ctx.hazards.push({ id: `tile-${tx}-${tz}`, shape: 'box', x: tx + 0.5, z: tz + 0.5, hx: 0.47, hz: 0.47, active: () => true });
    }
  }
  const plateMat = mat(0x3a2f35, 0x7ce8ff, 0);
  disc(ctx.group, PLATE.x, PLATE.z, PLATE.r, plateMat);
  const door = box(ctx.group, DOOR.x, DOOR.z, DOOR.hx * 2, 2.2, DOOR.hz * 2, mat(0x8a6a3a, 0x201000, 0.2));
  ctx.solids.push({ x: DOOR.x, z: DOOR.z, hx: DOOR.hx, hz: DOOR.hz, active: () => door.position.y < 2 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.7, 14), mat(0x9a6b3a));
  barrel.castShadow = true;
  ctx.group.add(barrel);
  return makeInstance<BarrelState>({
    core,
    sync(s) {
      const b = s.barrel;
      barrel.visible = !b.lost;
      barrel.position.set(b.x, b.carried ? 1.5 : 0.4, b.z);
      plateMat.emissiveIntensity = s.plateHeld ? 1.2 : 0;
      door.position.y = s.doorOpen ? 3.2 : 1.1;
    },
    hud(s) {
      if (s.done) return 'CLEARED - through the open door';
      if (s.failed) return 'FAILED - hazard tile or burned barrel (press R)';
      const state = s.barrel.carried ? 'carrying (slow, no dash)' : s.plateHeld ? 'plate weighted' : 'barrel on the floor';
      return `${state}  | door ${s.doorOpen ? 'OPEN' : 'shut'}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'barrel-on-plate',
  name: 'Barrel on Pressure Plate',
  ability: 'none',
  secondsAdded: 8,
  blurb: 'Lift the barrel, follow the safe tiles across the hazard floor, set it down on the plate to hold the door, then walk through. Dropping it on a hazard tile loses it.',
  controls: 'WASD move, E lift or drop (the barrel goes down in front of you)',
  build,
};
