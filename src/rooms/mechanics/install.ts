// Room mechanics in the real game (card #148). `installRoomMechanics` reads the data plan
// (src/content/roommechanics.ts) for a room and builds each planned element into it; `updateRoomMechanics`
// ticks them from `updateRoomProps`. The rules are the pure cores in src/core/mechanics/ on a fixed 1/60 s
// frame. Effects reuse what the game already has: a dangerous element pushes its live hazard box into
// `room.lavaZones` (game.ts burns the player and foes standing in those) and never touches HP itself.
// Query `?mech=0` turns every placement off so #93's measurements and the e2e harness run the old rooms.
//
// Live today: spike-pit-lure, spike-gate-dash-window, crossbow-sentry-line. The other five built elements
// need verbs the room cannot read (climb, hook, parry, carry, throw); they stay gallery-only, see ROOM-MECHANICS.md.
import {
  BoxGeometry, ConeGeometry, CylinderGeometry, Group, SphereGeometry, Mesh, MeshStandardNodeMaterial, MeshBasicNodeMaterial,
  type Object3D, type Scene,
} from 'three/webgpu';
import type { Bank } from '../../assets';
import { createBillboard, type SpriteRig } from '../../billboard';
import { DT } from '../../core/mechanics/common.ts';
import { CORRIDOR_HALF_Z, ZONE_HALF_X, gateOpen } from '../../core/mechanics/spike-gate-dash-window.ts';
import { PLATE, SPIKES_UP_FRAMES, stepPlate, type Plate } from '../../core/mechanics/spike-pit-lure.ts';
import { LANES, LANE_HALF, laneFires, laneTelling } from '../../core/mechanics/crossbow-sentry-line.ts';
import { planFor, type ElementId, type Placement } from '../../content/roommechanics.ts';

type Box2 = { minX: number; maxX: number; minZ: number; maxZ: number };
type Body = { x: number; z: number };
type Foe = Body & { alive: boolean; r: number };

/** What the installer needs from a built room (rooms.ts' BuiltRoom satisfies it; render may not import rooms.ts). */
export interface MechRoom {
  group: Group;
  solids: Box2[];
  lavaZones: Box2[];
  enemies: Foe[];
  props: SpriteRig[];
  mechanics: RoomMechanics;
}

interface Live {
  /** One fixed 1/60 s frame of the rule, given the knight and the live foes. */
  step(player: Body, foes: readonly Foe[], frame: number): void;
  /** Wall-clock easing for the meshes only; never feeds the rule. */
  sync(dt: number, frame: number): void;
  /** Hazard boxes that can hurt right now (world space). */
  hazards(frame: number): Box2[];
}

export interface RoomMechanic {
  id: ElementId;
  x: number;
  z: number;
  group: Group;
  frame: number;
  acc: number;
  /** The boxes this element currently has in room.lavaZones, so they can be taken out again. */
  pushed: Box2[];
  live: Live;
}

export interface RoomMechanics { list: RoomMechanic[]; lastT: number }

export const emptyMechanics = (): RoomMechanics => ({ list: [], lastT: 0 });

const MAX_CATCH_UP = 6;
/** A live plate resets this long after it fires, so the room can use it more than once. */
const PLATE_REARM_FRAMES = 180;
const BOLT_FRAMES = 6;
const LANE_LENGTH = 7;
const BOLT_REACH = 0.4;

export const mechanicsEnabled = (): boolean =>
  !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('mech') === '0');

const mat = (color: number, emissive = 0x000000, intensity = 0): MeshStandardNodeMaterial => {
  const m = new MeshStandardNodeMaterial();
  m.color.setHex(color);
  m.emissive.setHex(emissive);
  m.emissiveIntensity = intensity;
  m.roughness = 0.75;
  m.metalness = 0.1;
  return m;
};

