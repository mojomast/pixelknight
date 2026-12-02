// Approved tests for O3. Bees must not edit this file.
// Crit/status damage, death payouts, hurt pricing, shield/i-frame, and run banking.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const M = await import('../src/core/combatmath.ts');
const P = await import('../src/player.ts');
const R = await import('../src/relics.ts');
const Meta = await import('../src/meta.ts');

const slot = (v = 0) => ({ value: v });
const color = () => { const c = { r: 0, g: 0, b: 0, set(r, g, b) { c.r = r; c.g = g; c.b = b; return c; } }; return { value: c }; };
const fakeRig = () => ({ mesh: { visible: false }, walking: slot(), flash: slot(), scaleX: slot(1), scaleY: slot(1), emissive: color() });

test('CombatMath::test_crit_roll_guaranteed_deflect_status_and_chance', () => {
  const base = { guaranteedCrit: false, source: 'melee', statused: false, statusCritMult: 1, baseCritChance: 0, random: 1 };
  assert.equal(M.rollCrit({ ...base, guaranteedCrit: true }), true);
  assert.equal(M.rollCrit({ ...base, source: 'deflect' }), true);
  assert.equal(M.rollCrit({ ...base, statused: true, statusCritMult: 1.5 }), true);
  assert.equal(M.rollCrit({ ...base, statused: true, statusCritMult: 1 }), false);
  assert.equal(M.rollCrit({ ...base, baseCritChance: 0.2, random: 0.19 }), true);
  assert.equal(M.rollCrit({ ...base, baseCritChance: 0.2, random: 0.2 }), false);
});

test('CombatMath::test_hit_damage_bonuses_oath_and_crit_from_base', () => {
  const base = {
    baseDamage: 4, enemyKind: 'skeleton', enemyState: 'idle', broken: false,
    isDashStrike: false, source: 'melee', charged: false, heavy: false,
    oathDamageMult: 1, shopDamageMult: 1, crit: false, statused: false, statusCritMult: 1,
  };
  assert.equal(M.hitDamage(base), 4);
  assert.equal(M.hitDamage({ ...base, enemyKind: 'lancer', enemyState: 'recover' }), 6);
  assert.equal(M.hitDamage({ ...base, enemyKind: 'lancer', heavy: true }), 6);
  assert.equal(M.hitDamage({ ...base, isDashStrike: true, enemyKind: 'shade' }), 5);
  assert.equal(M.hitDamage({ ...base, enemyKind: 'moth', source: 'javelin' }), 5);
  assert.equal(M.hitDamage({ ...base, charged: true, enemyKind: 'boss' }), 5);
  assert.equal(M.hitDamage({ ...base, broken: true }), Math.max(5, Math.round(4 * 1.5)));
  assert.equal(M.hitDamage({ ...base, oathDamageMult: 1.2 }), Math.max(1, Math.round(4 * 1.2)));
  // Crit overwrites from baseDamage, not from the pre-crit bonuses.
  assert.equal(M.hitDamage({ ...base, crit: true, enemyKind: 'lancer', heavy: true }), Math.max(5, Math.round(4 * 1.5)));
  assert.equal(M.hitDamage({ ...base, crit: true, statused: true, statusCritMult: 2 }), Math.max(5, Math.round(4 * 2)));
  assert.equal(M.hitDamage({ ...base, source: 'lava', crit: true, oathDamageMult: 2 }), 4);
  assert.equal(M.hitDamage({ ...base, source: 'shatter', crit: true }), Math.max(1, Math.round(4 * 1 * 1)));
});

test('CombatMath::test_status_application_before_crit', () => {
  const prev = { burnT: 0, chillT: 0, shockT: 0 };
  const burn = M.applyHitStatus(prev, { source: 'melee' }, { hasBurn: true, hasChill: false, hasThermalShock: false }, null);
  assert.equal(burn.burnT, 3.3);
  const sip = M.applyHitStatus(prev, { source: 'melee' }, { hasBurn: false, hasChill: false, hasThermalShock: false }, 'ember_sip');
  assert.equal(sip.burnT, 2.1);
  const chill = M.applyHitStatus(prev, { source: 'javelin' }, { hasBurn: false, hasChill: true, hasThermalShock: false }, null);
  assert.equal(chill.chillT, 4.2);
  const shock = M.applyHitStatus(prev, { source: 'lightning' }, { hasBurn: false, hasChill: false, hasThermalShock: false }, null);
  assert.equal(shock.shockT, 2.8);
  const thermal = M.applyHitStatus({ burnT: 0, chillT: 1, shockT: 0 }, { source: 'lightning' }, { hasBurn: false, hasChill: false, hasThermalShock: true }, null);
  assert.equal(thermal.triggerThermal, true);
  const noThermal = M.applyHitStatus({ burnT: 0, chillT: 1, shockT: 0 }, { source: 'lightning' }, { hasBurn: false, hasChill: false, hasThermalShock: false }, null);
  assert.equal(noThermal.triggerThermal, false);
});

