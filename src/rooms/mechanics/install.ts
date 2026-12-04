// Room mechanics in the real game (card #148). `installRoomMechanics` reads the data plan
// (src/content/roommechanics.ts) for a room and builds each planned element into it; `updateRoomMechanics`
// ticks them from `updateRoomProps`. The rules are the pure cores in src/core/mechanics/ on a fixed 1/60 s
// frame. Effects reuse what the game already has: a dangerous element pushes its live hazard box into
// `room.lavaZones` (game.ts burns the player and foes standing in those) and never touches HP itself.
// Query `?mech=0` turns every placement off so #93's measurements and the e2e harness run the old rooms.
//
// Live: all eight built elements. The first three read only where bodies stand; the other five read the knight's verbs
// through the adapter in verbs.ts (throw/javelin, climb, hook, parry/riposte, carry), see ROOM_MECHANICS.md "In the game".
// Damage never gets a layer of its own: a dangerous moment is a box in `room.lavaZones`, nothing here touches HP.
import {
  BoxGeometry, ConeGeometry, CylinderGeometry, Group, RingGeometry, SphereGeometry, TorusGeometry, Mesh, MeshStandardNodeMaterial,
  MeshBasicNodeMaterial, type Object3D, type Scene,
} from 'three/webgpu';
import type { Bank } from '../../assets';
import { createBillboard, type SpriteRig } from '../../billboard';
import { DT } from '../../core/mechanics/common.ts';
import { CORRIDOR_HALF_Z, ZONE_HALF_X, gateOpen } from '../../core/mechanics/spike-gate-dash-window.ts';
import { PLATE, SPIKES_UP_FRAMES, stepPlate, type Plate } from '../../core/mechanics/spike-pit-lure.ts';
import { LANES, LANE_HALF, laneFires, laneTelling } from '../../core/mechanics/crossbow-sentry-line.ts';
import * as Egg from '../../core/mechanics/primed-egg-blast.ts';
import * as Saw from '../../core/mechanics/saw-corridor-climb.ts';
import * as Ring from '../../core/mechanics/grapple-ring-chain.ts';
import * as Volley from '../../core/mechanics/parry-volley-riposte.ts';
import * as Barrel from '../../core/mechanics/barrel-on-plate.ts';
import { planFor, type ElementId, type Placement } from '../../content/roommechanics.ts';
import { frameFor, holdEdges, newLatch, noEdges, sampleVerbs, type Edges, type LiveSources, type PlayerView, type VerbFrame, type VerbLatch } from './verbs.ts';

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
  /** One fixed 1/60 s frame of the rule, given the knight (adapters that move him write x/z), the live foes and the verbs. */
  step(player: Body, foes: readonly Foe[], frame: number, verbs: VerbFrame, live?: LiveSources): void;
  /** Wall-clock easing for the meshes only; never feeds the rule. */
  sync(dt: number, frame: number): void;
  /** Hazard boxes that can hurt right now (world space). */
  hazards(frame: number): Box2[];
  /** A few plain numbers for the HUD and tests; never feeds the rule. */
  debug?(): Record<string, number | string | boolean>;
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
  /** Verb presses seen since this element's last fixed frame (see verbs.ts). */
  edges: Edges;
  live: Live;
}

export interface RoomMechanics { list: RoomMechanic[]; lastT: number; verbs: VerbLatch }

export const emptyMechanics = (): RoomMechanics => ({ list: [], lastT: 0, verbs: newLatch() });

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
    /** A world direction in local axes (rotation only). */
    dir: (dx: number, dz: number): Body => ({ x: dx * c + dz * s, z: -dx * s + dz * c }),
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

const around = (b: Body, h: number): Box2 => ({ minX: b.x - h, maxX: b.x + h, minZ: b.z - h, maxZ: b.z + h });
const place = (g: Object3D, x: number, y: number, z: number, m: Mesh): Mesh => { m.position.set(x, y, z); g.add(m); return m; };

const EGG_BLAST_FRAMES = 18;
/** The blast is a square box inside the core's 3 m circle (lava boxes are axis-aligned). */
const EGG_BOX = Egg.BLAST_RADIUS * 0.9;