const box = (g: Object3D, x: number, z: number, w: number, h: number, d: number, m: MeshStandardNodeMaterial, y = h / 2): Mesh => {
  const mesh = new Mesh(new BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
};

/** Placement frame: local metres to world, rotation snapped to quarter turns. */
function frameOf(p: Placement) {
  const k = ((Math.round((p.rot ?? 0) / (Math.PI / 2)) % 4) + 4) % 4;
  const c = [1, 0, -1, 0][k];
  const s = [0, 1, 0, -1][k];
  return {
    quarter: k,
    toWorld: (lx: number, lz: number): Body => ({ x: p.x + lx * c - lz * s, z: p.z + lx * s + lz * c }),
    toLocal: (b: Body): Body => ({ x: (b.x - p.x) * c + (b.z - p.z) * s, z: -(b.x - p.x) * s + (b.z - p.z) * c }),
    box(x0: number, x1: number, z0: number, z1: number): Box2 {
      const a = this.toWorld(x0, z0);
      const b = this.toWorld(x1, z1);
      return { minX: Math.min(a.x, b.x), maxX: Math.max(a.x, b.x), minZ: Math.min(a.z, b.z), maxZ: Math.max(a.z, b.z) };
    },
  };
}
type Frame = ReturnType<typeof frameOf>;

type Ctx = { group: Group; room: MechRoom; fr: Frame; bank?: Bank };

/** A billboard sprite from the bank, in world space so the game's per-frame yaw loop (room.props) faces it. */
function sprite(c: Ctx, tex: Bank['lamppost'], lx: number, lz: number, w: number, h: number, emissive: [number, number, number]): SpriteRig {
  const rig = createBillboard(tex, 1, 1, w, h, { emissive });
  const at = c.fr.toWorld(lx, lz);
  rig.mesh.position.set(at.x, 0, at.z);
  c.room.group.add(rig.mesh);
  c.room.props.push(rig);
  return rig;
}

/** spike-pit-lure: a plate that arms under anything, then raises spikes. Plate and bed stay geometry (no pixel_32 sprite is a floor trap). */
function livePit(c: Ctx): Live {
  const plateMat = mat(0x3a2f35);
  const disc = new Mesh(new CylinderGeometry(PLATE.r, PLATE.r, 0.04, 32), plateMat);
  disc.position.y = 0.02;
  disc.receiveShadow = true;
  c.group.add(disc);
  const cones: Mesh[] = [];
  const bone = mat(0xe6e0d0, 0xff5533, 0.4);
  for (let a = 0; a < 12; a++) {
    const rr = 0.8 * (a % 2 ? 0.5 : 1);
    const cone = new Mesh(new ConeGeometry(0.1, 0.7, 6), bone);
    cone.position.set(Math.cos(a) * rr, 0.35, Math.sin(a) * rr);
    c.group.add(cone);
    cones.push(cone);
  }
  const plate: Plate = { mode: 'idle', fuse: 0 };
  let up = 0;
  const zone = c.fr.box(-PLATE.r, PLATE.r, -PLATE.r, PLATE.r);
  const local = (b: Body) => Math.hypot(c.fr.toLocal(b).x - PLATE.x, c.fr.toLocal(b).z - PLATE.z) < PLATE.r;
  return {
    step(player, foes) {
      const occupied = local(player) || foes.some((f) => f.alive && local(f));
      if (stepPlate(plate, occupied, PLATE_REARM_FRAMES)) up = SPIKES_UP_FRAMES;
      else if (up > 0) up--;
    },
    sync() {
      const armed = plate.mode === 'armed';
      const rise = up > 0 ? 1 : armed ? 0.08 : 0.02;
      for (const cone of cones) cone.scale.y = rise;
      plateMat.emissive.setHex(0xff3322);
      plateMat.emissiveIntensity = armed ? 0.6 + (plate.fuse % 12 < 6 ? 0.4 : 0) : up > 0 ? 1.4 : 0;
    },
    hazards: () => (up > 0 ? [zone] : []),
  };
}

/** spike-gate-dash-window: shutters shut 2.6 s of every 3 s; the spike bed hurts unless you are dodging (game.ts skips lava while dodging). */
function liveGate(c: Ctx): Live {
  const iron = mat(0x59627a);
  const spike = mat(0xd9d4c4, 0xff6a3a, 0.35);
  const wall = mat(0x2a3246);
  for (const sz of [1, -1]) {
    const wz = sz * (CORRIDOR_HALF_Z + 0.5);
    box(c.group, 0, wz, ZONE_HALF_X * 2, 1.2, 1, wall);
    c.room.solids.push(c.fr.box(-ZONE_HALF_X, ZONE_HALF_X, wz - 0.5, wz + 0.5));
  }
  const slabs = [1, -1].map((sz) => {
    const g = new Group();
    box(g, 0, 0, ZONE_HALF_X * 2, 1.1, CORRIDOR_HALF_Z, iron);
    for (let k = 0; k < 4; k++) {
      const cone = new Mesh(new ConeGeometry(0.12, 0.35, 6), spike);
      cone.position.set(-0.75 + k * 0.5, 1.27, sz * 0.2);
      g.add(cone);
    }
    c.group.add(g);
    return { g, sz };
  });
  // The gallery's lamp stays geometry here: a crystal billboard in the courtyard (the room every run boots through)
  // moved unrelated pinned measurements (tests/pk-p56-remeasure belfry cell 50.77 -> 54.23) for a cause I did not find.
  const lampMat = new MeshBasicNodeMaterial({ color: 0xff5544 });
  const lamp = new Mesh(new SphereGeometry(0.18, 12, 8), lampMat);
  lamp.position.set(0, 1.7, 0);
  c.group.add(lamp);
  const zone = c.fr.box(-ZONE_HALF_X, ZONE_HALF_X, -CORRIDOR_HALF_Z, CORRIDOR_HALF_Z);
  const open = [0, 0];
  return {
    step() {},
    sync(dt, frame) {
      const target = gateOpen(frame) ? 1 : 0;
      slabs.forEach(({ g, sz }, k) => {
        open[k] += (target - open[k]) * Math.min(1, dt * 20);
        g.position.z = sz * (CORRIDOR_HALF_Z / 2 + open[k] * (CORRIDOR_HALF_Z + 0.2));
      });
      lampMat.color.setHex(gateOpen(frame) ? 0x55ff99 : 0xff5544);
    },
    hazards: (frame) => (gateOpen(frame) ? [] : [zone]),
  };
}

/** crossbow-sentry-line: three wall posts fire down fixed lanes on the core's metronome; a bolt stops at the body nearest the wall. */
function liveSentry(c: Ctx): Live {
  const laneZ = LANES.map((z) => z - LANES[1]);
  const lanes = laneZ.map((z) => {
    box(c.group, 0, z, 0.8, 0.8, 0.8, mat(0x6b5a4a, 0xff7a4a, 0.2));
    if (c.bank) sprite(c, c.bank.lamppost, 0, z, 0.8, 1.6, [0.6, 0.25, 0.1]);
    const m = new Mesh(new BoxGeometry(LANE_LENGTH, 0.03, LANE_HALF * 2), new MeshBasicNodeMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.1 }));
    m.position.set(LANE_LENGTH / 2, 0.05, z);
    c.group.add(m);
    return m;
  });
  const flash = laneZ.map((z) => {
    const m = new Mesh(new BoxGeometry(1, 0.12, 0.12), new MeshBasicNodeMaterial({ color: 0xfff2b0 }));
    m.position.set(0, 0.6, z);
    m.visible = false;
    c.group.add(m);
    return m;
  });
  const shots: { until: number; box: Box2; toX: number; at: number }[] = [];
  return {
    step(player, foes, frame) {
      for (let k = 0; k < LANES.length; k++) {
        if (!laneFires(k, frame)) continue;
        let toX = LANE_LENGTH;
        let hit = false;
        for (const b of [player, ...foes.filter((f) => f.alive)]) {
          const l = c.fr.toLocal(b);
          if (Math.abs(l.z - laneZ[k]) < LANE_HALF && l.x > 0 && l.x < LANE_LENGTH && l.x < toX) { toX = l.x; hit = true; }
        }
        const end = hit ? toX + BOLT_REACH : LANE_LENGTH;
        shots[k] = { at: frame, until: frame + BOLT_FRAMES, toX: end, box: c.fr.box(0, end, laneZ[k] - LANE_HALF, laneZ[k] + LANE_HALF) };
      }
    },
    sync(_dt, frame) {
      lanes.forEach((m, k) => {
        (m.material as MeshBasicNodeMaterial).opacity = laneTelling(k, frame) ? 0.45 + (frame % 6 < 3 ? 0.25 : 0) : 0.1;
        const s = shots[k];
        const f = flash[k];
        f.visible = !!s && frame - s.at < 8;
        if (f.visible) { f.scale.x = Math.max(0.1, s.toX); f.position.x = s.toX / 2; }
      });
    },
    hazards: (frame) => shots.filter((s) => s && frame < s.until).map((s) => s.box),
  };
}

