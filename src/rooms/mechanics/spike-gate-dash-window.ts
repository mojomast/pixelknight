// View for spike-gate-dash-window. The rule lives in src/core/mechanics/spike-gate-dash-window.ts.
import * as THREE from 'three';
import {
  CORRIDOR_HALF_Z, CYCLE_FRAMES, EDGE_X, OPEN_FRAMES, ZONE_HALF_X, core, framesUntilOpen, gateOpen,
  type GateState,
} from '../../core/mechanics/spike-gate-dash-window.ts';
import { box, ease, makeInstance, mat, spikes } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

function build(ctx: MechCtx) {
  const wall = mat(0x2a3246);
  const iron = mat(0x59627a);
  const spike = mat(0xd9d4c4, 0xff6a3a, 0.35);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xff5544 });
  const floor = mat(0x1d2433);
  box(ctx.group, 0, 0, 24, 0.1, CORRIDOR_HALF_Z * 2, floor, -0.05);
  for (const sz of [1, -1]) {
    box(ctx.group, 0, sz * (CORRIDOR_HALF_Z + 0.5), 24, 1.2, 1, wall);
    ctx.solids.push({ x: 0, z: sz * (CORRIDOR_HALF_Z + 0.5), hx: 12, hz: 0.5 });
  }
  // Two shutters that meet in the middle when shut and slide into the walls when open.
  const slabs = [1, -1].map((sz) => {
    const group = new THREE.Group();
    box(group, 0, 0, ZONE_HALF_X * 2, 1.1, CORRIDOR_HALF_Z, iron);
    const pts: [number, number][] = [];
    for (let k = 0; k < 4; k++) pts.push([-0.75 + k * 0.5, 0]);
    for (const cone of spikes(group, pts, spike, 0.12, 0.35)) { cone.position.y = 1.1 + 0.17; cone.position.z = sz * 0.2; }
    ctx.group.add(group);
    return { group, sz };
  });
  ctx.solids.push({ x: 0, z: 0, hx: ZONE_HALF_X, hz: CORRIDOR_HALF_Z, active: () => !gateOpen(inst.frame()) });
  ctx.hazards.push({ id: 'spike-gate', shape: 'box', x: 0, z: 0, hx: ZONE_HALF_X, hz: CORRIDOR_HALF_Z, active: () => !gateOpen(inst.frame()) });
  // The marked edge the player stands on, and a lamp that goes green when the window opens.
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, CORRIDOR_HALF_Z * 2), new THREE.MeshBasicMaterial({ color: 0x7ce8ff }));
  edge.position.set(EDGE_X - 0.35, 0.01, 0);
  ctx.group.add(edge);
  const lampMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), lamp);
  lampMesh.position.set(0, 1.7, 0);
  ctx.group.add(lampMesh);
  const open = [0, 0];
  const inst = makeInstance<GateState>({
    core,
    sync(s, dt) {
      const target = s.open ? 1 : 0;
      slabs.forEach(({ group, sz }, k) => {
        open[k] = ease(open[k], target, dt, 20);
        group.position.z = sz * (CORRIDOR_HALF_Z / 2 + open[k] * (CORRIDOR_HALF_Z + 0.2));
      });
      lamp.color.setHex(s.open ? 0x55ff99 : framesUntilOpen(s.frame) < 40 ? 0xffc14d : 0xff5544);
    },
    hud(s) {
      const phase = (s.frame % CYCLE_FRAMES) / CYCLE_FRAMES;
      return s.done ? 'CLEARED - the gate is behind you' : `${s.open ? 'OPEN - dash!' : `shut, opens in ${(framesUntilOpen(s.frame) / 60).toFixed(1)} s`}  | crushed ${s.crushes}  | window ${(OPEN_FRAMES / 60).toFixed(1)} s of ${(CYCLE_FRAMES / 60).toFixed(0)} s (${Math.round(phase * 100)}%)`;
    },
  });
  return inst;
}

export const descriptor: MechDescriptor = {
  id: 'spike-gate-dash-window',
  name: 'Spike Gate Dash Window',
  ability: 'dash',
  secondsAdded: 5,
  blurb: 'Spiked shutters open for 0.4 s every 3 s. Stand on the cyan line and dash through on the open frame.',
  controls: 'WASD move, Space dash',
  build,
};
