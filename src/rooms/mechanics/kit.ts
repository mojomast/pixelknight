// Shared plumbing for element views: the fixed-step accumulator, pose write-back and a few mesh helpers.
// Keeps each element's view module down to "build meshes, sync meshes from core state".
import * as THREE from 'three';
import { DT, statusOf, type CoreState, type MechanicCore } from '../../core/mechanics/common.ts';
import type { ActorProxy, MechInstance } from './types.ts';

const MAX_CATCH_UP = 6;

export interface ViewSpec<S extends CoreState> {
  core: MechanicCore<S>;
  /** Move the meshes to match the state. `dt` is wall time, for easing only; it never feeds the rule. */
  sync(s: S, dt: number): void;
  hud(s: S): string;
  /** Called after a reset so the view can drop transient effects. */
  onReset?(): void;
}

/** Wrap a pure core as a gallery instance. The core is only ever stepped by whole 1/60 s frames. */
export function makeInstance<S extends CoreState>(spec: ViewSpec<S>): MechInstance {
  let s = spec.core.create();
  let acc = 0;
  return {
    update(dt, actor: ActorProxy) {
      acc += Math.min(dt, 0.1);
      let n = 0;
      while (acc >= DT && n < MAX_CATCH_UP) {
        if (statusOf(s) === 'running') spec.core.step(s, actor.input);
        acc -= DT;
        n++;
      }
      if (n === MAX_CATCH_UP) acc = 0;
      const a = s.actor;
      actor.x = a.x;
      actor.z = a.z;
      actor.fx = a.fx;
      actor.fz = a.fz;
      actor.dashing = a.dashLeft > 0;
      actor.hits = a.hits;
      spec.sync(s, dt);
    },
    autopilot: () => spec.core.autopilot(s),
    status: () => statusOf(s),
    hud: () => spec.hud(s),
    events: () => s.events,
    frame: () => s.frame,
    reset() {
      s = spec.core.create();
      acc = 0;
      spec.onReset?.();
    },
  };
}

export const mat = (color: number, emissive = 0x000000, intensity = 0): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: intensity, roughness: 0.75, metalness: 0.1 });

export function box(group: THREE.Group, x: number, z: number, w: number, h: number, d: number, m: THREE.Material, y = h / 2): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function disc(group: THREE.Group, x: number, z: number, r: number, m: THREE.Material, y = 0.02): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 40), m);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function ring(group: THREE.Group, x: number, z: number, r: number, color: number, y = 0.05): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(r - 0.06, r, 64),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

/** A row of small cones, the spikes. Returns the cones so a view can raise and lower them. */
export function spikes(group: THREE.Group, points: readonly [number, number][], m: THREE.Material, size = 0.16, h = 0.5): THREE.Mesh[] {
  return points.map(([x, z]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(size, h, 6), m);
    cone.position.set(x, h / 2, z);
    cone.castShadow = true;
    group.add(cone);
    return cone;
  });
}

export const ease = (cur: number, target: number, dt: number, rate = 14): number => cur + (target - cur) * Math.min(1, dt * rate);