const LIVE: Partial<Record<ElementId, (c: Ctx) => Live>> = {
  'spike-pit-lure': livePit,
  'spike-gate-dash-window': liveGate,
  'crossbow-sentry-line': liveSentry,
};

/** Element ids that run in a real room. The data plan may only name these. */
export const LIVE_ELEMENTS: readonly ElementId[] = Object.keys(LIVE) as ElementId[];

/**
 * Run `fn` with Math.random swapped for a private fixed-seed generator, then put the real one back. three.js draws UUIDs
 * and createBillboard draws a sway phase from Math.random, so building meshes would otherwise move the game's random
 * stream (the order every later room's dressing and foes depend on). Elements must not change rooms that have none.
 */
let privateSeed = 0x148;
function isolatedRandom<T>(fn: () => T): T {
  const real = Math.random;
  // One generator for the whole session, so UUIDs made here stay unique from one room to the next.
  Math.random = () => {
    privateSeed = (Math.imul(privateSeed, 1664525) + 1013904223) >>> 0;
    return privateSeed / 4294967296;
  };
  try {
    return fn();
  } finally {
    Math.random = real;
  }
}

/** Build the planned elements of `areaId` into the room. Does nothing under `?mech=0` or for an unplanned room. */
export function installRoomMechanics(_scene: Scene, room: MechRoom, areaId: string, bank?: Bank): void {
  room.mechanics = emptyMechanics();
  const plan = planFor(areaId);
  if (!plan || !mechanicsEnabled()) return;
  isolatedRandom(() => build(room, plan.placements, areaId, bank));
}