/**
 * primed-egg-blast: a javelin that reaches the egg primes it; the 1.5 s fuse ends in a short blast box in room.lavaZones
 * (so the game's own lava rule burns whoever stands in it: 2 to a foe, 1 to the knight unless dodging), then it regrows.
 * The strike is the REAL projectile (live.projectiles, owner 'player', kind 'javelin'), which is removed on contact.
 * Without that source (a room ticked with no live sources) it falls back to the throw verb plus a straight-line test.
 */
function liveEgg(c: Ctx): Live {
  const at = c.fr.toWorld(0, 0);
  const shellMat = mat(0xe8d9a8, 0xff8a2a, 0.3);
  // The crystal prop stands in for the egg: no pixel_32 sprite is an egg.
  const rig = c.bank ? sprite(c, c.bank.crystalProp, 0, 0, 1.2, 1.3, [0.9, 0.5, 0.15]) : null;
  const shell = place(c.group, 0, 0.7, 0, new Mesh(new SphereGeometry(Egg.EGG.r, 16, 12), shellMat));
  shell.scale.y = 1.25;
  shell.visible = !rig;
  const ringMat = new MeshBasicNodeMaterial({ color: 0xff5533, transparent: true, opacity: 0.3 });
  const ring = place(c.group, 0, 0.05, 0, new Mesh(new RingGeometry(Egg.BLAST_RADIUS - 0.12, Egg.BLAST_RADIUS, 48), ringMat));
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  const blast = around(at, EGG_BOX);
  let mode: Egg.EggMode = 'idle';
  let timer = 0;
  let blastUntil = -1;
  const struck = (player: Body, v: VerbFrame, live?: LiveSources): boolean => {
    const src = live?.projectiles;
    if (src) {
      for (const p of src.list) {
        if (p.owner !== 'player' || p.kind !== 'javelin' || Math.hypot(p.x - at.x, p.z - at.z) >= Egg.EGG.r + p.r) continue;
        src.remove(p);
        return true;
      }
      return false;
    }
    if (!v.throwing) return false;
    const dx = at.x - player.x;
    const dz = at.z - player.z;
    const al = Math.hypot(v.ax, v.az) || 1;
    const along = (dx * v.ax + dz * v.az) / al;
    return along > 0 && along <= Egg.JAVELIN_RANGE && Math.abs(dx * v.az - dz * v.ax) / al < Egg.EGG.r + 0.25;
  };
  return {
    step(player, _foes, frame, v, live) {
      if (mode === 'idle') {
        if (struck(player, v, live)) { mode = 'primed'; timer = Egg.FUSE_FRAMES; }
      } else if (--timer <= 0) {
        if (mode === 'primed') { blastUntil = frame + EGG_BLAST_FRAMES; mode = 'regrowing'; timer = Egg.REGROW_FRAMES; } else mode = 'idle';
      }
    },
    sync(_dt, frame) {
      const primed = mode === 'primed';
      shell.visible = !rig && mode !== 'regrowing';
      if (rig) rig.scaleY.value = mode === 'regrowing' ? 0.25 : 1;
      shellMat.emissiveIntensity = primed ? 0.6 + Math.abs(Math.sin(frame * 0.3)) * 1.6 : 0.3;
      ring.visible = primed || frame < blastUntil;
      ringMat.opacity = primed ? 0.2 + (1 - timer / Egg.FUSE_FRAMES) * 0.6 : 0.8;
    },
    hazards: (frame) => (frame < blastUntil ? [blast] : []),
    debug: () => ({ mode, timer }),
  };
}

const SAW_LEDGES: readonly number[] = [3.6, 0, -3.6];
const SAW_HALF_X = 1.5;
const SAW_CLIFF_HALF = 1.2;

/**
 * saw-corridor-climb: a shaft of three ledges split by two rubble cliffs (solids). Walking cannot cross a cliff: with the
 * Rook Climb verb, the interact key on a ledge hops the knight (his position is written for CLIMB_FRAMES) to the next
 * ledge in the direction he faces. A saw owns each cliff stretch on the core's cycle; while it is dangerous its box is in
 * room.lavaZones, so a hop taken inside the danger phase burns once through the game's lava rule. No stamina cost (placeholder).
 */
