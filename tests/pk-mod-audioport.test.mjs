// Approved test (coordinator, modularity slice S7a). Run:
//   node --experimental-strip-types --test tests/pk-mod-audioport.test.mjs
// The game talks to sound through an engine-neutral AudioCues port; a null sink runs headless.
// O2: behaviour, not source text. The cues come from a real headless playthrough
// (tests/harness/), port coverage is proven by the TypeScript compiler with AudioBus
// declared as exactly AudioCues, and port purity comes from the layer-boundary checker.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { playthrough } from './harness/playthrough.mjs';
import { typecheck } from './harness/typeprobe.mjs';
import { AUDIO_AS_PORT } from './harness/ports.mjs';
import { harnessImport } from './harness/game.mjs';

const P = await import('../src/ports/audio.ts');
const B = await import('../scripts/check-boundaries.mjs');
const ROOT = new URL('..', import.meta.url).pathname;
const SINK = Object.keys(P.createNullAudio()).sort();
// Diagnostics outside the port file itself, i.e. at the game's use sites.
const onGame = (errors) => errors.filter((e) => !e.startsWith('src/ports/'));

// Behaviour: every cue the game sends during play is part of the port, and the compiler
// confirms the whole game builds against the port alone (AudioBus replaced by AudioCues),
// so no call site uses a cue the port lacks. The port file stays pure (no imports of
// three.js or the Web Audio adapter) per the boundary checker.
test('AudioPort::test_port_lists_every_cue_the_game_calls', async () => {
  const h = await playthrough();
  const used = h.names('audio');
  assert.ok(used.length >= 30, 'a run calls at least 30 distinct audio cues: ' + used.length);
  for (const m of used) assert.ok(SINK.includes(m), 'AudioCues declares ' + m);
  assert.deepEqual(typecheck({ replace: AUDIO_AS_PORT }), [], 'the game builds against AudioCues alone');
  // The probe is not vacuous: dropping a cue the game calls from the port is caught.
  const port = readFileSync(new URL('../src/ports/audio.ts', import.meta.url), 'utf8');
  const dropped = port.replace(/^\s*swing\([^)]*\):\s*void;\s*$/m, '');
  assert.notEqual(dropped, port);
  assert.ok(onGame(typecheck({ replace: { ...AUDIO_AS_PORT, 'src/ports/audio.ts': dropped } })).some((e) => /swing/.test(e)), 'a missing cue fails the build');
  assert.equal(B.layerOf('ports/audio.ts'), 'ports');
  assert.ok(B.PURE.has('ports') && !B.ALLOWED.ports.includes('platform'), 'ports may not import the platform layer or three.js');
  assert.deepEqual(B.scan(ROOT).found.filter((v) => v.includes('ports/audio')), [], 'port does not depend on an implementation');
});

// Behaviour: the headless null sink takes every cue the game sends, silently.
test('AudioPort::test_null_sink_accepts_every_cue_silently', async () => {
  const h = await playthrough();
  const sink = P.createNullAudio();
  for (const m of h.names('audio')) {
    assert.equal(typeof sink[m], 'function', 'null sink has ' + m);
    assert.doesNotThrow(() => sink[m]('x', 1, true));
  }
  for (const m of SINK) assert.doesNotThrow(() => sink[m]('x', 1, true), 'null sink ' + m);
});

// Behaviour: the Web Audio bus can stand in for the port. It offers every AudioCues member as
// a callable cue (safe before the device starts), and the compiler accepts it as AudioCues.
test('AudioPort::test_web_audio_bus_implements_the_port', async () => {
  const { AudioBus } = await harnessImport('../../src/audio.ts');
  const bus = new AudioBus();
  for (const m of SINK) {
    assert.equal(typeof bus[m], 'function', 'AudioBus has ' + m);
    assert.doesNotThrow(() => bus[m](m === 'stinger' ? 'clear' : m === 'setArea' ? 'courtyard' : 0.5), 'AudioBus.' + m + ' before unlock');
  }
  const probe = "import type { AudioCues } from '../../src/ports/audio.ts';\nimport { AudioBus } from '../../src/audio.ts';\nexport const bus: AudioCues = new AudioBus();\n";
  assert.deepEqual(typecheck({ roots: [], extra: { 'tests/harness/probe-audio.ts': probe } }), [], 'AudioBus is assignable to AudioCues');
});
