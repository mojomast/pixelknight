import type { Object3D } from 'three/webgpu';
import { decayFlash, facingPose, lookYaw, type SpriteRig } from './billboard';
import { foeSpec } from './bestiary';
import type { Enemy, BossVariant, EnemyKind } from './enemy';
import type { FoeView, NodeSlot } from './ports/foeview.ts';
import { createDangerDisc, createLane } from './vfx';

/**
 * three.js side of a foe: the sprite rig, the telegraph lane and the danger disc, wired into the
 * engine-neutral `FoeView` port (src/ports/foeview.ts). The step in src/enemy.ts never sees any of
 * this; it only writes the port slots. Timings stay in the model.
 */

/** The SpriteRig behind a view, for the placement helper (the port stays free of three types). */
const RIGS = new WeakMap<FoeView, SpriteRig>();

const GALE_KINDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['caster', 'charger', 'swooper', 'burrower', 'splitter', 'harrier']);

/** Build the view for a foe around a sprite rig the caller has already made. */
export function createFoeView(rig: SpriteRig, kind: EnemyKind, isElite: boolean, variant: BossVariant): FoeView {
  const lane = kind === 'sentinel' ? createLane(0.55, 10.8)
    : kind === 'mite' ? createLane(0.55, 3.2)
      : createLane(kind === 'skeleton' ? 1.15 : 0.85, kind === 'skeleton' ? 2.4 : 5.4);
  const disc = createDangerDisc();

  if (variant === 'warden') {
    rig.tint.value.set(1.2, 0.95, 0.72);
    rig.emissive.value.set(0.45, 0.22, 0.05);
  } else if (isElite) {
    rig.tint.value.set(1.22, 0.82, 1.25);
  } else if (kind === 'boss') {
    rig.tint.value.set(1.12, 0.9, 0.72);
  } else if (kind === 'hexer') {
    rig.tint.value.set(0.82, 0.58, 1.25);
    rig.emissive.value.set(0.52, 0.16, 0.85);
  } else if (kind === 'gargoyle') {
    rig.tint.value.set(0.78, 0.82, 0.9);
    rig.emissive.value.set(0.12, 0.16, 0.24);
  } else if (kind === 'mite') {
    rig.tint.value.set(1.25, 0.58, 0.22);
    rig.emissive.value.set(1.0, 0.24, 0.04);
  } else if (kind === 'sentinel') {
    rig.tint.value.set(0.65, 1.1, 1.25);
    rig.emissive.value.set(0.18, 0.65, 0.85);
  } else if (GALE_KINDS.has(kind)) {
    const tint = foeSpec(kind).tint;
    const r = ((tint >> 16) & 255) / 255;
    const g = ((tint >> 8) & 255) / 255;
    const b = (tint & 255) / 255;
    rig.tint.value.set(r * 1.2, g * 1.15, b * 1.2);
    rig.emissive.value.set(r * 0.55, g * 0.4, b * 0.7);
  } else if (kind === 'wisp') {
    rig.emissive.value.set(0.85, 0.35, 0.08);
  } else if (kind === 'shade') {
    rig.tint.value.set(0.72, 0.62, 1.15);
    rig.emissive.value.set(0.35, 0.15, 0.7);
  } else if (kind === 'moth') {
    rig.tint.value.set(0.7, 1.05, 1.2);
    rig.emissive.value.set(0.15, 0.55, 0.85);
  } else if (kind === 'beetle') {
    rig.tint.value.set(0.86, 1.06, 0.84);
  } else if (kind === 'bulwark') {
    rig.tint.value.set(0.7, 0.86, 1.25);
    rig.emissive.value.set(0.15, 0.28, 0.55);
  } else if (kind === 'lancer') {
    rig.tint.value.set(1.2, 0.95, 0.55);
    rig.emissive.value.set(0.45, 0.28, 0.05);
  } else if (kind === 'chanter') {
    rig.tint.value.set(0.85, 0.55, 1.2);
    rig.emissive.value.set(0.45, 0.12, 0.7);
  } else if (kind === 'seneschal') {
    rig.tint.value.set(1.15, 0.72, 0.42);
    rig.emissive.value.set(0.55, 0.22, 0.05);
  }

  const view: FoeView = {
    mesh: rig.mesh,
    lane,
    disc,
    walking: rig.walking,
    alert: rig.alert,
    flash: rig.flash,
    scaleX: rig.scaleX,
    scaleY: rig.scaleY,
    tint: rig.tint,
    emissive: rig.emissive,
    model: null,
  };
  RIGS.set(view, rig);
  return view;
}

