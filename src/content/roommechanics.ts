// Room mechanics plan (card #148). Pure data: which element goes where in which room.
// To add, move or drop an element in a room, edit one line here. No code changes.
// Rules: standard rooms only (never an arena or boss room), at most three placements per room.
// `x`, `z` are room-local metres (the room centre is 0,0). `rot` is a turn about the vertical axis in
// radians, snapped to quarter turns (0, PI/2, PI, 3PI/2). Placements are PLACEHOLDERS for the owners
// to move (see docs/pixel-knight/ROOM-MECHANICS.md, "In the game").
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

export const ROOM_MECHANICS: readonly RoomPlan[] = [
  { area: 'courtyard', placements: [{ element: 'spike-pit-lure', x: -8, z: 5.5 }, { element: 'spike-gate-dash-window', x: 8, z: -6 }, { element: 'barrel-on-plate', x: -9, z: -6 }] },
  { area: 'cloister', placements: [{ element: 'spike-pit-lure', x: 8, z: -6 }, { element: 'crossbow-sentry-line', x: -13.5, z: -5 }, { element: 'grapple-ring-chain', x: 8, z: 8.5 }] },
  { area: 'crypt', placements: [{ element: 'crossbow-sentry-line', x: -10, z: -5.5 }, { element: 'spike-pit-lure', x: 6, z: -5.5 }, { element: 'primed-egg-blast', x: -4, z: 5 }] },
  { area: 'bell-cache', placements: [{ element: 'spike-gate-dash-window', x: 6.5, z: -5.5 }, { element: 'spike-pit-lure', x: -6.5, z: -5 }, { element: 'parry-volley-riposte', x: 0, z: 6 }] },
  { area: 'ossuary-memorial', placements: [{ element: 'saw-corridor-climb', x: 7, z: 6.5 }] },
];

export const planFor = (area: string): RoomPlan | undefined => ROOM_MECHANICS.find((p) => p.area === area);
