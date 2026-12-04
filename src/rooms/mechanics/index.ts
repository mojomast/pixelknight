// Registry of room-mechanic proofs of concept (card #148). One module per element; the gallery
// (mechanics.html) lists these and builds the one named by `?el=<id>`.
import { descriptor as spikeGate } from './spike-gate-dash-window.ts';
import { descriptor as spikePit } from './spike-pit-lure.ts';
import { descriptor as primedEgg } from './primed-egg-blast.ts';
import type { MechDescriptor } from './types.ts';

/** Implemented end to end: a view here plus a pure core in src/core/mechanics/. */
export const MECHANICS: readonly MechDescriptor[] = [spikeGate, spikePit, primedEgg];

/** Documented in ROOM-MECHANICS.md, proof of concept not built yet (later runs on card #148). */
export const PLANNED: readonly string[] = [
  'saw-corridor-climb',
  'grapple-ring-chain',
  'bash-launch-off-projectile',
  'parry-volley-riposte',
  'riposte-deathblow-duel',
  'grapple-pull-block-bridge',
  'rubble-pillar-drop',
  'crossbow-sentry-line',
  'barrel-on-plate',
  'twin-lever-lift',
  'cursed-chest-bargain',
];

export const findMechanic = (id: string | null): MechDescriptor | undefined => MECHANICS.find((m) => m.id === id);