/** The one place a port node is read back as a three.js object (scene add/remove/dispose). */
export function viewMesh(node: NodeSlot): Object3D {
  return node as unknown as Object3D;
}

/** Per-frame presentation: drawn model, billboard pose, height, squash, flash. */
export function syncFoeView(enemy: Enemy, dt: number, elapsed: number, cam: { x: number; z: number }): void {
  const view = enemy.view;
  const rig = RIGS.get(view);
  if (!rig) throw new Error('syncFoeView: view was not built by createFoeView');
  const yaw = Math.atan2(enemy.facingX, enemy.facingZ);
  if (!enemy.alive && view.model) {
    view.model.dispose();
    view.model = null;
  }
  view.model?.update(dt, enemy.state);
  if (view.model) view.model.root.rotation.y = yaw;
  // placeRig (foe flavour): sprite position, camera-facing yaw, and the pose column
  rig.mesh.position.set(enemy.x, 0, enemy.z);
  rig.yaw.value = lookYaw(enemy.x, enemy.z, cam.x, cam.z);
  if (enemy.state === 'tele') {
    rig.col.value = 2;
    rig.flip.value = 0;
  } else {
    const pose = facingPose(yaw, cam.x, cam.z, enemy.x, enemy.z, true);
    rig.col.value = pose.col;
    rig.flip.value = pose.flip;
  }
  const diving = (enemy.kind === 'gargoyle' || enemy.kind === 'swooper' || enemy.kind === 'harrier')
    && enemy.state === 'charge' && enemy.teleKind === 'dive';
  const diveHeight = diving ? Math.sin(Math.min(1, enemy.stateT / Math.max(0.05, enemy.chargeDur)) * Math.PI) * 1.15 : 0;
  const flying = enemy.alive && !diving && enemy.state !== 'slam' && enemy.state !== 'hurt' && enemy.state !== 'recover'
    && (enemy.kind === 'swooper' || (enemy.kind === 'harrier' && enemy.hp > enemy.maxHp * 0.5));
  const flyY = flying ? 1.15 + Math.sin(elapsed * 4 + enemy.id) * 0.1 : 0;
  const underground = enemy.kind === 'burrower' && enemy.teleKind === 'burrow'
    && (enemy.state === 'charge' || (enemy.state === 'tele' && enemy.stateT > enemy.teleDur * 0.55));
  view.mesh.position.y = underground ? -1.3 : diveHeight + flyY + (enemy.airT > 0 ? Math.sin(Math.min(1, 1 - enemy.airT / 0.75) * Math.PI) * 1.25 : 0);
  if (!enemy.alive) {
    const fall = Math.min(1, enemy.stateT / 0.45);
    view.scaleY.value = Math.max(0.12, 1 - fall * 0.88);
    view.scaleX.value = 1 + fall * 0.48;
    view.flash.value = Math.max(view.flash.value, (1 - fall) * 0.85);
    view.mesh.visible = enemy.stateT < 0.72;
  } else if (underground) {
    view.mesh.visible = false;
  } else if (enemy.kind === 'charger' && enemy.state === 'charge') {
    view.scaleX.value = 1.22;
    view.scaleY.value = 0.78;
    view.mesh.visible = true;
  } else {
    view.scaleX.value = 1;
    view.scaleY.value = 1;
    view.mesh.visible = true;
  }
  decayFlash(rig, dt);
}

/** Drop the drawn model and pull the three meshes out of their parent (arena reset). */
export function detachFoeView(view: FoeView): void {
  view.model?.dispose();
  view.model = null;
  viewMesh(view.mesh).removeFromParent();
  viewMesh(view.lane.mesh).removeFromParent();
  viewMesh(view.disc.mesh).removeFromParent();
}

/** Drop only the drawn model (a foe died; its sprite keeps playing the death fall). */
export function disposeFoeModel(view: FoeView): void {
  view.model?.dispose();
  view.model = null;
}

/** Full teardown: model, scene removal, GPU disposal. `dispose` is rooms.ts `disposeObject`. */
export function disposeFoeView(
  view: FoeView,
  scene: { remove(o: Object3D): unknown },
  dispose: (o: Object3D) => void,
): void {
  disposeFoeModel(view);
  for (const node of [view.mesh, view.lane.mesh, view.disc.mesh]) scene.remove(viewMesh(node));
  for (const node of [view.mesh, view.lane.mesh, view.disc.mesh]) dispose(viewMesh(node));
}
