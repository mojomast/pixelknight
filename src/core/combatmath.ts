// Pure combat maths: crit rolls, hit damage, status application, death and win
// payouts, and incoming-hit pricing. Engine-neutral (no three.js, no DOM, no
// wall clock, no Math.random): callers inject the random roll.

export interface CritInput {
  guaranteedCrit: boolean;
  source: string;
  statused: boolean;
  statusCritMult: number;
  baseCritChance: number;
  random: number;
}

export function rollCrit(input: CritInput): boolean {
  return input.guaranteedCrit
    || input.source === 'deflect'
    || (input.statused && input.statusCritMult > 1)
    || input.random < input.baseCritChance;
}

export interface HitDamageInput {
  baseDamage: number;
  enemyKind: string;
  enemyState: string;
  broken: boolean;
  isDashStrike: boolean;
  source: string;
  charged: boolean;
  heavy: boolean;
  oathDamageMult: number;
  shopDamageMult: number;
  crit: boolean;
  statused: boolean;
  statusCritMult: number;
}

export function hitDamage(input: HitDamageInput): number {
  let dmg = input.baseDamage;
  if (input.enemyKind === 'lancer' && (input.enemyState === 'recover' || input.heavy)) dmg += 2;
  if (input.isDashStrike && (input.enemyKind === 'shade' || input.enemyKind === 'moth')) dmg += 1;
  if (input.enemyKind === 'moth' && input.source === 'javelin') dmg += 1;
  if (input.charged && (input.enemyKind === 'golem' || input.enemyKind === 'boss' || input.enemyKind === 'seneschal')) dmg += 1;
  if (input.enemyKind === 'gargoyle' && input.enemyState === 'recover' && input.heavy) {
    dmg = Math.max(dmg + 1, Math.round(dmg * 1.5));
  }
  if (input.broken) dmg = Math.max(dmg + 1, Math.round(dmg * 1.5));
  if (input.source !== 'lava') {
    dmg = Math.max(1, Math.round(dmg * input.oathDamageMult * input.shopDamageMult));
  }
  if (input.crit && input.source !== 'lava' && input.source !== 'shatter') {
    const mult = input.statused && input.statusCritMult > 1 ? input.statusCritMult : 1.5;
    dmg = Math.max(input.baseDamage + 1, Math.round(input.baseDamage * mult));
  }
  return dmg;
}

export interface StatusState {
  burnT: number;
  chillT: number;
  shockT: number;
}

export interface StatusStats {
  hasBurn: boolean;
  hasChill: boolean;
  hasThermalShock: boolean;
}

export interface StatusResult extends StatusState {
  triggerThermal: boolean;
}

export function applyHitStatus(
  prev: StatusState,
  hit: { source: string },
  buildStats: StatusStats,
  boon: string | null,
): StatusResult {
  const wasChilled = prev.chillT > 0;
  let triggerThermal = false;
  let burnT = prev.burnT;
  let chillT = prev.chillT;
  let shockT = prev.shockT;

  const fromSip = boon === 'ember_sip' && (hit.source === 'melee' || hit.source === 'spin');
  if (hit.source === 'melee' || hit.source === 'ember' || fromSip) {
    if (buildStats.hasBurn || hit.source === 'ember' || fromSip) {
      burnT = Math.max(burnT, fromSip && !buildStats.hasBurn ? 2.1 : 3.3);
      if (wasChilled && buildStats.hasThermalShock) triggerThermal = true;
    }
  }
  if (hit.source === 'javelin' || hit.source === 'spin') {
    if (buildStats.hasChill) chillT = 4.2;
  }
  if (hit.source === 'lightning') {
    shockT = 2.8;
    if (wasChilled && buildStats.hasThermalShock) triggerThermal = true;
  }

  return { burnT, chillT, shockT, triggerThermal };
}

export interface DeathPayoutInput {
  kind: string;
  isElite: boolean;
  shardMult: number;
  scoreMult: number;
  comboMult: number;
}

export interface DeathPayout {
  score: number;
  shards: number;
}

export function deathPayout(input: DeathPayoutInput): DeathPayout {
  const baseScore = input.kind === 'boss' ? 1000
    : input.isElite ? 450
      : input.kind === 'golem' ? 280
        : input.kind === 'shade' || input.kind === 'moth' ? 180
          : 150;
  const shardBase = input.kind === 'boss' ? 35
    : input.isElite ? 18
      : input.kind === 'golem' ? 9
        : input.kind === 'shade' || input.kind === 'moth' ? 6
          : 5;
  return {
    score: Math.round(baseScore * input.comboMult * input.scoreMult),
    shards: Math.round(shardBase * input.shardMult),
  };
}

export interface PriceIncomingInput {
  bloodPrice: boolean;
  alive: boolean;
  iframes: number;
  shield: number;
  foeDamage: number;
  damageFraction: number;
}

export interface PricedIncoming {
  dealt: number;
  damageFraction: number;
}

export function priceIncoming(amount: number, input: PriceIncomingInput): PricedIncoming {
  const priced = input.bloodPrice ? amount + 1 : amount;
  let dealt = priced;
  let damageFraction = input.damageFraction;
  if (input.alive && input.iframes <= 0 && input.shield <= 0) {
    damageFraction += priced * Math.min(3, input.foeDamage);
    dealt = Math.floor(damageFraction);
    damageFraction -= dealt;
  }
  return { dealt, damageFraction };
}

export interface WinPayout {
  score: number;
  shards: number;
}

export function winPayout(input: { scoreMult: number; shardMult: number }): WinPayout {
  return {
    score: Math.round(1200 * input.scoreMult),
    shards: Math.round(45 * input.shardMult),
  };
}
