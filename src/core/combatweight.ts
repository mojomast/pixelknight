/** M4 (card #27): pick the combat weight row from the `weight` URL switch. */
import { COMBAT_WEIGHT, NEUTRAL_WEIGHT, type CombatWeight } from '../content/combatweight.ts';

export type WeightVariant = 'A' | 'B';

/** 'a' / 'b' (any case) select a variant; anything else, or no switch, selects none. */
export function weightVariant(param: string | null | undefined): WeightVariant | null {
  const v = (param ?? '').trim().toUpperCase();
  return v === 'A' || v === 'B' ? v : null;
}

/** The row for a variant, or today's numbers (all 1) when there is none. */
export function weightFor(variant: WeightVariant | null): CombatWeight {
  return variant ? COMBAT_WEIGHT[variant] : NEUTRAL_WEIGHT;
}