function liveSaw(c: Ctx): Live {
  const stone = mat(0x4a4f63);
  const wall = mat(0x2a3246);
  for (const sx of [-1, 1]) {
    box(c.group, sx * 1.75, 0, 0.5, 1.2, 9.4, wall);
    c.room.solids.push(c.fr.box(sx * 1.75 - 0.25, sx * 1.75 + 0.25, -4.7, 4.7));
  }
  SAW_LEDGES.forEach((z, k) => box(c.group, 0, z, 2.8, 0.12, 1.0, k === SAW_LEDGES.length - 1 ? mat(0x7ce8ff, 0x7ce8ff, 0.4) : mat(0x5a6482), 0.06));
  const sawMat = mat(0xd9dde6, 0xff3322, 0.2);
  const segs = [0, 1].map((k) => {
    const mid = (SAW_LEDGES[k] + SAW_LEDGES[k + 1]) / 2;
    box(c.group, 0, mid, SAW_HALF_X * 2, 0.9, SAW_CLIFF_HALF * 2, stone);
    c.room.solids.push(c.fr.box(-SAW_HALF_X, SAW_HALF_X, mid - SAW_CLIFF_HALF, mid + SAW_CLIFF_HALF));
    if (c.bank) { sprite(c, c.bank.rock, -0.9, mid, 1.1, 0.9, [0.1, 0.1, 0.12]); sprite(c, c.bank.rock, 0.9, mid, 1.1, 0.9, [0.1, 0.1, 0.12]); }
    const disc = place(c.group, 2.6, 1.3, mid, new Mesh(new CylinderGeometry(1.0, 1.0, 0.12, 24), sawMat));
    disc.castShadow = true;
    return { mid, disc, saw: Saw.SEGMENT_SAW[k], box: c.fr.box(-SAW_HALF_X, SAW_HALF_X, mid - SAW_CLIFF_HALF, mid + SAW_CLIFF_HALF) };
  });
  let hop: { to: number; seg: number; from: Body; left: number } | null = null;
  return {
    step(player, _foes, _frame, v) {
      const lp = c.fr.toLocal(player);
      if (!hop && v.climbing && Math.abs(lp.x) < SAW_HALF_X + 0.1) {
        const here = SAW_LEDGES.findIndex((z) => Math.abs(lp.z - z) < 1.1);
        const to = here + (c.fr.dir(v.ax, v.az).z < 0 ? 1 : -1);
        if (here >= 0 && to >= 0 && to < SAW_LEDGES.length) hop = { to, seg: Math.min(here, to), from: lp, left: Saw.CLIMB_FRAMES };
      }
      if (!hop) return;
      hop.left--;
      const t = 1 - hop.left / Saw.CLIMB_FRAMES;
      const w = c.fr.toWorld(hop.from.x * (1 - t), hop.from.z + (SAW_LEDGES[hop.to] - hop.from.z) * t);
      player.x = w.x;
      player.z = w.z;
      if (hop.left <= 0) hop = null;
    },
    sync(dt, frame) {
      for (const s of segs) {
        const want = Saw.sawDanger(s.saw, frame) ? 0 : 2.6;
        s.disc.position.x += (want - s.disc.position.x) * Math.min(1, dt * 14);
        s.disc.rotation.y += dt * 18;
      }
    },
    hazards: (frame) => segs.filter((s) => Saw.sawDanger(s.saw, frame)).map((s) => s.box),
    debug: () => ({ hopping: !!hop }),
  };
}

const RING_BAND = { hx: 3.0, hz: 2.2 };
/** Rings recur: ring k is live RING_LIFE frames of every RING_CYCLE, ring 1 starting 90 frames after ring 0, so the two overlap. */
const RING_CYCLE = 240;
const RING_LIFE = 150;
const RING_OFFSET = [0, 90];
/** The Hook will not pick an anchor nearer than this, so a knight beside a bank anchor does not just grab it. */
const RING_MIN_HOOK = 2;
/** Indices 0-1 are timed rings over the hazard band, 2-3 are permanent anchors on the two banks. */
const ANCHORS = [{ x: -1.2, z: 0.6 }, { x: 1.2, z: -0.6 }, { x: -3.9, z: 0 }, { x: 3.9, z: 0 }];
const ringLive = (k: number, frame: number): boolean => k >= 2 || ((((frame - RING_OFFSET[k]) % RING_CYCLE) + RING_CYCLE) % RING_CYCLE) < RING_LIFE;

