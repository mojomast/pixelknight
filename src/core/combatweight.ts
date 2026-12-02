/** M4 (card #27): pick the combat weight row from the `weight` URL switch. */
import { COMBAT_WEIGHT, DEFAULT_WEIGHT, NEUTRAL_WEIGHT, type CombatWeight } from '../content/combatweight.ts';

export type WeightVariant = 'A' | 'B' | 'TODAY';

/** 'a' / 'b' / 'today' (any case) select a variant; anything else, or no switch, selects none. */
export function weightVariant(param: string | null | undefined): WeightVariant | null {
  const v = (param ?? '').trim().toUpperCase();
  return v === 'A' || v === 'B' || v === 'TODAY' ? v : null;
}

/**
 * The row for a variant. A and B return their table row, 'TODAY' keeps today's numbers (all 1),
 * and no switch returns the owner-approved default mix (DEFAULT_WEIGHT).
 */
export function weightFor(variant: WeightVariant | null): CombatWeight {
  if (variant === null) return DEFAULT_WEIGHT;
  if (variant === 'TODAY') return NEUTRAL_WEIGHT;
  return COMBAT_WEIGHT[variant];
}
