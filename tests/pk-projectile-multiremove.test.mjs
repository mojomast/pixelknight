// Approved tests for #37 (projectile loop crash). Bees must not edit this file. Run:
//   node --experimental-strip-types --test tests/pk-projectile-multiremove.test.mjs
// (The game imports projectiles.ts through the harness spy wrapper, so the test patches that copy.)
// Bug: a projectile that kills the knight triggers a shrine revive, which clears EVERY projectile
// (enterArea -> resetBursts -> projectiles.clear()) in the middle of the backwards projectile loop in
// src/game.ts, so the next iteration reads projectiles.list[i] as undefined and throws
// "TypeError: Cannot read properties of undefined (reading 'owner')".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

test('ProjectileLoop::test_revive_clearing_the_list_mid_loop_does_not_throw', async () => {
  const h = await bootGame();
  h.game.startRun('B37-CLEAR');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('courtyard', 0, 0);
  h.step(2);

  // Keep three harmless-looking enemy bolts sitting on the knight, so that whenever a hit lands there are
  // other projectiles in the list that the loop has not visited yet.
  const { ProjectileManager } = await import('../src/projectiles.ts?harness-spy');
  const realUpdate = ProjectileManager.prototype.update;
  let topUps = 0;
  ProjectileManager.prototype.update = function patched(...args) {
    const p = h.pk.snap().player;
    let enemyBolts = this.list.filter((q) => q.owner === 'enemy').length;
    while (enemyBolts < 3) {
      this.spawn({ owner: 'enemy', kind: 'firebolt', x: p.x, z: p.z, dirX: 0, dirZ: 1, speed: 0.01, damage: 1, life: 5 });
      enemyBolts += 1;
      topUps += 1;
    }
    return realUpdate.apply(this, args);
  };
  try {
    assert.equal(h.pk.snap().revives, 2, 'a fresh run starts with two revives');
    let threw = null;
    try {
      assert.ok(await h.waitForDeath(), 'the knight falls under the bolts');
      h.step(5);
      await h.clearScreens();
    } catch (e) {
      threw = e;
    }
    assert.equal(threw && String(threw.message || threw), null, 'the projectile loop must not throw when a revive clears the list');
    assert.ok(topUps > 3, 'bolts were kept on the knight for the whole fight');
    const after = h.pk.snap();
    assert.equal(after.player.alive, true, 'the knight was revived at the shrine');
    assert.equal(after.revives, 1, 'one revive was spent');
  } finally {
    ProjectileManager.prototype.update = realUpdate;
  }
});

test('ProjectileLoop::test_pierce_and_removal_still_work_when_nothing_clears', async () => {
  const h = await bootGame();
  h.game.startRun('B37-NORMAL');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('cloister', 0, 0);
  h.step(2);
  const before = h.pk.snap();
  // A normal fight with no deaths: firing javelins neither throws nor leaves the loop in a bad state.
  for (let i = 0; i < 6; i++) { h.press(4, 3); h.step(20); }
  h.step(120);
  const after = h.pk.snap();
  assert.equal(after.player.alive, before.player.alive);
  assert.equal(h.mode(), 'playing');
});
