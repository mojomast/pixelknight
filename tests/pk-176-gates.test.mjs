// Card #176 (GATES-CMD): `npm run gates` is one command for the whole merge gate. These tests pin the step list, the
// stop-at-first-failure rule, the per-step timeout (a hung step is killed and fails the run) and the pasted summary.
// Run: node --experimental-strip-types --test tests/pk-176-gates.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { defaultSteps, runGates, summaryBlock } from '../scripts/gates.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const node = process.execPath;
const stub = (name, code, extra = {}) => ({ name, cmd: [node, '-e', `console.log('${name} out'); process.exit(${code})`], again: `stub ${name}`, timeoutS: 20, summarize: (o) => o.trim(), ...extra });
const quiet = () => {};

test('Gates::test_step_order_and_commands', () => {
  const env = { npm_execpath: '/x/npm-cli.js' };
  const steps = defaultSteps({ env, which: (n) => (n === 'gitleaks' ? '/usr/bin/gitleaks' : null) });
  assert.deepEqual(steps.map((s) => s.name), ['test', 'test:live', 'typecheck', 'build', 'boundaries', 'links', 'inventory', 'gitleaks']);
  const by = Object.fromEntries(steps.map((s) => [s.name, s]));
  assert.deepEqual(by.test.cmd.slice(1), ['/x/npm-cli.js', 'test']);
  assert.deepEqual(by['test:live'].cmd.slice(1), ['/x/npm-cli.js', 'run', 'test:live']);
  assert.deepEqual(by.build.cmd.slice(1), ['/x/npm-cli.js', 'run', 'build', '--', '--base', '/pixelknight/']);
  assert.deepEqual(by.boundaries.cmd.slice(1), ['/x/npm-cli.js', 'run', 'check:boundaries']);
  assert.deepEqual(by.links.cmd.slice(1), ['docs/pixel-knight/check-links.mjs']);
  assert.deepEqual(by.inventory.cmd.slice(1), ['scripts/pk-inventory-game.mjs', '--check']);
  assert.equal(by.gitleaks.cmd[0], '/usr/bin/gitleaks');
  for (const s of steps) assert.ok(s.timeoutS > 0 && s.timeoutS <= 2000, `${s.name} has a timeout`);
  // The names match what the package scripts really run.
  const pkg = JSON.parse(read('package.json'));
  for (const k of ['test', 'test:live', 'typecheck', 'build', 'check:boundaries']) assert.ok(pkg.scripts[k], k);
  assert.equal(pkg.scripts.gates, 'node scripts/gates.mjs');
});

test('Gates::test_gitleaks_only_when_on_path_and_live_can_be_skipped_by_flag', () => {
  const none = defaultSteps({ env: {}, which: () => null });
  assert.equal(none.at(-1).name, 'gitleaks');
  assert.match(none.at(-1).skip, /gitleaks is not on PATH/);
  const nolive = defaultSteps({ live: false, env: {}, which: () => null });
  assert.match(nolive.find((s) => s.name === 'test:live').skip, /--no-live/);
});

test('Gates::test_all_pass_prints_every_count_and_exits_ok', async () => {
  const res = await runGates([stub('a', 0), stub('b', 0), { name: 'c', skip: 'skipped: not installed' }], { log: quiet });
  assert.equal(res.ok, true);
  assert.deepEqual(res.results.map((r) => r.status), ['pass', 'pass', 'skip']);
  const block = summaryBlock(res, { head: 'x @ abc1234', node: 'v0' });
  assert.match(block, /^npm run gates: PASS \(x @ abc1234, node v0\)/);
  assert.match(block, /pass\s+a\s+[\d.]+s\s+a out/);
  assert.match(block, /skip\s+c\s+-\s+skipped: not installed/);
  assert.match(block, /total wall time/);
  assert.doesNotMatch(block, /FAILED STEP/);
});