function build(room: MechRoom, placements: readonly Placement[], areaId: string, bank?: Bank): void {
  for (const p of placements) {
    const make = LIVE[p.element];
    if (!make) throw new Error(`room mechanics: ${p.element} in ${areaId} has no live adapter`);
    const fr = frameOf(p);
    const group = new Group();
    group.position.set(p.x, 0, p.z);
    group.rotation.y = -fr.quarter * (Math.PI / 2);
    room.group.add(group);
    room.mechanics.list.push({ id: p.element, x: p.x, z: p.z, group, frame: 0, acc: 0, pushed: [], live: make({ group, room, fr, bank }) });
  }
}

/** Tick every element on the fixed 1/60 s frame and refresh its hazard boxes in `room.lavaZones`. */
export function updateRoomMechanics(room: MechRoom, dt: number, player: Body): void {
  for (const m of room.mechanics.list) {
    for (const z of m.pushed) {
      const i = room.lavaZones.indexOf(z);
      if (i >= 0) room.lavaZones.splice(i, 1);
    }
    m.acc += Math.max(0, Math.min(dt, 0.1));
    let n = 0;
    while (m.acc >= DT && n < MAX_CATCH_UP) {
      m.live.step(player, room.enemies, m.frame);
      m.frame++;
      m.acc -= DT;
      n++;
    }
    if (n === MAX_CATCH_UP) m.acc = 0;
    m.live.sync(dt, m.frame);
    m.pushed = m.live.hazards(m.frame);
    room.lavaZones.push(...m.pushed);
  }
}
