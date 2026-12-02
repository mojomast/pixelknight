// R3 (#30) slice 2: the skill tree on the title's Sanctuary tab. Owner answers 2026-12-02: the tree is
// large (24 nodes); skill points are the banked profile currency; respec is only at a shrine, so the title
// has NO respec button. Own file because bootApp imports src/main.ts once per process.
// Run: node --experimental-strip-types --test tests/pk-r3-treeui.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp } from './harness/game.mjs';
import { SKILL_TREE } from '../src/build.ts';
import { defaultMeta } from '../src/meta.ts';

const META_KEY = 'pixel_knight_neon_meta_v1';

test('TreeUI::the sanctuary tab shows the whole tree and spends banked skill points', async () => {
  const storage = { [META_KEY]: JSON.stringify({ ...defaultMeta(), shards: 200 }) };
  const h = await bootApp({ storage });
  const doc = h.env.document;
  const node = (id) => [...doc.querySelectorAll('.skill-node')].find((n) => n.getAttribute('data-skill') === id);

  assert.equal(doc.querySelectorAll('.skill-node').length, 24, 'every node of the 24-node tree is shown');
  assert.equal(doc.querySelectorAll('.skill-branch').length, 4, 'four branches');
  assert.ok(h.byId('skill-tree') !== null, 'inside #skill-tree');
  assert.equal(h.byId('meta-shards').textContent, '200 skill points', 'the banked balance is skill points');
  assert.ok(!/ember shards/i.test(doc.documentElement.textContent), 'no "Ember Shards" left on the title');
  for (const n of SKILL_TREE) {
    const el = node(n.id);
    assert.ok(el, n.id + ' is shown');
    assert.ok(el.textContent.includes(n.name) && el.textContent.includes(String(n.cost)), n.id + ' shows its name and cost');
    assert.equal(el.tagName.toLowerCase(), 'button');
    assert.ok(el.classList.contains('pad-target'), n.id + ' is reachable with the pad');
  }
  assert.equal(node('iron.vitality-1').disabled, false, 'a first rank you can afford is buyable');
  assert.equal(node('iron.vitality-2').disabled, true, 'a locked node is disabled');
  assert.equal(node('vow.steady-1').disabled, true, 'a node gated to another archetype is disabled');
  assert.match(h.byId('skill-archetype').textContent, /Unbound/);
  assert.match(h.byId('skill-archetype').textContent, /between adventures/);
  assert.equal(h.byId('respec-btn'), null, 'respec is only at a shrine, never on the title');

  node('iron.vitality-1').click();
  h.step(2);
  assert.equal(h.byId('meta-shards').textContent, '175 skill points', 'buying spends the banked balance');
  assert.ok(node('iron.vitality-1').classList.contains('owned'), 'the bought node is marked owned');
  assert.equal(node('iron.vitality-1').disabled, true, 'and cannot be bought twice');
  assert.equal(node('iron.vitality-2').disabled, false, 'the next rank unlocks');
  assert.deepEqual(JSON.parse(h.env.storage.getItem(META_KEY)).skills, ['iron.vitality-1'], 'and it is saved');
  const { readFileSync } = await import('node:fs');
  assert.ok(!/buyMetaUpgrade/.test(readFileSync(new URL('../src/game.ts', import.meta.url), 'utf8')), 'the old meta shop entry point is gone');
});

test('TreeUI::the results card names the banked currency (wording)', async () => {
  const { readFileSync } = await import('node:fs');
  const hud = readFileSync(new URL('../src/hud.ts', import.meta.url), 'utf8');
  assert.ok(!/Ember Shards/.test(hud), 'src/hud.ts no longer says "Ember Shards"');
  assert.match(hud, /banked as skill points/, 'the results card says leftover shards are banked as skill points');
});
