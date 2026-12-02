// Approved test (coordinator, modularity slice S7b). Run:
//   node --experimental-strip-types --test tests/pk-mod-inputport.test.mjs
// The game reads input through an engine-neutral InputSource port; a null source runs headless.
// O2: behaviour, not source text. Member use comes from a real headless playthrough
// (tests/harness/), port coverage is proven by the TypeScript compiler with Input declared
// as exactly InputSource, and port purity comes from the layer-boundary checker.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { playthrough } from './harness/playthrough.mjs';
import { typecheck } from './harness/typeprobe.mjs';
import { INPUT_AS_PORT } from './harness/ports.mjs';
import { harnessImport } from './harness/game.mjs';

const P = await import('../src/ports/input.ts');
const B = await import('../scripts/check-boundaries.mjs');
const ROOT = new URL('..', import.meta.url).pathname;
// Diagnostics outside the port file itself, i.e. at the game's use sites.
const onGame = (errors) => errors.filter((e) => !e.startsWith('src/ports/'));
const usedMembers = (h) => [...new Set(h.names('input').filter((n) => n.startsWith('Input#')).map((n) => n.slice(6)))].sort();

// Behaviour: every Input member the game touches during play is on the port, the whole game
// builds against InputSource alone (so no use site needs more), the edge record type the
// game consumes is the port's Buttons, and the port file stays pure per the boundary checker.
test('InputPort::test_port_lists_every_member_the_game_uses', async () => {
  const h = await playthrough();
  const used = usedMembers(h);
  assert.ok(used.length >= 16, 'a run reads at least 16 input members: ' + used.join(','));
  const s = P.createNullInput();
  for (const m of used) assert.ok(m in s, 'InputSource declares ' + m);
  assert.deepEqual(typecheck({ replace: INPUT_AS_PORT }), [], 'the game builds against InputSource alone');
  const port = readFileSync(new URL('../src/ports/input.ts', import.meta.url), 'utf8');
  const dropped = port.replace(/^\s*wish\(\):[^\n]*\n/m, '');
  assert.notEqual(dropped, port);
  assert.ok(onGame(typecheck({ replace: { ...INPUT_AS_PORT, 'src/ports/input.ts': dropped } })).some((e) => /wish/.test(e)), 'a missing member fails the build');
  assert.equal(B.layerOf('ports/input.ts'), 'ports');
  assert.ok(B.PURE.has('ports') && !B.ALLOWED.ports.includes('platform'), 'ports may not import the platform layer or three.js');
  assert.deepEqual(B.scan(ROOT).found.filter((v) => v.includes('ports/input')), [], 'port does not depend on an implementation');
});

// Behaviour: the headless null source is idle and offers every member the game uses.
test('InputPort::test_null_source_is_idle', async () => {
  const h = await playthrough();
  const s = P.createNullInput();
  const e = s.edges();
  assert.ok(Object.keys(e).length >= 15);
  assert.ok(Object.values(e).every((v) => v === false), 'no buttons pressed');
  assert.equal(s.actionDown('attack'), false);
  assert.doesNotThrow(() => { s.endFrame(); s.clearHeld(); });
  for (const m of usedMembers(h)) assert.ok(m in s, 'null source has ' + m);
});

// Behaviour: the browser Input can stand in for the port. A live Input has every port member
// and produces the same edge record as the port, the compiler accepts it as InputSource, and
// input.ts hands out the port's own Buttons type.
test('InputPort::test_browser_input_implements_the_port', async () => {
  const h = await playthrough();
  const { Input } = await harnessImport('../../src/input.ts');
  const live = new Input();
  const s = P.createNullInput();
  for (const m of Object.keys(s)) assert.ok(m in live, 'Input has ' + m);
  assert.deepEqual(Object.keys(live.edges()).sort(), Object.keys(s.edges()).sort(), 'Input edges are the port Buttons record');
  assert.ok(h.count('new Input', 'input') > 0, 'the game reads a browser Input');
  const probe = [
    "import type { InputSource, Buttons as PortButtons } from '../../src/ports/input.ts';",
    "import { Input, type Buttons } from '../../src/input.ts';",
    'export const src: InputSource = new Input();',
    'type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;',
    'export const same: Same<Buttons, PortButtons> = true;',
    '',
  ].join('\n');
  assert.deepEqual(typecheck({ roots: [], extra: { 'tests/harness/probe-input.ts': probe } }), [], 'Input is an InputSource and re-exports Buttons');
});
