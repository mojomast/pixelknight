/**
 * Codex views over the two saved documents, lifted out of `createGame` (card #94).
 *
 * `src/game.ts` is a ratchet at its line cap, so the two read-only projections that the journal and
 * the codex screen read live here instead of inside the composition root. Both are pure: the caller
 * passes the saved documents in and nothing here touches storage, the DOM or three.js.
 */
import { AREAS, AREA_COUNT } from '../region.ts';
import { SKILL_TREE } from '../build.ts';
import type { CodexState } from '../codex.ts';
import type { MetaState } from '../meta.ts';
import type { CodexSave } from '../storyflow.ts';

/** What the codex screen shows: lore pages read, kills, areas seen, secrets and unlocked upgrades. */
export function buildCodexView(save: CodexSave, meta: MetaState): CodexState {
  return {
    lore: save.lore,
    kills: save.kills,
    areas: save.areas,
    secrets: meta.foundSecrets,
    upgrades: [
      ...(meta.skills ?? []),
      ...(meta.gear.dashStrike ? ['dash-strike'] : []),
      ...(meta.gear.charmSlot ? ['charm-slot'] : []),
    ],
  };
}

/** The denominators next to those numbers: every area, every area with a secret, every upgrade. */
export function buildCodexTotals(): { areas: number; secrets: number; upgrades: number } {
  return {
    areas: AREA_COUNT,
    secrets: AREAS.filter((area) => area.secret !== undefined).length,
    upgrades: SKILL_TREE.length + 2,
  };
}
