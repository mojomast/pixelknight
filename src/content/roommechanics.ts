// Room mechanics plan (card #148, placed by card #151). Which element goes where in which room.
// To add, move or drop an element in a room, edit one line of ROOM_MECHANICS. No code changes.
// Rules: standard rooms only (never an arena or boss room), at most three placements per room.
// `x`, `z` are room-local metres (the room centre is 0,0). `rot` is a turn about the vertical axis in
// radians, snapped to quarter turns (0, PI/2, PI, 3PI/2). The table is the approved level plan
// (docs/pixel-knight/LEVEL-PLAN.md); see docs/pixel-knight/ROOM-MECHANICS.md, "In the game".
import type { AreaId } from './areas.ts';

/** The fourteen documented elements. Only the ids in MECHANICS (src/rooms/mechanics/index.ts) are built. */
export type ElementId =
  | 'spike-gate-dash-window'
  | 'spike-pit-lure'
  | 'primed-egg-blast'
  | 'saw-corridor-climb'
  | 'grapple-ring-chain'
  | 'parry-volley-riposte'
  | 'barrel-on-plate'
  | 'crossbow-sentry-line'
  | 'bash-launch-off-projectile'
  | 'riposte-deathblow-duel'
  | 'grapple-pull-block-bridge'
  | 'rubble-pillar-drop'
  | 'twin-lever-lift'
  | 'cursed-chest-bargain';

export type Placement = { element: ElementId; x: number; z: number; rot?: number };
export type RoomPlan = { area: AreaId; placements: readonly Placement[] };

// Card #151: nine placements in eight rooms. A room not listed gets nothing.
// saltglass-cache (grapple-ring-chain at -1,-1 over a new lava band) is NOT here yet: see ROOM-MECHANICS.md, "In the game".
export const ROOM_MECHANICS: readonly RoomPlan[] = [
  { area: 'courtyard', placements: [{ element: 'spike-pit-lure', x: 0, z: 4.6 }] },
  { area: 'forge', placements: [{ element: 'primed-egg-blast', x: 0, z: -2.6 }] },
  { area: 'crypt', placements: [{ element: 'crossbow-sentry-line', x: 7.2, z: 1.4, rot: Math.PI }] },
  { area: 'cinder-foundry', placements: [{ element: 'primed-egg-blast', x: 4.2, z: -6.6 }] },
  { area: 'cinder-cache', placements: [{ element: 'parry-volley-riposte', x: 0, z: -3.0, rot: 0 }, { element: 'spike-pit-lure', x: 0, z: -5.6 }] },
  { area: 'sunken-cache', placements: [{ element: 'spike-pit-lure', x: 0, z: 2.2 }] },
  { area: 'ossuary-garden', placements: [{ element: 'crossbow-sentry-line', x: 6.0, z: -1.2, rot: Math.PI }] },
  { area: 'bell-cache', placements: [{ element: 'spike-pit-lure', x: 0, z: -3.2 }] },
];

export const planFor = (area: string): RoomPlan | undefined => ROOM_MECHANICS.find((p) => p.area === area);

// ---- Footprints (card #151). Pure geometry in room-local metres, in the element's own frame (before `rot`). ----
// `reserve`: ground kept free of scattered props (lanes, plate, blast margin).
// `core`: what is physically or hazardously there (plate, egg, posts, turret); the placement audit clears these.
export type LocalBox = { minX: number; maxX: number; minZ: number; maxZ: number };
type Footprint = { reserve: LocalBox; core: readonly LocalBox[] };
const sq = (h: number): LocalBox => ({ minX: -h, maxX: h, minZ: -h, maxZ: h });
const FOOTPRINTS: Partial<Record<ElementId, Footprint>> = {
  // plate radius 1.2
  'spike-pit-lure': { reserve: sq(1.6), core: [sq(1.2)] },
  // egg radius 0.6; the blast (radius 3) is momentary, so only a margin is reserved
  'primed-egg-blast': { reserve: sq(2.0), core: [sq(0.6)] },
  // three wall posts at local x 0, z -3/0/3; lanes run 7 m along +x, 0.8 either side
  'crossbow-sentry-line': {
    reserve: { minX: -0.8, maxX: 7.4, minZ: -3.8, maxZ: 3.8 },
    core: [-3, 0, 3].map((z) => ({ minX: -0.4, maxX: 0.4, minZ: z - 0.4, maxZ: z + 0.4 })),
  },
  // the knight stands near x 0; the turret box is at local x 3.6; the lane starts at x -3.8
  'parry-volley-riposte': {
    reserve: { minX: -3.8, maxX: 4.2, minZ: -1.2, maxZ: 1.2 },
    core: [{ minX: 3.1, maxX: 4.1, minZ: -0.5, maxZ: 0.5 }],
  },
  // lava band 6 x 4.4 and two bank anchors at x +-3.9
  'grapple-ring-chain': { reserve: { minX: -4.8, maxX: 4.8, minZ: -2.8, maxZ: 2.8 }, core: [{ minX: -3.0, maxX: 3.0, minZ: -2.2, maxZ: 2.2 }] },
};
const DEFAULT_FOOTPRINT: Footprint = { reserve: sq(1.6), core: [sq(0.6)] };

/** A local box turned by the placement's quarter turn and moved to room-local coordinates. */
export function toRoomBox(p: Placement, b: LocalBox): LocalBox {
  const k = ((Math.round((p.rot ?? 0) / (Math.PI / 2)) % 4) + 4) % 4;
  const c = [1, 0, -1, 0][k]!;
  const s = [0, 1, 0, -1][k]!;
  const w = (lx: number, lz: number) => ({ x: p.x + lx * c - lz * s, z: p.z + lx * s + lz * c });
  const a = w(b.minX, b.minZ);
  const d = w(b.maxX, b.maxZ);
  return { minX: Math.min(a.x, d.x), maxX: Math.max(a.x, d.x), minZ: Math.min(a.z, d.z), maxZ: Math.max(a.z, d.z) };
}
/** Room-local box to keep scattered props out of. */
export const placementReserve = (p: Placement): LocalBox => toRoomBox(p, (FOOTPRINTS[p.element] ?? DEFAULT_FOOTPRINT).reserve);
/** Room-local boxes of what the element physically or hazardously occupies. */
export const placementCore = (p: Placement): LocalBox[] => (FOOTPRINTS[p.element] ?? DEFAULT_FOOTPRINT).core.map((b) => toRoomBox(p, b));
