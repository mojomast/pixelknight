// Approved test (coordinator, wave 5: E2E hook + playthrough incl. the Gale wing). Run:
//   node --experimental-strip-types --test tests/pk-wave5.test.mjs
// Behaviour: booting a real game exposes a working window.__pkE2E hook (state/teleport/autoStep/
// grant/defeatAll move the run), while the e2e=1 gate stays a source pin because a second
// process-safe boot is not available here. The playthrough script check still reads scripts/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bootGame } from './harness/game.mjs';
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const Q = await import('../src/quest.ts');
const R = await import('../src/region.ts');

test('Chain5::test_every_quest_target_is_reachable_in_order', () => {
  const verbs = new Set();
  for (const step of Q.QUESTS) {
    assert.ok(R.AREAS.some((a) => a.id === step.target), step.id + ' target is a real area');
    assert.ok(Q.reachable(verbs).has(step.target), step.id + ' target reachable with verbs so far: ' + [...verbs].join(','));
    if (step.done.kind === 'verb') verbs.add(step.done.verb);
  }
  const all = Q.reachable(new Set(['phase', 'climb', 'grapple']));
  for (const id of ['gale-aerie', 'gale-loft', 'saltglass-cache']) assert.ok(all.has(id), id + ' reachable with every verb');
});

test('E2E::test_game_exposes_a_test_only_hook', async () => {
  // The e2e=1 gate cannot be exercised by a second in-process boot, so keep this one source pin.
  const game = src('src/game.ts');
  assert.ok(/e2e=1/.test(game) || /get\(['"]e2e['"]\)/.test(game), 'hook only when ?e2e=1');

  const h = await bootGame();
  assert.equal(typeof h.e2e, 'object', 'window.__pkE2E hook is exposed');
  for (const m of ['state', 'teleport', 'autoStep', 'grant', 'defeatAll']) {
    assert.equal(typeof h.e2e[m], 'function', 'hook method ' + m);
  }

  h.game.startRun('E2E');
  h.step(10);
  await h.clearScreens();
  assert.equal(typeof h.e2e.state().mode, 'string', 'state() reports the mode');
  assert.equal(h.e2e.teleport('cloister'), true, 'teleport() moves the knight');
  assert.equal(h.e2e.state().area, 'cloister', 'state() follows the teleport');

  const before = h.e2e.state().questIndex;
  const stepped = h.e2e.autoStep();
  assert.equal(stepped.before, before, 'autoStep reports the starting step');
  assert.ok(stepped.after > stepped.before, 'autoStep advances the quest chain');
  assert.equal(h.e2e.state().questIndex, stepped.after, 'state() follows autoStep');
  assert.equal(h.e2e.grant('phase'), true, 'grant() adds an ability');

  h.e2e.defeatAll();
  h.step(2);
  assert.equal(h.e2e.state().enemiesAlive, 0, 'defeatAll() clears the room');
});

test('E2E::test_playthrough_script_covers_the_chain_and_gale_wing', () => {
  const script = src('scripts/e2e-playthrough.mjs');
  assert.ok(script.includes('__pkE2E') && script.includes('autoStep'), 'drives the quest chain through the hook');
  for (const id of ['gale-aerie', 'gale-loft', 'saltglass-cache']) assert.ok(script.includes(id), 'visits ' + id);
  assert.ok(/Gale Harrier|harrier/.test(script), 'checks the Gale Harrier miniboss falls');
  assert.ok(/ending|credits|results/i.test(script), 'checks the ending plays');
  assert.ok(/pageerror/.test(script), 'fails on page errors');
});
