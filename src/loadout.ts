/**
 * Relic loadout rules (card #84). Pure: no three.js, no DOM.
 *
 * PLACEHOLDER: `LOADOUT_SLOTS = 3` is a proposal from card #84, not an owner decision.
 * The minimum is 0 (an empty loadout is legal). Change the number here only; nothing else may hard-code it.
 */
export const LOADOUT_SLOTS = 3;

/** Keep only owned ids, drop duplicates, cap at LOADOUT_SLOTS, preserve order. */
export function normalizeLoadout(owned: readonly string[], chosen: readonly string[]): string[] {
  const out: string[] = [];
  for (const id of chosen) {
    if (out.length >= LOADOUT_SLOTS) break;
    if (typeof id !== 'string' || !owned.includes(id) || out.includes(id)) continue;
    out.push(id);
  }
  return out;
}

/** Next selection after pressing a relic: removes if present, adds if a slot is free, else unchanged. */
export function toggleRelic(current: readonly string[], owned: readonly string[], id: string): string[] {
  const base = normalizeLoadout(owned, current);
  if (base.includes(id)) return base.filter((entry) => entry !== id);
  if (!owned.includes(id) || base.length >= LOADOUT_SLOTS) return base;
  return [...base, id];
}

/** True when the set is within the slot rule and all ids are owned and unique. */
export function loadoutValid(owned: readonly string[], chosen: readonly string[]): boolean {
  return normalizeLoadout(owned, chosen).length === chosen.length;
}