test('CombatMath::test_death_score_and_shard_payout', () => {
  assert.deepEqual(M.deathPayout({ kind: 'boss', isElite: false, shardMult: 1, scoreMult: 1, comboMult: 1 }), { score: 1000, shards: 35 });
  assert.deepEqual(M.deathPayout({ kind: 'skeleton', isElite: true, shardMult: 1, scoreMult: 1, comboMult: 1 }), { score: 450, shards: 18 });
  assert.deepEqual(M.deathPayout({ kind: 'golem', isElite: false, shardMult: 1, scoreMult: 1, comboMult: 1 }), { score: 280, shards: 9 });
  assert.deepEqual(M.deathPayout({ kind: 'shade', isElite: false, shardMult: 1, scoreMult: 1, comboMult: 1 }), { score: 180, shards: 6 });
  assert.deepEqual(M.deathPayout({ kind: 'moth', isElite: false, shardMult: 1, scoreMult: 1, comboMult: 1 }), { score: 180, shards: 6 });
  assert.deepEqual(M.deathPayout({ kind: 'beetle', isElite: false, shardMult: 1, scoreMult: 1, comboMult: 1 }), { score: 150, shards: 5 });
  assert.deepEqual(
    M.deathPayout({ kind: 'beetle', isElite: false, shardMult: 2, scoreMult: 1.5, comboMult: 2 }),
    { score: Math.round(150 * 2 * 1.5), shards: Math.round(5 * 2) },
  );
});

test('CombatMath::test_hurt_pricing_blood_price_and_fraction', () => {
  const a = M.priceIncoming(2, { bloodPrice: false, alive: true, iframes: 0, shield: 0, foeDamage: 1, damageFraction: 0 });
  assert.equal(a.dealt, 2);
  assert.equal(a.damageFraction, 0);
  const b = M.priceIncoming(2, { bloodPrice: true, alive: true, iframes: 0, shield: 0, foeDamage: 1, damageFraction: 0 });
  assert.equal(b.dealt, 3);
  const half = M.priceIncoming(1, { bloodPrice: false, alive: true, iframes: 0, shield: 0, foeDamage: 0.5, damageFraction: 0 });
  assert.equal(half.dealt, 0);
  assert.ok(half.damageFraction > 0);
  const next = M.priceIncoming(1, { bloodPrice: false, alive: true, iframes: 0, shield: 0, foeDamage: 0.5, damageFraction: half.damageFraction });
  assert.equal(next.dealt, 1);
  const blocked = M.priceIncoming(5, { bloodPrice: true, alive: true, iframes: 0, shield: 1, foeDamage: 2, damageFraction: 0 });
  assert.equal(blocked.dealt, 6, 'shield still sees the blood-priced amount; fraction does not accumulate');
  const cap = M.priceIncoming(2, { bloodPrice: false, alive: true, iframes: 0, shield: 0, foeDamage: 9, damageFraction: 0 });
  assert.equal(cap.dealt, 6, 'foeDamage is capped at 3');
});

test('CombatMath::test_shield_and_iframe_resolution', () => {
  const stats = R.computeBuildStats([], Meta.defaultMeta());
  const p = P.createPlayer(fakeRig(), stats);
  P.resetPlayerForRun(p, stats, 0, 0);
  p.shield = 1;
  p.iframes = 0;
  const hp = p.hp;
  assert.equal(P.hurtPlayer(p, 4, 1, 0, 2, false), 'shield');
  assert.equal(p.hp, hp);
  assert.equal(p.shield, 0);
  assert.ok(p.iframes > 0);
  p.iframes = 0.3;
  p.state = 'idle';
  p.perfectDodgeWindow = 0;
  assert.equal(P.hurtPlayer(p, 4, 1, 0, 2, false), 'immune');
  assert.equal(p.hp, hp);
  p.iframes = 0.3;
  p.state = 'dodge';
  p.perfectDodgeWindow = 0.1;
  assert.equal(P.hurtPlayer(p, 4, 1, 0, 2, false), 'perfect');
  p.iframes = 0;
  p.shield = 0;
  p.alive = true;
  p.hp = 6;
  assert.equal(P.hurtPlayer(p, 2, 1, 0, 2, false), 'hit');
  assert.equal(p.hp, 4);
  p.iframes = 0;
  const before = p.hp;
  assert.equal(P.hurtPlayer(p, 4, 1, 0, 2, true), 'hit');
  assert.equal(p.hp, before - Math.max(1, Math.round(4 * 0.65)));
});

test('CombatMath::test_win_payout_and_run_banking', () => {
  assert.deepEqual(M.winPayout({ scoreMult: 1, shardMult: 1 }), { score: 1200, shards: 45 });
  assert.deepEqual(M.winPayout({ scoreMult: 1.5, shardMult: 2 }), { score: Math.round(1200 * 1.5), shards: Math.round(45 * 2) });
  const store = new Map();
  const kv = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const meta = Meta.defaultMeta();
  Meta.recordRunResult(meta, 900, 20, 4, true, 'DAILY-2026-12-01', kv);
  assert.equal(meta.runs, 1);
  assert.equal(meta.wins, 1);
  assert.equal(meta.shards, 20);
  assert.equal(meta.bestScore, 900);
  assert.equal(meta.bestCombo, 4);
  assert.equal(meta.dailyBest['DAILY-2026-12-01'], 900);
  Meta.recordRunResult(meta, 400, 5, 2, false, 'DAILY-2026-12-01', kv);
  assert.equal(meta.runs, 2);
  assert.equal(meta.wins, 1);
  assert.equal(meta.shards, 25);
  assert.equal(meta.bestScore, 900);
  assert.equal(meta.dailyBest['DAILY-2026-12-01'], 900);
});
