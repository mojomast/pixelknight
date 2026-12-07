// Card #177 (TEST-BUDGET): npm test has a time budget that is enforced by code, the live-browser tests live in
// tests/live (npm run test:live), and the rule "a live test has a hard timeout and a clean skip" is checked here,
// not left to prose. Run: node --experimental-strip-types --test tests/pk-177-test-budget.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

import { DEFAULT_BUDGET_S, expandPatterns, judge, listTestFiles, readTiming, slowestTable } from '../scripts/run-tests.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const pkg = JSON.parse(read('package.json'));

// What launching a browser looks like in test code. A match in tests/*.test.mjs means a live check crept back into npm test.
const BROWSER_LAUNCH = /\brunHudLive\s*\(|\blaunchChrome\s*\(|--remote-debugging/;

test('TestBudget::test_npm_test_and_test_live_scripts', () => {
  assert.equal(pkg.scripts.test, 'node scripts/run-tests.mjs "tests/*.test.mjs"');
  assert.equal(pkg.scripts['test:live'], 'node scripts/run-tests.mjs "tests/live/*.test.mjs" --live');
  assert.deepEqual(readdirSync(resolve(root, '.github/workflows')).sort(), ['deploy.yml'], 'no workflow changes');
});

test('TestBudget::test_default_suite_has_no_browser_launch', () => {
  const files = listTestFiles('tests');
  assert.ok(files.length > 100, 'the default suite is still the whole of tests/*.test.mjs');
  assert.ok(files.every((f) => !f.includes('/live/')));
  for (const f of files) {
    if (f === 'tests/pk-177-test-budget.test.mjs') continue; // this file names the pattern
    assert.doesNotMatch(read(f), BROWSER_LAUNCH, `${f} launches a browser; move it to tests/live and run it with npm run test:live`);
  }
});

test('TestBudget::test_live_tests_have_a_hard_timeout_and_a_clean_skip', () => {
  const live = listTestFiles('tests/live');
  assert.ok(live.includes('tests/live/pk-162-hud-live-run.test.mjs'), 'the HUD live check moved here');
  for (const f of live) {
    const src = read(f);
    // Every test() that launches a browser carries its own timeout option and calls t.skip(<reason>) when it cannot run.
    for (const m of src.matchAll(/^test\((['"`])(.+?)\1,\s*(\{[^}]*\})?/gm)) {
      assert.match(m[3] ?? '', /timeout:\s*[\d_]+/, `${f}: "${m[2]}" needs a { timeout } option`);
    }
    assert.match(src, /t\.skip\(/, `${f}: needs a clean skip path`);
    assert.match(src, /console\.log\(plan\.reason\)|console\.log\([^)]*reason/, `${f}: the skip prints why`);
  }
  // And the thing it runs is itself bounded (see tests/pk-162-hud-live.test.mjs for the tree-kill proof).
  assert.match(read('scripts/hud-live-gate.mjs'), /HUD_LIVE_TIMEOUT_S = 900/);
});

test('TestBudget::test_pattern_expansion_matches_the_old_glob', () => {
  const files = expandPatterns(['tests/*.test.mjs']);
  const disk = readdirSync(resolve(root, 'tests')).filter((f) => f.endsWith('.test.mjs')).sort().map((f) => `tests/${f}`);
  assert.deepEqual(files, disk);
  assert.deepEqual(expandPatterns(['tests/live/*.test.mjs', 'tests/pk-x.test.mjs']), [...listTestFiles('tests/live'), 'tests/pk-x.test.mjs']);
});

test('TestBudget::test_judge_names_the_slowest_files_when_over_budget', () => {
  const files = [{ file: 'tests/a.test.mjs', ms: 90_000 }, { file: 'tests/b.test.mjs', ms: 5_000 }];
  assert.equal(DEFAULT_BUDGET_S, 480);
  const ok = judge({ elapsedS: 300, budgetS: 480, files });
  assert.equal(ok.ok, true);
  assert.match(ok.message, /300\.0s of 480s \(63%\)/);
  const over = judge({ elapsedS: 500, budgetS: 480, files });
  assert.equal(over.ok, false);
  assert.match(over.message, /TEST BUDGET EXCEEDED: the suite took 500\.0s, over the 480s budget/);
  assert.match(over.message, /1\s+90\.0s\s+tests\/a\.test\.mjs/);
  const killed = judge({ elapsedS: 961, budgetS: 480, files, timedOut: true, expected: ['tests/a.test.mjs', 'tests/stuck.test.mjs', 'tests/half.test.mjs'], reported: ['tests/a.test.mjs', 'tests/half.test.mjs'] });
  assert.equal(killed.ok, false);
  assert.match(killed.message, /killed at 961s.*hard limit of 2x/);
  assert.match(killed.message, /No test finished in \(1\): tests\/stuck\.test\.mjs/);
  assert.match(killed.message, /Not yet reported complete \(1\): tests\/half\.test\.mjs/);
  assert.match(slowestTable(files, 1), /a\.test\.mjs/);
  assert.doesNotMatch(slowestTable(files, 1), /b\.test\.mjs/);
});

test('TestBudget::test_budget_is_advisory_in_ci_so_it_cannot_block_the_deploy', { timeout: 60_000 }, () => {
  const files = [{ file: 'tests/a.test.mjs', ms: 90_000 }];
  const warn = judge({ elapsedS: 500, budgetS: 480, files, advisory: true });
  assert.equal(warn.ok, true);
  assert.match(warn.message, /TEST BUDGET WARNING \(advisory in CI, not failing\)/);
  assert.match(warn.message, /a\.test\.mjs/);
  const r = runner(3, { PK_FIXTURE_SLEEP_MS: '4000', CI: 'true' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /advisory in CI/);
  assert.match(r.stdout, /TEST BUDGET WARNING/);
});

const runner = (budget, env = {}) => {
  const e = { ...process.env, PK_TEST_BUDGET_S: String(budget), ...env };
  delete e.NODE_TEST_CONTEXT;
  if (!('CI' in env)) delete e.CI; // the machine running this test may itself be CI; the budget tests need it enforced
  return spawnSync(process.execPath, ['scripts/run-tests.mjs', 'tests/fixtures/budget/*.test.mjs'], { cwd: root, encoding: 'utf8', timeout: 60_000, env: e });
};

test('TestBudget::test_runner_fails_a_suite_over_budget_and_names_the_slow_file', { timeout: 60_000 }, () => {
  const r = runner(3, { PK_FIXTURE_SLEEP_MS: '4000' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /TEST BUDGET EXCEEDED: the suite took [\d.]+s, over the 3s budget/);
  assert.match(r.stdout, /slowest 10 test files/);
  assert.match(r.stdout, /tests\/fixtures\/budget\/slow\.test\.mjs/);
});

test('TestBudget::test_runner_passes_a_suite_inside_its_budget', { timeout: 60_000 }, () => {
  const r = runner(60, { PK_FIXTURE_SLEEP_MS: '10' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /test budget ok:/);
  assert.match(r.stdout, /ℹ tests 2/);
});

test('TestBudget::test_runner_kills_a_hung_suite_at_twice_the_budget', { timeout: 60_000, skip: process.platform === 'win32' ? 'posix process groups' : false }, () => {
  const t0 = Date.now();
  const r = runner(2, { PK_FIXTURE_SLEEP_MS: '300000' });
  assert.equal(r.status, 124, r.stdout + r.stderr);
  assert.ok(Date.now() - t0 < 30_000, 'returns at the hard limit, not when the hung test ends');
  assert.match(r.stdout, /TEST BUDGET EXCEEDED: killed at \d+s/);
  assert.match(r.stdout, /No test finished in \(1\): tests\/fixtures\/budget\/slow\.test\.mjs/);
});

test('TestBudget::test_reporter_writes_one_timing_row_per_file', { timeout: 60_000 }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'pk177-')), 'timing.jsonl');
  writeFileSync(out, '');
  const env = { ...process.env, PK_TEST_TIMING: out, PK_FIXTURE_SLEEP_MS: '50' };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--experimental-strip-types', '--test', '--test-reporter=spec', '--test-reporter-destination=stdout',
    `--test-reporter=${pathToFileURL(resolve(root, 'scripts/test-report.mjs')).href}`, '--test-reporter-destination=stdout',
    'tests/fixtures/budget/fast.test.mjs', 'tests/fixtures/budget/slow.test.mjs'], { cwd: root, encoding: 'utf8', env, timeout: 50_000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const t = readTiming(out);
  assert.deepEqual(t.files.map((f) => f.file).sort(), ['tests/fixtures/budget/fast.test.mjs', 'tests/fixtures/budget/slow.test.mjs'], 'exactly one row per file');
  assert.ok(t.files.every((f) => f.ms >= 0));
  assert.deepEqual(t.tests.map((x) => x.name).sort(), ['BudgetFixture::fast', 'BudgetFixture::slow']);
  assert.equal(t.summary.counts.tests, 2);
});

// Card #181 (Kyle 2026-12-06 23:41 ET, "OK to add npm run test:live as its own step in deploy.yml"): CI keeps running
// the live check after #177 moved it out of npm test. Text check, so no YAML dependency.
test('TestBudget::test_deploy_runs_test_live_as_its_own_blocking_step', () => {
  const wf = read('.github/workflows/deploy.yml');
  const test = wf.indexOf('run: npm test\n');
  const live = wf.indexOf('run: npm run test:live\n');
  const build = wf.indexOf('run: npm run build');
  assert.ok(test > 0 && live > test && build > live, 'npm test, then test:live, then build');
  const step = wf.slice(wf.lastIndexOf('- name:', live), wf.indexOf('- ', live));
  assert.match(step, /timeout-minutes: \d+/, 'the live step has its own limit');
  assert.doesNotMatch(step, /continue-on-error/, 'blocking, like it was inside npm test');
});
