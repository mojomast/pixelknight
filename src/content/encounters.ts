/**
 * Authored encounter plans for the verification harness (card #79 ENC-A).
 *
 * This module is pure data and types: it has no three.js or DOM imports. A plan
 * describes the order foe groups wake in and the waves a sealed arena spawns.
 * `AREAS` needs no new field: the plan is keyed by `AreaId` and defaults are
 * derived from the room kind and the matching SET_PIECES entry.
 */
import type { AreaId } from './areas.ts';
import { SET_PIECES } from './setpieces.ts';

export type WakeGroup = 'awake-at-spawn' | 'dormant';

export type EncounterPlan = {
  area: AreaId;
  /** Wake groups in the order they wake. Today's engine rule is awake-at-spawn, then dormant. */
  wake: WakeGroup[];
  /** One array per arena wave. Each wave aggregates foe kinds and counts. */
  waves: { kind: string; count: number }[][];
  note?: string;
};

/**
 * Authored overrides. Empty today: every area is described by the derived
 * defaults below, which already match the engine and SET_PIECES. Add an entry
 * only when an area needs to state something different from those defaults.
 */
export const ENCOUNTER_PLANS: Partial<Record<AreaId, Partial<EncounterPlan>>> = {};

const DEFAULT_WAKE: WakeGroup[] = ['awake-at-spawn', 'dormant'];

/** The plan for an area: derived defaults merged with ENCOUNTER_PLANS[area]. */
export function planFor(area: AreaId): EncounterPlan {
  const piece = SET_PIECES.find((entry) => entry.area === area);
  const defaults: EncounterPlan = {
    area,
    wake: [...DEFAULT_WAKE],
    waves: piece ? piece.waves.map((wave) => wave.foes.map((foe) => ({ kind: foe.kind, count: foe.count }))) : [],
  };
  const override = ENCOUNTER_PLANS[area];
  if (!override) return defaults;
  return {
    ...defaults,
    ...override,
    area,
    wake: override.wake ? [...override.wake] : defaults.wake,
    waves: override.waves ? override.waves.map((wave) => wave.map((foe) => ({ ...foe }))) : defaults.waves,
  };
}
