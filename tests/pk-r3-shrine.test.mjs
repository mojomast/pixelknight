// R3 (#30) slice 3: respec only at a shrine (owner answer 2026-12-02). Standing at a shrine and pressing
// interact opens a respec offer; confirming refunds the spent skill points minus the 10% fee, empties the
// tree, and the knight is weaker at once. Declining changes nothing. Away from a shrine nothing opens.
// Run: node --experimental-strip-types --test tests/pk-r3-shrine.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';
import { defaultMeta } from '../src/meta.ts';

const META_KEY = 'pixel_knight_neon_meta_v1';
const SHRINE = { x: 0.2, z: 6.1 }; // every shrine area places its shrine here
const INTERACT = 0; // pad A

const boot = async () => {
  // vitality 1 and 2 owned: 25 + 50 = 75 points spent, fee 8, refund 67
  const storage = { [META_KEY]: JSON.stringify({ ...defaultMeta(), shards: 100, skills: ['iron.vitality-1', 'iron.vitality-2'] }) };
  const h = await bootGame({ storage });
  h.game.startRun('R3-SHRINE');
  h.step(10);
  await h.clearScreens();
  return h;
};
const meta = (h) => JSON.parse(h.env.storage.getItem(META_KEY));

test('Shrine::interact away from a shrine opens no respec', async () => {
  const h = await boot();
  h.e2e.teleport('courtyard', 0, 0);
  h.step(3);
  h.press(INTERACT, 3);
  h.step(3);
  assert.notEqual(h.pk.snap().modalMode, 'shrine');
  assert.equal(h.hud('showShrineOffer').length, 0);
});

test('Shrine::respec at a shrine refunds minus the fee and weakens the knight at once', async () => {
  const h = await boot();
  const base = h.pk.snap().player.maxHp;
  h.e2e.teleport('courtyard', SHRINE.x, SHRINE.z);
  h.step(5);
  await h.clearScreens();
  h.press(INTERACT, 3);
  h.step(3);
  assert.equal(h.pk.snap().modalMode, 'shrine', 'a respec offer opens');
  const offers = h.hud('showShrineOffer');
  assert.equal(offers.length, 1);
  const options = offers[0].args[0];
  assert.equal(options.length, 2, 'respec, or leave');
  assert.match(options[0].desc, /67/, 'the offer says what comes back');
  assert.match(options[0].desc, /8/, 'and what the fee is');

  h.game.pickModal(1); // leave
  h.step(2);
  assert.equal(h.pk.snap().modalMode, 'none');
  assert.deepEqual(meta(h).skills, ['iron.vitality-1', 'iron.vitality-2'], 'declining changes nothing');
  assert.equal(h.pk.snap().player.maxHp, base);

  h.step(100); // let the shrine cool down
  h.e2e.teleport('courtyard', SHRINE.x, SHRINE.z);
  h.step(5);
  h.press(INTERACT, 3);
  h.step(3);
  assert.equal(h.pk.snap().modalMode, 'shrine');
  h.game.pickModal(0); // respec
  h.step(2);
  assert.equal(h.pk.snap().modalMode, 'none');
  assert.deepEqual(meta(h).skills, [], 'the tree is empty');
  assert.equal(meta(h).shards, 100 + 67, 'the refund comes back as skill points, minus the fee');
  assert.equal(h.pk.snap().player.maxHp, base - 2, 'the lost Max HP is gone at once');
  assert.ok(h.pk.snap().player.hp <= h.pk.snap().player.maxHp);
});

test('Shrine::a respec with nothing owned says so and moves no points', async () => {
  const storage = { [META_KEY]: JSON.stringify({ ...defaultMeta(), shards: 10, skills: [] }) };
  const h = await bootGame({ storage });
  h.game.startRun('R3-SHRINE-EMPTY');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('courtyard', SHRINE.x, SHRINE.z);
  h.step(5);
  await h.clearScreens();
  h.press(INTERACT, 3);
  h.step(3);
  assert.equal(h.pk.snap().modalMode, 'shrine');
  const options = h.hud('showShrineOffer')[0].args[0];
  assert.match(options[0].desc, /nothing to respec/i);
  h.game.pickModal(0);
  h.step(2);
  assert.equal(meta(h).shards, 10, 'no points move when nothing is owned');
});

test('Shrine::a respec in the middle of an adventure never changes the oath (archetype)', async () => {
  const storage = {
    [META_KEY]: JSON.stringify({ ...defaultMeta(), shards: 100, skills: ['iron.vitality-1'] }),
    pixel_knight_neon_setup_v1: JSON.stringify({ oath: 'glass', modifiers: [] }),
  };
  const h = await bootGame({ storage });
  h.game.startRun('R3-SHRINE-OATH');
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport('courtyard', SHRINE.x, SHRINE.z);
  h.step(5);
  await h.clearScreens();
  h.press(INTERACT, 3);
  h.step(3);
  assert.equal(h.pk.snap().modalMode, 'shrine');
  h.game.pickModal(0); // respec
  h.step(2);
  assert.deepEqual(meta(h).skills, [], 'the respec happened');
  assert.equal(JSON.parse(h.env.storage.getItem('pixel_knight_neon_setup_v1')).oath, 'glass', 'the saved oath is untouched');
  assert.ok(!('archetype' in meta(h)), 'no archetype is written to the profile by a respec');
});
