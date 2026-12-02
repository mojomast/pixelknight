// Tests for #40: a cleared hall stays empty on revisit, so walking out and back in cannot be farmed.
// Rule (card option "stays empty"): once a hall is cleared, entering it again builds the room with no foes.
// The first clear pays exactly what it paid before; a revisit pays nothing.
// Run: node --experimental-strip-types --test tests/pk-b40-stays-empty.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

async function clearForge(seed) {
  const h = await bootGame();
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('forge', 0, 0);
  h.step(3);
  await h.clearScreens();
  assert.ok(h.e2e.state().enemiesAlive > 0, 'precondition: the forge has foes on the first visit');
  h.e2e.defeatAll();
  h.step(40);
  await h.clearScreens();
  return h;
}

test('StaysEmpty::test_first_clear_pays_as_before_and_a_revisit_has_no_foes_and_pays_nothing', async () => {
  const h = await clearForge('B40-A');
  const cleared = h.pk.snap();
  assert.equal(cleared.roomCleared, true);
  assert.ok(cleared.score > 0 && cleared.runShards > 0, 'the first clear paid');

  h.e2e.teleport('cloister', 0, 0);
  h.step(3);
  await h.clearScreens();
  const away = h.pk.snap();
  assert.equal(away.score, cleared.score, 'walking away pays nothing');

  h.e2e.teleport('forge', 0, 0);
  h.step(3);
  await h.clearScreens();
  const back = h.pk.snap();
  assert.equal(back.area, 'forge');
  assert.equal(back.roomCleared, true, 'still cleared');
  assert.equal(h.e2e.state().enemiesAlive, 0, 'the cleared hall is empty on revisit');
  assert.equal(back.enemies.filter((e) => e.alive).length, 0);
  assert.equal(back.score, cleared.score, 'walking back in pays nothing');
  assert.equal(back.runShards, cleared.runShards);

  h.e2e.defeatAll(); // nothing left to beat
  h.step(40);
  const again = h.pk.snap();
  assert.equal(again.score, cleared.score, 'a re-clear cannot pay');
  assert.equal(again.runShards, cleared.runShards);
});

test('StaysEmpty::test_first_visit_of_every_hall_still_builds_its_squad', async () => {
  const h = await bootGame();
  h.game.startRun('B40-B');
  h.step(10);
  await h.clearScreens();
  for (const area of ['forge', 'cloister', 'crypt']) {
    h.e2e.teleport(area, 0, 0);
    h.step(3);
    await h.clearScreens();
    assert.ok(h.e2e.state().enemiesAlive > 0, area + ' has foes on its first visit');
  }
});

test('StaysEmpty::test_the_first_clear_is_identical_on_a_seeded_run', async () => {
  const a = await clearForge('B40-SEED');
  const b = await clearForge('B40-SEED');
  const sa = a.pk.snap(), sb = b.pk.snap();
  assert.equal(sa.score, sb.score);
  assert.equal(sa.runShards, sb.runShards);
  assert.equal(sa.kills ?? 0, sb.kills ?? 0);
});

test('StaysEmpty::test_the_choice_is_recorded_in_the_docs', async () => {
  const { readFileSync } = await import('node:fs');
  const arch = readFileSync(new URL('../docs/pixel-knight/ARCHITECTURE.md', import.meta.url), 'utf8');
  assert.match(arch, /A cleared hall stays empty \(#40\)/);
  assert.match(arch, /rebuild the foes but pay nothing[^\n]*not chosen/);
});
