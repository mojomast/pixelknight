// Card #144 RENDER-FIRSTFRAME-HW: a real-GPU run of the render matrix. Run:
//   node --test tests/pk-144-render-hw.test.mjs
//
// The matrix's default Chrome flags force SwiftShader (`--use-angle=swiftshader`,
// `--use-webgpu-adapter=swiftshader`), so running it on a GPU machine still measured software.
// `--hardware` uses CHROME_FLAGS_HARDWARE, which must not name SwiftShader, and `npm run render:hw`
// is the one command the owner runs. Mutation that turns this red: add '--use-angle=swiftshader'
// to CHROME_FLAGS_HARDWARE in scripts/cdp.mjs, or drop `flags: chromeFlags` from run.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHROME_FLAGS, CHROME_FLAGS_HARDWARE, defaultChrome } from '../scripts/cdp.mjs';

test('RenderHw::test_hardware_flags_do_not_force_swiftshader', () => {
  assert.ok(CHROME_FLAGS_HARDWARE.length > 0);
  assert.deepEqual(CHROME_FLAGS_HARDWARE.filter((flag) => /swiftshader/i.test(flag)), [], 'no SwiftShader flag in the hardware set');
  assert.ok(CHROME_FLAGS_HARDWARE.includes('--enable-unsafe-webgpu'), 'WebGPU stays enabled');
  assert.ok(CHROME_FLAGS.includes('--use-angle=swiftshader'), 'the default (CI) set is unchanged and still software');
});

test('RenderHw::test_run_uses_hardware_flags_and_prints_summary', () => {
  const run = readFileSync(new URL('../scripts/render-matrix/run.mjs', import.meta.url), 'utf8');
  assert.match(run, /hardware \? CHROME_FLAGS_HARDWARE : CHROME_FLAGS/);
  assert.match(run, /flags: chromeFlags/);
  assert.match(run, /FIRSTFRAME-HW class=/);
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts['render:hw'], 'node scripts/render-matrix/run.mjs --hardware --frames 30');
});

test('RenderHw::test_default_chrome_lookup', () => {
  assert.equal(defaultChrome({ env: { PK_CHROME: 'x/chrome' }, platform: 'linux', exists: () => false }), 'x/chrome');
  const win = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  assert.equal(defaultChrome({ env: { ProgramFiles: 'C:\\Program Files' }, platform: 'win32', exists: (p) => p === win }), win);
  assert.equal(defaultChrome({ env: {}, platform: 'win32', exists: () => false }), 'google-chrome');
  assert.equal(defaultChrome({ env: {}, platform: 'linux', exists: () => true }), 'google-chrome');
});
