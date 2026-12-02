// Approved test (coordinator, modularity slice S1). Run:
//   node --experimental-strip-types --test tests/pk-mod-types.test.mjs
// Shared types and input actions move to engine-neutral core modules; old modules re-export them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typecheck, moduleGraph, unionOrder } from './harness/typeprobe.mjs';

const B = await import('../scripts/check-boundaries.mjs');
const ROOT = new URL('..', import.meta.url).pathname;

const UNIONS = [
  ['RoomKind', ['courtyard', 'crypt', 'forge', 'puzzle', 'sanctuary', 'elite', 'boss', 'well']],
  ['QualityTier', ['low', 'medium', 'high', 'ultra']],
  ['Grade', ['hd2d', 'pixel', 'crt', 'clean']],
  ['TouchAction', ['attack', 'heavy', 'dodge', 'spin', 'javelin', 'riposte', 'pause']],
];
const SAME = 'type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;';

// Behaviour (O2: checked with the TypeScript compiler, not by matching source text): each
// shared union is exported by core/types.ts with exactly the same members (a compiler probe
// proves type equality, and one with a member missing fails); the member order is read from
// the compiler's parse of the declaration; core/types.ts pulls in no other module.
test('Types::test_core_types_module_owns_shared_unions', () => {
  const lit = (ms) => ms.map((m) => JSON.stringify(m)).join(' | ');
  const probe = (cases) => [
    "import type { " + cases.map(([n]) => n).join(', ') + " } from '../../src/core/types.ts';",
    SAME,
    ...cases.map(([n, ms]) => 'export const ok' + n + ': Same<' + n + ', ' + lit(ms) + '> = true;'),
    '',
  ].join('\n');
  assert.deepEqual(typecheck({ roots: [], extra: { 'tests/harness/probe-types.ts': probe(UNIONS) } }), [], 'core/types.ts defines the shared unions');
  assert.ok(typecheck({ roots: [], extra: { 'tests/harness/probe-types.ts': probe([['Grade', ['hd2d', 'pixel', 'crt']]]) } }).length > 0, 'the probe rejects a changed union');
  const order = unionOrder('src/core/types.ts');
  for (const [name, members] of UNIONS) assert.deepEqual(order[name], members, name + ' keeps the same members in the same order');
  assert.deepEqual(moduleGraph('src/core/types.ts'), { files: ['core/types.ts'], packages: [] }, 'core/types.ts imports nothing');
});

test('Types::test_core_actions_module_is_pure_and_unchanged', async () => {
  const A = await import('../src/core/actions.ts');
  assert.deepEqual([...A.ACTIONS], ['attack', 'heavy', 'dodge', 'spin', 'javelin', 'swap', 'riposte', 'grapple', 'map', 'pause', 'confirm']);
  assert.equal(A.ACTION_LABEL.swap, 'Swap weapon');
  assert.equal(A.ACTION_LABEL.attack, 'Light attack');
  const d = A.defaultBinds();
  assert.equal(d.keys.attack, 'KeyJ');
  assert.equal(d.keys.dodge, 'Space');
  assert.equal(d.pads.attack, 7);
  assert.equal(d.pads.pause, 9);
  assert.notEqual(A.defaultBinds(), d, 'defaultBinds returns a fresh object');
  assert.equal(typeof A.actionGlyph, 'function', 'actionGlyph lives with the actions');
});

// Behaviour: the old modules hand out the very same names. pad.ts exports the same ACTIONS
// array object as core/actions; a compiler probe proves pad.ts's Action and Binds, rooms.ts
// RoomKind, particles.ts QualityTier, post.ts Grade and input.ts TouchAction are the core types.
test('Types::test_old_modules_still_export_the_same_names', async () => {
  const PD = await import('../src/pad.ts');
  const A = await import('../src/core/actions.ts');
  assert.equal(PD.ACTIONS, A.ACTIONS, 'pad.ts re-exports ACTIONS');
  const pairs = [['pad', 'Action', 'actions'], ['pad', 'Binds', 'actions'], ['rooms', 'RoomKind', 'types'], ['particles', 'QualityTier', 'types'], ['post', 'Grade', 'types'], ['input', 'TouchAction', 'types']];
  const probe = [
    SAME,
    ...pairs.flatMap(([mod, n, core], i) => [
      "import type { " + n + " as Old" + i + " } from '../../src/" + mod + ".ts';",
      "import type { " + n + " as New" + i + " } from '../../src/core/" + core + ".ts';",
      'export const same' + i + ': Same<Old' + i + ', New' + i + '> = true;',
    ]),
    '',
  ].join('\n');
  assert.deepEqual(typecheck({ roots: [], extra: { 'tests/harness/probe-reexports.ts': probe } }), [], 'old modules re-export the core types');
});

test('Types::test_boundary_debt_for_shared_types_is_gone', () => {
  const found = B.scan(ROOT).found.map((v) => v.replace(/ \([^)]*\)$/, ''));
  for (const d of ['region.ts -> rooms.ts', 'meta.ts -> particles.ts', 'hud.ts -> particles.ts', 'hud.ts -> post.ts', 'hud.ts -> pad.ts', 'hud.ts -> input.ts']) {
    assert.ok(!found.includes(d), 'no longer happens: ' + d);
  }
});
