// Registry of room-mechanic proofs of concept (card #148). One module per element; the gallery
// (mechanics.html) lists these and builds the one named by `?el=<id>`.
import { descriptor as spikeGate } from './spike-gate-dash-window.ts';
import { descriptor as spikePit } from './spike-pit-lure.ts';
import { descriptor as primedEgg } from './primed-egg-blast.ts';
import { descriptor as sawClimb } from './saw-corridor-climb.ts';
import { descriptor as grappleRings } from './grapple-ring-chain.ts';
import { descriptor as parryVolley } from './parry-volley-riposte.ts';
import { descriptor as barrelPlate } from './barrel-on-plate.ts';
import { descriptor as crossbowLine } from './crossbow-sentry-line.ts';
import { descriptor as bashLaunch } from './bash-launch-off-projectile.ts';
import { descriptor as riposteDuel } from './riposte-deathblow-duel.ts';
import { descriptor as grappleBridge } from './grapple-pull-block-bridge.ts';
import { descriptor as rubbleDrop } from './rubble-pillar-drop.ts';
import type { MechDescriptor } from './types.ts';

/** Implemented end to end: a view here plus a pure core in src/core/mechanics/. */
export const MECHANICS: readonly MechDescriptor[] = [spikeGate, spikePit, primedEgg, sawClimb, grappleRings, parryVolley, barrelPlate, crossbowLine, bashLaunch, riposteDuel, grappleBridge, rubbleDrop];

/** Documented in ROOM-MECHANICS.md, proof of concept not built yet (later runs on card #148). */
export const PLANNED: readonly string[] = [
  'twin-lever-lift',
  'cursed-chest-bargain',
];

export const findMechanic = (id: string | null): MechDescriptor | undefined => MECHANICS.find((m) => m.id === id);