/**
 * grapple-ring-chain: a lava band between two banks with two timed rings over it. The Hook key (with the grapple verb)
 * fires at the live anchor best aligned with the knight's facing (the core's cone and range); he is zipped there (his
 * position is written), hangs from a ring until it expires, and can fire again. While he is zipping or hanging the band
 * is not a hazard; when a ring expires under him, or a dodge lets go, he is on the band, where room.lavaZones burns him.
 */
function liveRings(c: Ctx): Live {
  const band = c.fr.box(-RING_BAND.hx, RING_BAND.hx, -RING_BAND.hz, RING_BAND.hz);
  box(c.group, 0, 0, RING_BAND.hx * 2, 0.06, RING_BAND.hz * 2, mat(0x6a1a10, 0xff4a1a, 0.7), 0.03);
  const ringMeshes = [0, 1].map((k) => {
    const a = ANCHORS[k];
    const m = place(c.group, a.x, 1.5, a.z, new Mesh(new TorusGeometry(0.55, 0.09, 10, 28), new MeshBasicNodeMaterial({ color: 0x555d70 })));
    m.rotation.x = Math.PI / 2;
    return m;
  });
  // The anchors are lamppost billboards (a pole to hang a ring from); geometry posts when there is no bank.
  ANCHORS.forEach((a, k) => {
    if (c.bank) sprite(c, c.bank.lamppost, a.x, a.z, 0.9, 1.9, [0.5, 0.4, 0.1]);
    else box(c.group, a.x, a.z, 0.3, 1.8, 0.3, mat(0x6b5a4a));
    if (k >= 2) box(c.group, a.x, a.z, 1.4, 0.1, 1.4, mat(0x7ce8ff, 0x7ce8ff, 0.25), 0.05);
  });
  let mode: 'ground' | 'zipping' | 'hanging' = 'ground';
  let target = -1;
  let zipLeft = 0;
  let aimed = -1;
  const aim = (lp: Body, f: Body, frame: number): number => {
    const len = Math.hypot(f.x, f.z);
    if (len < 0.01) return -1;
    let best = -1;
    let bestDot = Ring.AIM_COS;
    ANCHORS.forEach((a, k) => {
      if (!ringLive(k, frame)) return;
      const d = Math.hypot(a.x - lp.x, a.z - lp.z);
      if (d < RING_MIN_HOOK || d > Ring.RANGE) return;
      const dot = ((a.x - lp.x) * f.x + (a.z - lp.z) * f.z) / (d * len);
      if (dot > bestDot) { bestDot = dot; best = k; }
    });
    return best;
  };
  const put = (x: number, z: number, player: Body) => { const w = c.fr.toWorld(x, z); player.x = w.x; player.z = w.z; };
  return {
    step(player, _foes, frame, v) {
      const lp = c.fr.toLocal(player);
      aimed = mode === 'zipping' ? -1 : aim(lp, c.fr.dir(v.ax, v.az), frame);
      if (mode !== 'zipping' && v.hookCast && aimed >= 0) {
        mode = 'zipping';
        target = aimed;
        zipLeft = Math.max(1, Math.ceil(Math.hypot(ANCHORS[target].x - lp.x, ANCHORS[target].z - lp.z) / (Ring.ZIP_SPEED / 60)));
      }
      if (mode === 'zipping') {
        const a = ANCHORS[target];
        zipLeft--;
        if (!ringLive(target, frame)) mode = 'ground';
        else if (zipLeft <= 0) { put(a.x, a.z, player); mode = target < 2 ? 'hanging' : 'ground'; } else put(lp.x + (a.x - lp.x) / (zipLeft + 1), lp.z + (a.z - lp.z) / (zipLeft + 1), player);
      } else if (mode === 'hanging') {
        if (!ringLive(target, frame) || v.dashing) mode = 'ground';
        else put(ANCHORS[target].x, ANCHORS[target].z, player);
      }
    },
    sync(_dt, frame) {
      ringMeshes.forEach((m, k) => {
        const live = ringLive(k, frame);
        const flashing = live && RING_LIFE - ((frame - RING_OFFSET[k] + RING_CYCLE) % RING_CYCLE) < 30 && frame % 8 < 4;
        (m.material as MeshBasicNodeMaterial).color.setHex(!live ? 0x555d70 : aimed === k ? 0x6dff8f : flashing ? 0xff7a4a : 0xffd84d);
        m.scale.setScalar(live ? 1 : 0.7);
      });
    },
    hazards: () => (mode === 'ground' ? [band] : []),
    debug: () => ({ mode, target }),
  };
}

