// Card #162 (approved tests, Board Runner): the live phone-tier HUD check runs from `npm test` whenever a
// browser is available. Kyle (2026-12-06 13:11 ET): "run it from npm test when a browser is available, no
// workflow changes". With no browser (or no display to give it WebGL) the test skips cleanly with one clear log
// line; it never fails just because no browser exists.
// Run: node --experimental-strip-types --test tests/pk-162-hud-live.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { HUD_LIVE_PROGRESS, HUD_LIVE_SKIP_PREFIX, HUD_LIVE_TIMEOUT_S, hudLivePlan, runHudLive, runProcess } from '../scripts/hud-live-gate.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const onPath = (map) => (name) => map[name] ?? null;

test('HudLiveGate::test_no_browser_skips_with_a_clear_reason', () => {
  const plan = hudLivePlan({ env: { DISPLAY: ':0' }, platform: 'linux', which: onPath({}) });
  assert.equal(plan.run, false);
  assert.ok(plan.reason.startsWith(HUD_LIVE_SKIP_PREFIX), plan.reason);
  assert.match(plan.reason, /no browser/i);
  assert.equal(HUD_LIVE_SKIP_PREFIX, 'check:hud-live skipped:');
});

test('HudLiveGate::test_pk_chrome_wins_then_the_usual_names', () => {
  const both = onPath({ '/opt/chrome/chrome': '/opt/chrome/chrome', 'google-chrome': '/usr/bin/google-chrome' });
  assert.equal(hudLivePlan({ env: { PK_CHROME: '/opt/chrome/chrome', DISPLAY: ':0' }, platform: 'linux', which: both }).browser, '/opt/chrome/chrome');
  assert.equal(hudLivePlan({ env: { DISPLAY: ':0' }, platform: 'linux', which: both }).browser, '/usr/bin/google-chrome');
  // A PK_CHROME that does not resolve falls back to the usual names.
  assert.equal(hudLivePlan({ env: { PK_CHROME: '/nope', DISPLAY: ':0' }, platform: 'linux', which: both }).browser, '/usr/bin/google-chrome');
  for (const name of ['google-chrome-stable', 'chromium', 'chromium-browser']) {
    const plan = hudLivePlan({ env: { DISPLAY: ':0' }, platform: 'linux', which: onPath({ [name]: '/usr/bin/' + name }) });
    assert.equal(plan.run, true, name);
    assert.equal(plan.browser, '/usr/bin/' + name);
  }
});

test('HudLiveGate::test_headless_linux_uses_xvfb_or_skips', () => {
  const chrome = { 'google-chrome': '/usr/bin/google-chrome' };
  const withX = hudLivePlan({ env: {}, platform: 'linux', which: onPath({ ...chrome, 'xvfb-run': '/usr/bin/xvfb-run' }) });
  assert.equal(withX.run, true);
  assert.deepEqual(withX.wrap, ['/usr/bin/xvfb-run', '-a']);
  // A set DISPLAY is not trusted when xvfb-run exists: a display without GL fails the check (card #162 bee run), xvfb always has WebGL.
  const display = hudLivePlan({ env: { DISPLAY: ':1' }, platform: 'linux', which: onPath({ ...chrome, 'xvfb-run': '/usr/bin/xvfb-run' }) });
  assert.deepEqual(display.wrap, ['/usr/bin/xvfb-run', '-a']);
  // With no xvfb-run, an ambient DISPLAY is used as is.
  const bare = hudLivePlan({ env: { DISPLAY: ':1' }, platform: 'linux', which: onPath(chrome) });
  assert.equal(bare.run, true);
  assert.deepEqual(bare.wrap, []);
  const none = hudLivePlan({ env: {}, platform: 'linux', which: onPath(chrome) });
  assert.equal(none.run, false);
  assert.ok(none.reason.startsWith(HUD_LIVE_SKIP_PREFIX));
  assert.match(none.reason, /xvfb/i);
  // macOS and Windows always have a display.
  assert.deepEqual(hudLivePlan({ env: {}, platform: 'darwin', which: onPath(chrome) }).wrap, []);
  assert.deepEqual(hudLivePlan({ env: {}, platform: 'win32', which: onPath(chrome) }).wrap, []);
});

test('HudLiveGate::test_no_workflow_changes', () => {
  // Owner rule for this card: the gate lives in npm test, not in CI workflows.
  assert.deepEqual(readdirSync(resolve(root, '.github/workflows')).sort(), ['deploy.yml']);
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['check:hud-live'], 'node --experimental-strip-types --no-warnings scripts/hud-live-check.mjs');
  assert.equal(pkg.scripts.test, 'node --experimental-strip-types --test tests/*.test.mjs');
});

