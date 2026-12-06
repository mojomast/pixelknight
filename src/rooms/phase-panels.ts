// Phase panels (card #154, V1): thin glowing arches the dodge crosses only while the knight has `phase`.
// Plain room geometry plus a material, not an element in the mechanics registry. The solid carries
// `phase: true`; src/player.ts filters those boxes out of a phase-dash dodge, and every other state
// (and a dodge without the verb) treats the panel as an ordinary wall.
import { BoxGeometry, Group, Mesh, MeshStandardNodeMaterial } from 'three/webgpu';
import type { AABB } from '../collision';

export type PhasePanel = { area: string; x: number; z: number; rot?: number };

export const PANEL_HALF_W = 1.8;
export const PANEL_HALF_D = 0.18;
export const PANEL_H = 2.4;

/** Room-local metres. Placeholder spots (owners may move them): clear of the mechanic placements, exit lanes (x=0 / z=0) and the landmark. */
export const PHASE_PANELS: readonly PhasePanel[] = [
  { area: 'courtyard', x: 6.5, z: 1.5 },
  { area: 'cloister', x: -6, z: 6, rot: Math.PI / 2 },
  { area: 'sanctuary', x: 6.5, z: -3, rot: Math.PI / 2 },
];

/**
 * Stone anchor walls (card #154 fix): each panel sits in a wall line so a player without `phase` must walk around.
 * Room-local AABBs, 0.5 m thick, abutting a panel end; they run to the room perimeter (interior face) or an
 * existing solid on one side and stop short on the other, so every exit pad stays reachable on foot.
 */
export const PHASE_ANCHORS: readonly { area: string; minX: number; maxX: number; minZ: number; maxZ: number }[] = [
  { area: 'courtyard', minX: 8.3, maxX: 15, minZ: 1.25, maxZ: 1.75 }, // east end to the perimeter
  { area: 'courtyard', minX: 1, maxX: 4.7, minZ: 1.25, maxZ: 1.75 }, // west stub, clear of the x=0 lane
  { area: 'cloister', minX: -6.25, maxX: -5.75, minZ: 2.8, maxZ: 4.2 }, // north end meets the stone block
  { area: 'cloister', minX: -6.25, maxX: -5.75, minZ: 7.8, maxZ: 12.6 }, // south end to the perimeter
  { area: 'sanctuary', minX: 6.25, maxX: 6.75, minZ: -5.9, maxZ: -4.8 }, // south end meets the dais block
  { area: 'sanctuary', minX: 6.25, maxX: 6.75, minZ: -1.2, maxZ: 3.5 }, // north stub
];

/** World AABB of a panel. Quarter turns only: an odd quarter swaps the two half-extents. */
export function panelBox(p: PhasePanel, halfW = PANEL_HALF_W, halfD = PANEL_HALF_D): AABB {
  const turned = Math.round((p.rot ?? 0) / (Math.PI / 2)) % 2 !== 0;
  const hx = turned ? halfD : halfW;
  const hz = turned ? halfW : halfD;
  return { minX: p.x - hx, maxX: p.x + hx, minZ: p.z - hz, maxZ: p.z + hz, phase: true };
}

/**
 * Builds the panels for `areaId` into `group` and pushes their phase-tagged boxes into `solids`. Returns the count.
 * three.js draws from `Math.random` (object uuids) even under Node, which would advance the harness's seeded
 * stream and shift foe sway/wander in rooms built after a panel. The build therefore runs against a local stub
 * and the real `Math.random` is restored in `finally`: panel and panel-less rooms leave the stream identical.
 */
export function buildPhasePanels(group: Group, solids: AABB[], areaId: string): number {
  const real = Math.random;
  let s = 0x2f6e2b1;
  Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  try {
    return buildPanels(group, solids, areaId);
  } finally {
    Math.random = real;
  }
}

function buildPanels(group: Group, solids: AABB[], areaId: string): number {
  let n = 0;
  for (const p of PHASE_PANELS) {
    if (p.area !== areaId) continue;
    const g = new Group();
    g.name = 'phase-panel:' + areaId;
    g.position.set(p.x, 0, p.z);
    g.rotation.y = p.rot ?? 0;

    const glow = new MeshStandardNodeMaterial();
    glow.color.setHex(0x1b6f80);
    glow.emissive.setHex(0x38e8ff);
    glow.emissiveIntensity = 1.6;
    glow.transparent = true;
    glow.opacity = 0.55;
    glow.roughness = 0.3;
    const pane = new Mesh(new BoxGeometry(PANEL_HALF_W * 2, PANEL_H, PANEL_HALF_D * 2), glow);
    pane.position.y = PANEL_H / 2;
    g.add(pane);

    const stone = new MeshStandardNodeMaterial();
    stone.color.setHex(0x6b7280);
    stone.roughness = 0.9;
    const postGeo = new BoxGeometry(0.34, PANEL_H + 0.3, 0.5);
    for (const side of [-1, 1]) {
      const post = new Mesh(postGeo, stone);
      post.position.set(side * (PANEL_HALF_W + 0.17), (PANEL_H + 0.3) / 2, 0);
      post.castShadow = true;
      g.add(post);
    }
    group.add(g);
    solids.push(panelBox(p));
    n++;
  }
  if (n === 0) return 0;
  const wall = new MeshStandardNodeMaterial();
  wall.color.setHex(0x6b7280);
  wall.roughness = 0.9;
  for (const a of PHASE_ANCHORS) {
    if (a.area !== areaId) continue;
    const m = new Mesh(new BoxGeometry(a.maxX - a.minX, PANEL_H, a.maxZ - a.minZ), wall);
    m.position.set((a.minX + a.maxX) / 2, PANEL_H / 2, (a.minZ + a.maxZ) / 2);
    m.castShadow = true;
    group.add(m);
    solids.push({ minX: a.minX, maxX: a.maxX, minZ: a.minZ, maxZ: a.maxZ });
  }
  return n;
}
