// M4 (card #27): combat weight A/B prototype. This table is the ONLY place variant A and
// variant B differ.
// Switch: open the game with ?weight=a (A, weighty) or ?weight=b (B, twitchy); no switch keeps
// today's numbers. It survives a reload and needs no rebuild.
//
// Each value multiplies today's tuning (src/content/tune.ts and src/tune.ts):
//   windup      time from a strike starting to its hit frames (longer = slower to land)
//   recovery    time after the hit frames before the knight can act again
//   hitstop     length of every hit-stop freeze
//   dodgeIFrame invulnerability granted by a dodge
//   damage      per-hit damage of sword and halberd strikes
// The values are PLACEHOLDERS. They only follow the card's directions (A: longer windups,
// heavier hit-stop, tighter i-frames, higher per-hit damage; B: shorter windups, lighter
// hit-stop, more generous i-frames, lower per-hit damage, faster recovery). M1 sets the real
// numbers from the owners' verdict and the measurements.

export type CombatWeight = {
  windup: number;
  recovery: number;
  hitstop: number;
  dodgeIFrame: number;
  damage: number;
};

export const NEUTRAL_WEIGHT: CombatWeight = { windup: 1, recovery: 1, hitstop: 1, dodgeIFrame: 1, damage: 1 };

export const COMBAT_WEIGHT: Record<'A' | 'B', CombatWeight> = {
  A: { windup: 1.5, recovery: 1.25, hitstop: 2, dodgeIFrame: 0.7, damage: 2 },
  B: { windup: 0.6, recovery: 0.7, hitstop: 0.5, dodgeIFrame: 1.4, damage: 1 },
};
