// Geometry for a hand-laid room (src/core/roomlayout.ts, data in src/content/saltroad.ts): floor,
// outside ground in the void, walls at three heights, door gates and pads, pillars, crates, water,
// lava, torches, light shafts, interactables and the loose dressing on ',' tiles.
//
// Render layer: three.js only, no foes. src/rooms.ts (buildRoom) calls this for any area with a
// layout, then spawns the foes and the landmark itself, the way it does for the box rooms.
import { BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshStandardNodeMaterial, PlaneGeometry, PointLight, type Scene } from 'three/webgpu';
import type { Bank } from '../assets';
import { createBillboard, type SpriteRig } from '../billboard';
import type { AABB } from '../collision';
import { createGodRayShaft, createLavaMaterial, createWaterMaterial, tiledStandard } from '../materials';
import type { QualityTier, RoomKind } from '../core/types.ts';
import type { LayoutDir, ParsedLayout, Pt } from '../core/roomlayout.ts';
import { buildPropLayer, type PropLayer } from '../propkit';
import type { SeededRng } from '../rng';
import { kitFor, scatter, type Placement } from '../scatter';
import { createFlipbook, createPortalPad, type Flipbook } from '../vfx';

export type AuthoredPortal = { dir: LayoutDir; gate: string };

export type AuthoredDoor = {
  dir: LayoutDir;
  x: number;
  z: number;
  pad: Mesh;
  gateMesh: Mesh;
  gateBaseX: number;
  gateDir: number;
  gateAxis: 'x' | 'z';
  solid: AABB;
};

export type AuthoredTorch = { x: number; z: number; light: PointLight; baseIntensity: number; phase: number; flame: Flipbook };

export type AuthoredParts = {
  solids: AABB[];
  lavaZones: AABB[];
  doors: AuthoredDoor[];
  torches: AuthoredTorch[];
  godRays: Mesh[];
  props: SpriteRig[];
  propLayer: PropLayer;
  crate: Mesh | null;
  plate: Mesh | null;
  chestClosed: SpriteRig | null;
  chestOpen: SpriteRig | null;
  campfire: SpriteRig | null;
  altar: SpriteRig | null;
  interactPos: { x: number; z: number; kind: 'altar' | 'campfire' | 'well' } | null;
  floorTint: number;
};

export type AuthoredOpts = {
  scene: Scene;
  group: Group;
  bank: Bank;
  layout: ParsedLayout;
  portals: readonly AuthoredPortal[];
  kind: RoomKind;
  quality: QualityTier;
  rng: SeededRng;
  dressingSeed: number;
  palette: { floor: number; outer: number; ember: number; shaftHex: number };
};

const WALL_HEIGHT = { wall: 2.75, screen: 1.6, low: 0.85 } as const;