const VOLLEY_TURRET_X = 3.6;
const VOLLEY_END_X = -3.8;
/** A riposted turret stays quiet this long, then starts its schedule again. */
const VOLLEY_DISARM_FRAMES = 480;
const VOLLEY_HIT_FRAMES = 4;

/**
 * parry-volley-riposte: a turret fires the core's three-bolt volley down a lane on the core's schedule. A bolt that
 * reaches the knight standing in the lane is deflected when he is guarding, or burns him through a short box in
 * room.lavaZones when he is not. Guarding is `verbs.parrying`: a swing in progress while facing the turret (the game
 * already deflects foe bolts with a swing cone) or a Q riposte cast's window (Player.riposteT), which needs no facing.
 * Deflecting the last bolt staggers the turret; a swing within reach during the stagger is the riposte and disarms it.
 */
function liveVolley(c: Ctx): Live {
  const turretMat = mat(0x6b5a4a, 0xff7a4a, 0);
  box(c.group, VOLLEY_TURRET_X, 0, 1.0, 1.2, 1.0, turretMat);
  const lane = new Mesh(new BoxGeometry(VOLLEY_TURRET_X - VOLLEY_END_X, 0.02, LANE_HALF * 2), new MeshBasicNodeMaterial({ color: 0x3a4560, transparent: true, opacity: 0.35 }));
  place(c.group, (VOLLEY_TURRET_X + VOLLEY_END_X) / 2, 0.04, 0, lane);
  const boltMat = new MeshBasicNodeMaterial({ color: 0xffd84d });
  const meshes = Array.from({ length: 4 }, () => { const m = place(c.group, 0, 0.7, 0, new Mesh(new SphereGeometry(0.2, 12, 8), boltMat)); m.visible = false; return m; });
  const bolts: { x: number; volley: number; index: number }[] = [];
  let stagger = 0;
  let disarm = 0;
  let cancelled = -1;
  let deflected = 0;
  let hits = 0;
  let hitBox: Box2 | null = null;
  let hitUntil = -1;
  return {
    step(player, _foes, frame, v) {
      const lp = c.fr.toLocal(player);
      if (stagger > 0) stagger--;
      if (disarm > 0) disarm--;
      if (stagger > 0 && v.attacking && Math.hypot(VOLLEY_TURRET_X - lp.x, lp.z) <= Volley.RIPOSTE_REACH) { disarm = VOLLEY_DISARM_FRAMES; stagger = 0; bolts.length = 0; }
      const sp = Volley.boltSpawnAt(frame);
      if (sp && stagger === 0 && disarm === 0 && sp.volley !== cancelled) bolts.push({ x: VOLLEY_TURRET_X, volley: sp.volley, index: sp.index });
      const guard = v.parrying && (v.riposting || c.fr.dir(v.ax, v.az).x > 0.3);
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.x -= Volley.BOLT_SPEED;
        if (Math.abs(lp.z) < LANE_HALF && b.x <= lp.x + Volley.BOLT_HIT_R && b.x > lp.x - 0.8) {
          bolts.splice(i, 1);
          if (guard) {
            deflected++;
            if (b.index === Volley.VOLLEY_BOLTS - 1) { stagger = Volley.STAGGER_FRAMES; cancelled = b.volley; }
          } else { hits++; hitBox = around(player, 0.7); hitUntil = frame + VOLLEY_HIT_FRAMES; }
        } else if (b.x < VOLLEY_END_X) bolts.splice(i, 1);
      }
    },
    sync(_dt, frame) {
      turretMat.emissiveIntensity = stagger > 0 || disarm > 0 ? 0 : Volley.charging(frame) ? 0.6 + (frame % 10 < 5 ? 0.6 : 0) : 0.1;
      turretMat.color.setHex(stagger > 0 ? 0x4a6a8a : disarm > 0 ? 0x35373f : 0x6b5a4a);
      meshes.forEach((m, k) => {
        const b = bolts[k];
        m.visible = !!b;
        if (b) { const w = c.fr.toWorld(b.x, 0); m.position.set(w.x, 0.7, w.z); }
      });
    },
    hazards: (frame) => (hitBox && frame < hitUntil ? [hitBox] : []),
    debug: () => ({ deflected, hits, stagger, disarm, bolts: bolts.length }),
  };
}