test('HudLiveGate::test_live_hud_check_passes_when_a_browser_is_available', { timeout: 1_500_000 }, async (t) => {
  const plan = hudLivePlan();
  if (!plan.run) {
    console.log(plan.reason);
    t.skip(plan.reason);
    return;
  }
  console.log(`check:hud-live running with ${plan.browser}${plan.wrap.length ? ' under ' + plan.wrap.join(' ') : ''}`);
  const res = await runHudLive(plan, { cwd: root });
  if (res.status !== 0) console.log(res.output.slice(-6000));
  assert.equal(res.build, 0, 'vite build for the live check');
  assert.equal(res.status, 0, 'check:hud-live exit code');
  assert.match(res.output, /ok: no HUD overlaps/);
});

// Card #162 rework (frank bounced the first version: npm test could hang). The wrapper must kill the whole
// process tree on a timeout and leave nothing alive that keeps the test process running.
test('HudLiveGate::test_opt_out_skips_with_its_reason', () => {
  const plan = hudLivePlan({ env: { PK_HUD_LIVE: '0', DISPLAY: ':0' }, platform: 'linux', which: onPath({ 'google-chrome': '/usr/bin/google-chrome' }) });
  assert.equal(plan.run, false);
  assert.equal(plan.reason, 'check:hud-live skipped: disabled by PK_HUD_LIVE=0');
});

test('HudLiveGate::test_timeout_kills_the_whole_process_tree', { skip: process.platform === 'win32' ? 'posix process groups' : false, timeout: 30_000 }, async () => {
  const t0 = Date.now();
  // A child that starts a grandchild (like xvfb-run -> node -> Chrome) and then blocks.
  const res = await runProcess('sh', ['-c', 'sleep 60 & echo "GRANDCHILD $!"; sleep 60'], { cwd: root, env: process.env, timeoutMs: 1500 });
  assert.equal(res.code, 124);
  assert.equal(res.timedOut, true);
  assert.ok(Date.now() - t0 < 10_000, 'returns at the timeout, not when the tree exits');
  const pid = Number(/GRANDCHILD (\d+)/.exec(res.output)?.[1]);
  assert.ok(pid > 0, res.output);
  await new Promise((r) => setTimeout(r, 300));
  assert.throws(() => process.kill(pid, 0), /ESRCH/, 'the grandchild is dead too');
  assert.match(res.output, /killed the process tree after 2s \(timeout\)/);
});

test('HudLiveGate::test_normal_exit_passes_progress_lines_through', { timeout: 30_000 }, async () => {
  const seen = [];
  const res = await runProcess(process.execPath, ['-e', "console.log('HUD STEP 0.1s 360x640 courtyard'); console.log('noise'); console.log('HUD ok: done')"], { cwd: root, env: process.env, timeoutMs: 20_000, onLine: (l) => { if (HUD_LIVE_PROGRESS.test(l)) seen.push(l); } });
  assert.equal(res.code, 0);
  assert.deepEqual(seen, ['HUD STEP 0.1s 360x640 courtyard', 'HUD ok: done']);
});

test('HudLiveGate::test_the_check_script_bounds_itself_and_cleans_up', () => {
  const src = readFileSync(resolve(root, 'scripts/hud-live-check.mjs'), 'utf8');
  assert.equal(HUD_LIVE_TIMEOUT_S, 900);
  assert.match(src, /PK_HUD_TIMEOUT_S/, 'hard limit');
  assert.match(src, /process\.exit\(124\)/, 'times out with 124');
  for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) assert.ok(src.includes(`'${sig}'`), sig + ' handler');
  assert.match(src, /process\.on\('exit', cleanup\)/);
  assert.match(src, /process\.kill\(-c\.proc\.pid, 'SIGKILL'\)/, 'kills Chrome process groups');
  assert.match(src, /process\.kill\(-vite\.pid, 'SIGKILL'\)/, 'kills the vite preview group');
  assert.match(src, /detached: process\.platform !== 'win32'/, 'vite in its own group');
  assert.match(src, /step\(`\$\{at\} courtyard`\)/, 'per-viewport progress');
  assert.match(src, /log\('VIEWPORT', at/);
  // No CDP call without a bound: raw sends go through withTimeout.
  for (const m of src.matchAll(/\.s\.send\(/g)) {
    const line = src.slice(src.lastIndexOf('\n', m.index) + 1, src.indexOf('\n', m.index));
    assert.match(line, /withTimeout\(/, 'unbounded CDP send: ' + line.trim().slice(0, 120));
  }
});
