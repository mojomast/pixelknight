/**
 * "Is this a fight?" as testable rules (M1 section 4, docs/pixel-knight/MECHANICS.md).
 * Engine-neutral: the caller lists the foes a room (or one wave) holds, this judges them.
 *
 * A fight holds all three:
 *  1. the doors lock until it is clear;
 *  2. at least two roles, so position matters;
 *  3. a reason to move: a hazard, a gate lever or a guard to flank.
 * Plus the caps: at most 5 foes live at once and at most 2 ranged.
 */

import type { FoeRole, FoeSpec } from '../content/foes.ts';

export const FIGHT_MAX_LIVE = 5;
export const FIGHT_MAX_RANGED = 2;
export const FIGHT_MIN_ROLES = 2;

/** The six roles section 4 counts. `boss` is judged by its own rule, not by role mix. */
export const FIGHT_ROLES: readonly FoeRole[] = ['fodder', 'ranged', 'striker', 'tank', 'support', 'elite'];

export type FightRoom = {
  id: string;
  /** Foe kinds alive at the same time (one wave for a sealed arena). */
  foes: readonly string[];
  /** Doors stay shut until the room is clear. */
  doorsLock: boolean;
  /** Lava, gusts or another floor hazard. */
  hazard: boolean;
  /** A gate lever the player must reach. */
  lever?: boolean;
};

export type FightRuleId = 'doors' | 'roles' | 'boss' | 'move' | 'live' | 'ranged' | 'unknown-foe';

export type FightIssue = { rule: FightRuleId; message: string };

export type FightOptions = {
  /**
   * How a room whose foes are all `boss` is judged. M1 section 4 does not list `boss` as a role,
   * so this is a placeholder until the owners decide: 'duel' accepts a lone boss, 'strict' fails it.
   */
  boss?: 'duel' | 'strict';
};

/** A foe whose counter tells the player to go around it gives the room a reason to move. */
export function isFlankFoe(spec: Pick<FoeSpec, 'counter'>): boolean {
  return /flank/i.test(spec.counter);
}

export function judgeFight(
  room: FightRoom,
  bestiary: readonly Pick<FoeSpec, 'kind' | 'role' | 'counter'>[],
  options: FightOptions = {},
): FightIssue[] {
  const issues: FightIssue[] = [];
  const byKind = new Map(bestiary.map((foe) => [foe.kind, foe]));
  const specs: Pick<FoeSpec, 'kind' | 'role' | 'counter'>[] = [];
  for (const kind of room.foes) {
    const spec = byKind.get(kind);
    if (spec) specs.push(spec);
    else issues.push({ rule: 'unknown-foe', message: `${room.id}: unknown foe ${kind}` });
  }
  if (specs.length === 0) return issues;

  if (!room.doorsLock) issues.push({ rule: 'doors', message: `${room.id}: doors do not lock until the room is clear` });

  const roles = new Set(specs.map((spec) => spec.role));
  const fightRoles = [...roles].filter((role) => role !== 'boss');
  if (roles.has('boss') && fightRoles.length === 0) {
    if ((options.boss ?? 'duel') === 'strict') {
      issues.push({ rule: 'boss', message: `${room.id}: only a boss; "boss" is not one of the six section 4 roles` });
    }
  } else if (fightRoles.length < FIGHT_MIN_ROLES) {
    issues.push({ rule: 'roles', message: `${room.id}: ${fightRoles.length} role (${fightRoles.join(', ')}), needs ${FIGHT_MIN_ROLES}` });
  }

  if (!(room.hazard || room.lever === true || specs.some(isFlankFoe))) {
    issues.push({ rule: 'move', message: `${room.id}: no hazard, lever or foe to flank` });
  }
  if (specs.length > FIGHT_MAX_LIVE) {
    issues.push({ rule: 'live', message: `${room.id}: ${specs.length} foes at once, max ${FIGHT_MAX_LIVE}` });
  }
  const ranged = specs.filter((spec) => spec.role === 'ranged').length;
  if (ranged > FIGHT_MAX_RANGED) {
    issues.push({ rule: 'ranged', message: `${room.id}: ${ranged} ranged foes, max ${FIGHT_MAX_RANGED}` });
  }
  return issues;
}