const BARREL_START = { x: -3.2, z: 0.5 };
const BARREL_PLATE = { x: 3.3, z: 0.5, r: 0.7 };
const BARREL_DOOR_X = 4.7;
/** A barrel dropped on a hazard tile is lost and comes back at its start this many frames later. */
const BARREL_RESPAWN_FRAMES = 300;
/** Safe tiles (x, z of the tile's low corner) in walking order; every other tile of the 4 x 3 field burns. */
const BARREL_SAFE: readonly (readonly [number, number])[] = [[-2, 0], [-1, 0], [-1, -1], [0, -1], [0, 0], [1, 0]];
const barrelTileBad = (x: number, z: number): boolean => {
  const tx = Math.floor(x);
  const tz = Math.floor(z);
  return tx >= -2 && tx < 2 && tz >= -1 && tz < 2 && !BARREL_SAFE.some(([a, b]) => a === tx && b === tz);
};

/**
 * barrel-on-plate: a walled vault whose floor is a field of hazard tiles (boxes in room.lavaZones, always live) with one
 * winding safe path. The interact key (confirm: Enter or pad A) lifts the barrel within 1 m and puts it down 0.9 m ahead; the
 * knight carries it while `verbs.carrying` is set (the latch, see verbs.ts). Set down on the plate it opens the door (a solid
 * that leaves room.solids while open); dropped on a hazard tile it is lost and respawns. Carrying does NOT slow the knight or
 * stop his dash: the game's player step is not the room's to change, so a dash over the tiles is a shortcut (placeholder).
 */