test('Gates::test_a_broken_step_stops_the_run_and_names_itself_and_its_rerun_command', async () => {
  const ran = [];
  const track = (s) => ({ ...s, cmd: [node, '-e', `console.log('${s.name} ran')`] });
  const res = await runGates([track(stub('first', 0)), stub('second', 3, { again: 'npm run second' }), track(stub('third', 0))], { log: (l) => ran.push(l) });
  assert.equal(res.ok, false);
  assert.deepEqual(res.results.map((r) => `${r.name}:${r.status}`), ['first:pass', 'second:FAIL', 'third:not run']);
  assert.equal(ran.some((l) => l.includes('third: running')), false, 'the step after the failure never starts');
  const block = summaryBlock(res);
  assert.match(block, /^npm run gates: FAIL/);
  assert.match(block, /FAILED STEP: second\. Re-run it with: npm run second/);
  assert.match(block, /second out/, 'the failed step output tail is included');
});

test('Gates::test_a_hung_step_is_killed_by_its_timeout_and_fails_the_run', { skip: process.platform === 'win32' ? 'posix process groups' : false, timeout: 30_000 }, async () => {
  const t0 = Date.now();
  // A 30 s sleep stub that also starts a grandchild: the timeout must end both.
  const hang = { name: 'hang', cmd: ['sh', '-c', 'sleep 30 & echo "GRANDCHILD $!"; sleep 30'], again: 'sleep 30', timeoutS: 1.5, summarize: () => '' };
  const res = await runGates([hang, stub('after', 0)], { log: quiet });
  assert.equal(res.ok, false);
  assert.ok(Date.now() - t0 < 15_000, 'returns at the timeout, not after the 30 s sleep');
  assert.equal(res.results[0].status, 'FAIL');
  assert.match(res.results[0].detail, /TIMED OUT after 1\.5s \(process tree killed\)/);
  assert.equal(res.results[1].status, 'not run');
  const pid = Number(/GRANDCHILD (\d+)/.exec(res.results[0].tail)?.[1]);
  assert.ok(pid > 0);
  await new Promise((r) => setTimeout(r, 300));
  assert.throws(() => process.kill(pid, 0), /ESRCH/, 'the grandchild died with it');
});

test('Gates::test_summaries_read_the_counts_the_individual_commands_print', () => {
  const steps = Object.fromEntries(defaultSteps({ env: {}, which: () => null }).map((s) => [s.name, s]));
  const testOut = 'ok\nℹ tests 853\nℹ suites 4\nℹ pass 850\nℹ fail 0\nℹ cancelled 0\nℹ skipped 3\nℹ todo 0\ntest budget ok: 300.0s of 480s (63%)\n';
  assert.equal(steps.test.summarize(testOut), 'tests 853, pass 850, fail 0, skipped 3; test budget ok: 300.0s of 480s (63%)');
  assert.match(steps['test:live'].summarize('ℹ tests 1\nℹ pass 1\nℹ fail 0\nℹ skipped 0\nHUD ok: no HUD overlaps (400.1s)\n'), /HUD ok: no HUD overlaps \(400\.1s\)$/);
  assert.match(steps['test:live'].summarize('check:hud-live skipped: no browser found\nℹ tests 1\nℹ pass 0\nℹ fail 0\nℹ skipped 1\n'), /check:hud-live skipped: no browser found$/);
  assert.equal(steps.build.summarize('✓ built in 3.21s\n'), 'vite build built in 3.21s, --base /pixelknight/');
  assert.equal(steps.boundaries.summarize('165 files, 0 known debt, 0 violations, 0 unclassified, 0 stale\n'), '165 files, 0 known debt, 0 violations, 0 unclassified, 0 stale');
  assert.equal(steps.links.summarize('check-links: ok, 301 unique paths exist\n'), 'ok, 301 unique paths exist');
  assert.equal(steps.inventory.summarize('game-inventory: up to date (292 rows)\n'), 'up to date (292 rows)');
});

test('Gates::test_agents_md_names_the_command_and_keeps_the_manual_list', () => {
  const agents = read('AGENTS.md');
  assert.match(agents, /npm run gates/);
  // The manual list stays as the fallback for when the script itself is broken.
  for (const c of ['npm test', 'npm run test:live', 'npm run typecheck', 'npm run build', 'npm run check:boundaries', 'check-links.mjs', 'pk-inventory-game.mjs --check']) {
    assert.ok(agents.includes(c), `AGENTS.md still lists ${c}`);
  }
  assert.deepEqual(readdirSync(resolve(root, '.github/workflows')).sort(), ['deploy.yml'], 'no workflow changes');
});
