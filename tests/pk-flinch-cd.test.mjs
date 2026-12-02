// Regression test for the flinch cooldown card (Kyle's call, 2026-12-01 8:52 PM ET: raise the
// O5 flinch cooldown to about 0.9s). Run:
//   node --experimental-strip-types --test tests/pk-flinch-cd.test.mjs
// Behaviour: sustained light attacks can no longer stun-lock a foe. A flinch must last at least
// as long as hurt (0.22s) plus the boss's idle decision timer (0.68s), so the boss always gets
// a window to start an attack between flinches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const F = await import('../src/core/foerules.ts');
const DT = 1 / 60;

// Core rule: light hits every 0.1s for 2s. The boss must reach its decision window at least
// once, and flinch at most twice (one flinch per >= 0.9s).
test('FlinchCd::test_cooldown_covers_hurt_plus_boss_decision', () => {
  assert.ok(F.FLINCH_COOLDOWN >= F.HURT_DURATION + F.BOSS_DECISION - 1e-9,
    `flinch cooldown ${F.FLINCH_COOLDOWN}s should be at least hurt ${F.HURT_DURATION}s + decision ${F.BOSS_DECISION}s`);
  const e = F.createFeelState({ kind: 'boss' });
  let flinches = 0;
  let decided = false;
  for (let f = 0; f < 120; f++) {
    if (f % 6 === 0 && F.applyLightHit(e)) flinches += 1;
    F.tickFeel(e, DT);
    if (F.canDecide(e)) decided = true;
  }
  assert.equal(decided, true, 'the boss reaches its decision window under sustained light hits');
  assert.ok(flinches <= 3, 'at most one flinch per cooldown: ' + flinches);
});

// In the real game (headless harness): the knight stands at the Sovereign Beetle and spams
// light attack for 2s once the boss is idle. The hits land, the boss flinches at most twice,
// and it gets to telegraph an attack.
test('FlinchCd::test_sovereign_beetle_attacks_through_light_spam', async () => {
  const h = await bootGame();
  h.game.startRun('FLINCH');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('sanctum', 0, 2);
  h.step(2);
  await h.clearScreens();
  const boss = () => h.pk.snap().enemies.find((e) => e.kind === 'boss');
  assert.ok(boss(), 'the sanctum holds the Sovereign Beetle');
  h.e2e.teleport('sanctum', 0, -1.6);
  for (let i = 0; i < 90; i++) { h.step(1); await h.flush(); }
  await h.clearScreens();
  for (let w = 0; w < 200 && boss().state !== 'idle'; w++) h.step(1);
  assert.equal(boss().state, 'idle', 'the boss is idle before the spam starts');

  const hp0 = boss().hp;
  const states = [];
  for (let f = 0; f < 120; f++) {
    const pad = { buttons: Array(17).fill(false), axes: [0, 0, 0, 0] };
    pad.buttons[7] = f % 6 < 3;
    h.pk.injectPad(pad);
    h.step(1);
    states.push(boss().state);
  }
  h.pk.injectPad(null);
  const flinches = states.filter((s, i) => s === 'hurt' && states[i - 1] !== 'hurt').length;
  const hurtFrames = states.filter((s) => s === 'hurt').length;
  const firstTele = states.indexOf('tele');
  console.log(`flinch cooldown ${F.FLINCH_COOLDOWN}s: ${flinches} flinches, ${hurtFrames}/120 hurt frames, first telegraph at frame ${firstTele}`);
  assert.ok(boss().hp < hp0, 'the light attacks land');
  assert.ok(flinches >= 1 && flinches <= 2, 'the boss flinches at most twice in 2s: ' + flinches);
  assert.ok(firstTele >= 0, 'the boss gets to start an attack during the spam');
});