export function buildAuthoredGeometry(o: AuthoredOpts): AuthoredParts {
  const { scene, group, bank, layout, kind, quality, rng, palette } = o;
  const solids: AABB[] = layout.solids.map((b) => ({ ...b }));
  const lavaZones: AABB[] = [];
  const torches: AuthoredTorch[] = [];
  const godRays: Mesh[] = [];
  const props: SpriteRig[] = [];
  const doors: AuthoredDoor[] = [];
  const w = layout.halfW * 2;
  const d = layout.halfD * 2;

  // Ground outside the building, then the building's floor over the whole grid; void tiles get the
  // outside ground laid back over them, so an L-shaped or octagonal room reads as its true shape.
  const outerTex = kind === 'courtyard' || kind === 'sanctuary' ? bank.grass : bank.moss;
  const surround = new Mesh(new PlaneGeometry(90, 90), tiledStandard(outerTex, 18, 18, palette.outer, 0.94));
  surround.rotation.x = -Math.PI / 2;
  surround.position.y = -0.02;
  surround.receiveShadow = true;
  group.add(surround);
  const floorTex = kind === 'forge' || kind === 'boss' ? bank.brick : kind === 'sanctuary' ? bank.moss : bank.dungeon;
  const floor = new Mesh(new PlaneGeometry(w, d), tiledStandard(floorTex, w / 2.8, d / 2.8, palette.floor, 0.86, 0.06, 1.05));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  floor.receiveShadow = true;
  group.add(floor);
  const outsideMat = tiledStandard(outerTex, 2, 2, palette.outer, 0.94);
  for (const box of voidBoxes(layout)) {
    const bw = box.maxX - box.minX;
    const bd = box.maxZ - box.minZ;
    const mesh = new Mesh(new PlaneGeometry(bw, bd), outsideMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((box.minX + box.maxX) / 2, 0.015, (box.minZ + box.maxZ) / 2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Walls: structure, screens and low walls, merged into as few boxes as the grid allows.
  let flip = false;
  for (const { box, kind: wk } of layout.walls) {
    const h = WALL_HEIGHT[wk];
    const bw = box.maxX - box.minX;
    const bd = box.maxZ - box.minZ;
    const tex = wk === 'low' ? bank.wallAlt : flip ? bank.wallAlt : bank.wall;
    flip = !flip;
    const tint = wk === 'low' ? 0xc8beb0 : wk === 'screen' ? 0xd8d2c8 : 0xece8e2;
    const mat = tiledStandard(tex, Math.max(1, Math.max(bw, bd) / 2), Math.max(1, h / 1.4), tint, 0.92, 0.05, 1.15);
    const mesh = new Mesh(new BoxGeometry(bw, h, bd), mat);
    mesh.position.set((box.minX + box.maxX) / 2, h / 2, (box.minZ + box.maxZ) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Doors: a gate in the shell gap and the exit pad 1.55 m inside it, as in the box rooms.
  for (const portal of o.portals) {
    const door = layout.doors[portal.dir];
    if (!door) continue;
    const alongX = portal.dir === 'n' || portal.dir === 's';
    const hex = portal.gate === 'phase' ? 0x7cefff
      : portal.gate === 'climb' ? 0xb6f59a
        : portal.gate === 'grapple' ? 0xffc56a
          : portal.gate === 'shortcut' ? 0xb388ff
            : 0xffd978;
    const gateMat = new MeshStandardNodeMaterial({
      color: hex,
      roughness: 0.55,
      metalness: 0.12,
      emissive: new Color(hex),
      emissiveIntensity: portal.gate === 'open' ? 0.15 : 0.55,
    });
    const gateMesh = new Mesh(new BoxGeometry(alongX ? 2.5 : 0.34, 2.35, alongX ? 0.34 : 2.5), gateMat);
    gateMesh.position.set(door.x, 1.18, door.z);
    gateMesh.castShadow = true;
    group.add(gateMesh);
    const pad = createPortalPad(hex, 1.15);
    pad.position.set(door.pad.x, 0.07, door.pad.z);
    pad.visible = false;
    group.add(pad);
    const solid: AABB = alongX
      ? { minX: door.x - 1.3, maxX: door.x + 1.3, minZ: door.z - 0.28, maxZ: door.z + 0.28 }
      : { minX: door.x - 0.28, maxX: door.x + 0.28, minZ: door.z - 1.3, maxZ: door.z + 1.3 };
    doors.push({
      dir: portal.dir,
      x: door.pad.x,
      z: door.pad.z,
      pad,
      gateMesh,
      gateBaseX: door.x,
      gateDir: portal.dir === 'w' || portal.dir === 'n' ? -1 : 1,
      gateAxis: alongX ? 'x' : 'z',
      solid,
    });
  }

  // Pillars and crates (their collision boxes are already in layout.solids).
  const pillarMat = tiledStandard(bank.wall, 1.5, 2, 0xe8e4dc, 0.88, 0.06, 1.0);
  for (const p of layout.pillars) {
    const mesh = new Mesh(new CylinderGeometry(0.54, 0.62, 2.6, 8), pillarMat);
    mesh.position.set(p.x, 1.3, p.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const addSprite = (tex: Bank['barrel'], p: Pt, width: number, height: number, emissive?: [number, number, number]): SpriteRig => {
    const rig = createBillboard(tex, 1, 1, width, height, { emissive });
    rig.mesh.position.set(p.x, 0, p.z);
    group.add(rig.mesh);
    props.push(rig);
    return rig;
  };
  layout.props.forEach((p, i) => {
    if (kind === 'forge' || kind === 'boss') addSprite(bank.rock, p, 1.15, 0.95);
    else addSprite(i % 2 === 0 ? bank.barrel : bank.rock, p, 0.95, 1.15);
  });

  // Water, deep water and lava.
  for (const box of [...layout.water, ...layout.deep]) {
    const bw = box.maxX - box.minX;
    const bd = box.maxZ - box.minZ;
    const mesh = new Mesh(new PlaneGeometry(bw, bd), createWaterMaterial(Math.max(1, bw / 2), Math.max(1, bd / 2)));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((box.minX + box.maxX) / 2, 0.035, (box.minZ + box.maxZ) / 2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  for (const box of layout.lava) {
    const bw = box.maxX - box.minX;
    const bd = box.maxZ - box.minZ;
    const mesh = new Mesh(new PlaneGeometry(bw, bd), createLavaMaterial(Math.max(1, bw / 2), Math.max(1, bd / 2)));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((box.minX + box.maxX) / 2, 0.04, (box.minZ + box.maxZ) / 2);
    group.add(mesh);
    // Same inset as the box rooms' lava channels, so an edge step does not burn.
    lavaZones.push({ minX: box.minX + 0.15, maxX: box.maxX - 0.15, minZ: box.minZ + 0.15, maxZ: box.maxZ - 0.15 });
  }

  // Torches where the layout puts them, coloured by the chapter's ember.
  const stickMat = tiledStandard(bank.wood, 1, 2, 0x6b442c, 0.85);
  const maxShadowTorches = quality === 'low' ? 0 : quality === 'medium' ? 1 : 2;
  layout.torches.forEach((t, i) => {
    const stick = new Mesh(new CylinderGeometry(0.11, 0.15, 1.15, 6), stickMat);
    stick.position.set(t.x, 0.58, t.z);
    stick.castShadow = true;
    group.add(stick);
    const intensity = i < 2 ? 12 : 10;
    const light = new PointLight(palette.ember, intensity, 13.5, 1.85);
    light.position.set(t.x, 1.95, t.z);
    if (i < maxShadowTorches) {
      light.castShadow = true;
      light.shadow.mapSize.set(512, 512);
      light.shadow.bias = -0.0012;
    }
    group.add(light);
    const flame = createFlipbook(bank.flame, 4, 0.72, 0.9, true, 'feet', 1.8);
    flame.mesh.position.set(t.x, 1.12, t.z);
    scene.add(flame.mesh);
    torches.push({ x: t.x, z: t.z, light, baseIntensity: intensity, phase: rng.range(0, 6.28), flame });
  });
  if (quality !== 'low') {
    const shafts = layout.shafts.length ? layout.shafts : layout.spots.landmark ? [layout.spots.landmark] : [];
    for (const s of shafts) {
      const shaft = createGodRayShaft(1.0, 2.6, 11, palette.shaftHex, 0.18);
      shaft.position.set(s.x, 11 * 0.44, s.z);
      shaft.rotation.z = -0.34;
      shaft.rotation.x = 0.08;
      group.add(shaft);
      godRays.push(shaft);
    }
  }

  // Interactables: the rest-room fire and altar, the moonwell, and the crate-and-plate puzzle.
  const s = layout.spots;
  let campfire: SpriteRig | null = null;
  let altar: SpriteRig | null = null;
  let interactPos: AuthoredParts['interactPos'] = null;
  if (s.campfire && s.altar) {
    campfire = addSprite(bank.campfire, s.campfire, 1.25, 1.25, [0.85, 0.42, 0.12]);
    altar = addSprite(bank.altar, s.altar, 1.35, 1.5, [0.22, 0.55, 0.65]);
    const campLight = new PointLight(0xff9c44, 13, 14, 1.7);
    campLight.position.set(s.campfire.x, 1.5, s.campfire.z);
    group.add(campLight);
    interactPos = { x: (s.campfire.x + s.altar.x) / 2, z: (s.campfire.z + s.altar.z) / 2, kind: 'campfire' };
  }
  if (s.well) {
    addSprite(bank.crystalProp, s.well, 1.7, 2.15, [0.25, 0.45, 0.95]);
    const wellLight = new PointLight(0x88b4ff, 11, 14, 1.7);
    wellLight.position.set(s.well.x, 1.6, s.well.z);
    group.add(wellLight);
    interactPos = { x: s.well.x, z: s.well.z, kind: 'well' };
  }
  let crate: Mesh | null = null;
  let plate: Mesh | null = null;
  let chestClosed: SpriteRig | null = null;
  let chestOpen: SpriteRig | null = null;
  if (s.crate && s.plate) {
    const woodMat = tiledStandard(bank.wood, 2, 2, 0xe0b56a, 0.78, 0.05, 0.85);
    crate = new Mesh(new BoxGeometry(1.44, 1.16, 1.44), woodMat);
    crate.position.set(s.crate.x, 0.58, s.crate.z);
    crate.castShadow = true;
    crate.receiveShadow = true;
    group.add(crate);
    const plateMat = new MeshStandardNodeMaterial({ color: 0xf0c14a, roughness: 0.4, metalness: 0.3, emissive: new Color(0xffb838), emissiveIntensity: 0.75 });
    plate = new Mesh(new CylinderGeometry(0.75, 0.75, 0.09, 20), plateMat);
    plate.position.set(s.plate.x, 0.05, s.plate.z);
    plate.receiveShadow = true;
    group.add(plate);
  }
  if (s.chest) {
    chestClosed = addSprite(bank.chestClosed, s.chest, 1.25, 1.12);
    chestOpen = addSprite(bank.chestOpen, s.chest, 1.25, 1.12, [0.4, 0.3, 0.08]);
    chestOpen.mesh.visible = false;
  }

  // Loose dressing only where the layout marks ',' — never in the walking lines.
  const placements: Placement[] = [];
  layout.clutter.forEach((box, i) => {
    const area = (box.maxX - box.minX) * (box.maxZ - box.minZ);
    const kinds = kitFor(kind).map((req) => ({ ...req, count: Math.max(1, Math.round(req.count * area / 60)) }));
    placements.push(...scatter({ bounds: box, keepOut: solids, kinds, seed: o.dressingSeed + i * 7919, edgeBias: 0.4 }));
  });
  const propLayer = buildPropLayer(placements, { tint: palette.floor, quality });
  group.add(propLayer.group);
  solids.push(...propLayer.solids);

  return {
    solids, lavaZones, doors, torches, godRays, props, propLayer, crate, plate,
    chestClosed, chestOpen, campfire, altar, interactPos, floorTint: palette.floor,
  };
}

/** Void tiles merged into boxes, for laying the outside ground back over them. */
function voidBoxes(layout: ParsedLayout): AABB[] {
  const out: AABB[] = [];
  const { grid, halfW, halfD } = layout;
  const tile = (layout.halfW * 2) / layout.cols;
  for (let r = 0; r < grid.length; r += 1) {
    let c = 0;
    while (c < grid[r]!.length) {
      if (grid[r]![c] !== '_') { c += 1; continue; }
      let e = c;
      while (e + 1 < grid[r]!.length && grid[r]![e + 1] === '_') e += 1;
      out.push({ minX: c * tile - halfW, maxX: (e + 1) * tile - halfW, minZ: r * tile - halfD, maxZ: (r + 1) * tile - halfD });
      c = e + 1;
    }
  }
  return out;
}