function liveBarrel(c: Ctx): Live {
  const wall = mat(0x2a3246);
  for (const [x0, x1, z0, z1] of [[-2, 6.8, 2.4, 2.8], [-2, 6.8, -1.8, -1.4], [6.4, 6.8, -1.4, 2.4]] as const) {
    box(c.group, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, 1.2, z1 - z0, wall);
    c.room.solids.push(c.fr.box(x0, x1, z0, z1));
  }
  const tiles: Box2[] = [];
  const hazardMat = mat(0x6a1a10, 0xff4a1a, 0.55);
  const safeMat = mat(0x4a5370);
  for (let tx = -2; tx < 2; tx++) {
    for (let tz = -1; tz < 2; tz++) {
      const bad = barrelTileBad(tx + 0.5, tz + 0.5);
      box(c.group, tx + 0.5, tz + 0.5, 0.94, bad ? 0.04 : 0.12, 0.94, bad ? hazardMat : safeMat, bad ? 0 : 0.04);
      if (bad) tiles.push(c.fr.box(tx + 0.06, tx + 0.94, tz + 0.06, tz + 0.94));
    }
  }
  const plateMat = mat(0x3a2f35, 0x7ce8ff, 0);
  place(c.group, BARREL_PLATE.x, 0.03, BARREL_PLATE.z, new Mesh(new CylinderGeometry(BARREL_PLATE.r, BARREL_PLATE.r, 0.06, 28), plateMat));
  const doorBox = c.fr.box(BARREL_DOOR_X - 0.2, BARREL_DOOR_X + 0.2, -1.4, 2.4);
  const door = box(c.group, BARREL_DOOR_X, 0.5, 0.4, 2.2, 3.8, mat(0x8a6a3a, 0x201000, 0.2));
  const chestShut = c.bank ? sprite(c, c.bank.chestClosed, 5.6, 0.5, 0.9, 0.8, [0.2, 0.15, 0.05]) : null;
  const chestOpen = c.bank ? sprite(c, c.bank.chestOpen, 5.6, 0.5, 0.9, 0.8, [0.3, 0.25, 0.08]) : null;
  if (chestOpen) chestOpen.mesh.visible = false;
  const rig = c.bank ? sprite(c, c.bank.barrel, BARREL_START.x, BARREL_START.z, 0.9, 1.0, [0.15, 0.08, 0.02]) : null;
  const drum = place(c.group, 0, 0.4, 0, new Mesh(new CylinderGeometry(0.38, 0.38, 0.7, 14), mat(0x9a6b3a)));
  drum.visible = !rig;
  const latch = c.room.mechanics.verbs;
  let bx = BARREL_START.x;
  let bz = BARREL_START.z;
  let lostT = 0;
  let open = false;
  solidsAdd(c.room, doorBox);
  return {
    step(player, _foes, _frame, v) {
      const lp = c.fr.toLocal(player);
      if (lostT > 0) {
        if (--lostT === 0) { bx = BARREL_START.x; bz = BARREL_START.z; }
      } else if (v.interact) {
        if (latch.carrying) {
          latch.carrying = false;
          const f = c.fr.dir(v.ax, v.az);
          const len = Math.hypot(f.x, f.z);
          bx = lp.x + (len > 0.01 ? f.x / len : 1) * Barrel.DROP_DIST;
          bz = lp.z + (len > 0.01 ? f.z / len : 0) * Barrel.DROP_DIST;
          if (barrelTileBad(bx, bz)) lostT = BARREL_RESPAWN_FRAMES;
        } else if (Math.hypot(bx - lp.x, bz - lp.z) <= Barrel.PICKUP_R) latch.carrying = true;
      }
      if (latch.carrying) { bx = lp.x; bz = lp.z; }
      const held = !latch.carrying && lostT === 0 && Math.hypot(bx - BARREL_PLATE.x, bz - BARREL_PLATE.z) < BARREL_PLATE.r;
      if (held !== open) {
        open = held;
        if (open) solidsDrop(c.room, doorBox); else solidsAdd(c.room, doorBox);
      }
    },
    sync(dt) {
      const w = c.fr.toWorld(bx, bz);
      const lifted = latch.carrying ? 0.9 : 0;
      if (rig) { rig.mesh.position.set(w.x, lifted, w.z); rig.mesh.visible = lostT === 0; }
      drum.position.set(bx, 0.4 + lifted, bz);
      drum.visible = !rig && lostT === 0;
      plateMat.emissiveIntensity = open ? 1.2 : 0;
      door.position.y += ((open ? 3.2 : 1.1) - door.position.y) * Math.min(1, dt * 8);
      if (chestShut && chestOpen) { chestShut.mesh.visible = !open; chestOpen.mesh.visible = open; }
    },
    hazards: () => tiles,
    debug: () => ({ open, carrying: latch.carrying, lost: lostT > 0, bx, bz }),
  };
}

function solidsAdd(room: MechRoom, b: Box2): void { if (!room.solids.includes(b)) room.solids.push(b); }
function solidsDrop(room: MechRoom, b: Box2): void { const i = room.solids.indexOf(b); if (i >= 0) room.solids.splice(i, 1); }

const LIVE: Partial<Record<ElementId, (c: Ctx) => Live>> = {
  'spike-pit-lure': livePit,
  'spike-gate-dash-window': liveGate,
  'crossbow-sentry-line': liveSentry,
  'primed-egg-blast': liveEgg,
  'saw-corridor-climb': liveSaw,
  'grapple-ring-chain': liveRings,
  'parry-volley-riposte': liveVolley,
  'barrel-on-plate': liveBarrel,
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
    room.mechanics.list.push({ id: p.element, x: p.x, z: p.z, group, frame: 0, acc: 0, pushed: [], edges: noEdges(), live: make({ group, room, fr, bank }) });
  }
}

/** Tick every element on the fixed 1/60 s frame and refresh its hazard boxes in `room.lavaZones`. */
export function updateRoomMechanics(room: MechRoom, dt: number, player: PlayerView, live?: LiveSources): void {
  const tick = sampleVerbs(room.mechanics.verbs, player, live);
  for (const m of room.mechanics.list) {
    holdEdges(m.edges, tick);
    for (const z of m.pushed) {
      const i = room.lavaZones.indexOf(z);
      if (i >= 0) room.lavaZones.splice(i, 1);
    }
    m.acc += Math.max(0, Math.min(dt, 0.1));
    let n = 0;
    while (m.acc >= DT && n < MAX_CATCH_UP) {
      m.live.step(player, room.enemies, m.frame, frameFor(tick, m.edges, m.frame, n === 0), live);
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
