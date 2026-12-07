// Card #177: the test runner behind `npm test` and `npm run test:live`.
//   node scripts/run-tests.mjs "tests/*.test.mjs"                 the default suite (`npm test`), budget PK_TEST_BUDGET_S (default 480 s)
//   node scripts/run-tests.mjs "tests/live/*.test.mjs" --live     the live-browser suite (`npm run test:live`), budget PK_TEST_LIVE_BUDGET_S (default 1800 s)
// The patterns are passed quoted and expanded here (`dir/*.test.mjs` or a plain file path), so the same line works in sh and cmd.
// It runs node:test over the same files `node --test tests/*.test.mjs` would, prints the usual spec output, then
//   - a table of the ten slowest test files,
//   - FAILS when the whole run took longer than the budget, naming the slowest files (`npm test` is for fast feedback;
//     a suite that has grown past its budget must be trimmed or split, not waved through),
//   - and never hangs: at twice the budget the whole process tree is killed and the files that had not finished are named.
// PK_TEST_REPORT=<path> also writes the per-file durations and every test name as JSON (used to prove that a split
// lost no test). Nothing here changes which tests run or what they assert.
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runProcess } from './hud-live-gate.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const DEFAULT_BUDGET_S = 480;
export const DEFAULT_LIVE_BUDGET_S = 1800;
/** The hard kill happens at this multiple of the budget. */
export const HARD_FACTOR = 2;

/** `dir/*.test.mjs` -> every such file in dir (sorted); anything else is taken as a file path. */
export function expandPatterns(patterns, cwd = root) {
  const out = [];
  for (const p of patterns) {
    const m = /^(.*)\/\*\.test\.mjs$/.exec(p.split('\\').join('/'));
    if (m) out.push(...listTestFiles(m[1], cwd)); else out.push(p);
  }
  return out;
}

export function listTestFiles(dir, cwd = root) {
  return readdirSync(join(cwd, dir)).filter((f) => f.endsWith('.test.mjs')).sort().map((f) => `${dir}/${f}`);
}

export function readTiming(path) {
  const rows = [];
  try {
    for (const line of readFileSync(path, 'utf8').split('\n')) if (line.trim()) rows.push(JSON.parse(line));
  } catch { /* no file yet */ }
  const files = rows.filter((r) => r.t === 'file').map((r) => ({ file: r.file, ms: r.ms })).sort((a, b) => b.ms - a.ms);
  const tests = rows.filter((r) => r.t === 'test').map((r) => ({ file: r.file, n: r.n, name: r.name, s: r.s }));
  const summary = rows.filter((r) => r.t === 'summary').pop() ?? null;
  return { files, tests, summary };
}

export function slowestTable(files, count = 10) {
  const top = files.slice(0, count);
  return top.map((f, i) => `  ${String(i + 1).padStart(2)}  ${(f.ms / 1000).toFixed(1).padStart(6)}s  ${f.file}`).join('\n');
}

/** Pure verdict, so the rule is testable without running a suite. */
export function judge({ elapsedS, budgetS, files, timedOut = false, expected = [], reported = [], advisory = false }) {
  const slow = slowestTable(files, 5);
  if (timedOut) {
    const done = new Set(files.map((f) => f.file));
    const seen = new Set(reported);
    const unfinished = expected.filter((f) => !done.has(f));
    // A file whose tests have all reported nothing is the likely culprit; the others may only be waiting for Node to
    // report them complete, so they are listed second.
    const silent = unfinished.filter((f) => !seen.has(f));
    const waiting = unfinished.filter((f) => seen.has(f));
    return {
      ok: false,
      message: `TEST BUDGET EXCEEDED: killed at ${Math.round(elapsedS)}s, the hard limit of ${HARD_FACTOR}x the ${budgetS}s budget.\n` +
        `No test finished in (${silent.length}): ${silent.slice(0, 10).join(', ') || 'none'}\n` +
        `Not yet reported complete (${waiting.length}): ${waiting.slice(0, 10).join(', ') || 'none'}\nSlowest finished files:\n${slow}`,
    };
  }
  if (elapsedS > budgetS) {
    // advisory (CI): say so loudly but pass, so a slow shared runner can never block the deploy workflow.
    return { ok: advisory, message: `TEST BUDGET ${advisory ? 'WARNING (advisory in CI, not failing)' : 'EXCEEDED'}: the suite took ${elapsedS.toFixed(1)}s, over the ${budgetS}s budget.\nSlowest files:\n${slow}` };
  }
  return { ok: true, message: `test budget ok: ${elapsedS.toFixed(1)}s of ${budgetS}s (${Math.round((elapsedS / budgetS) * 100)}%)` };
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  const live = argv.includes('--live');
  const patterns = argv.filter((a) => !a.startsWith('--'));
  const dir = patterns.length ? patterns.join(' ') : live ? 'tests/live' : 'tests';
  // CI (GitHub Actions sets CI=true; .github/workflows/deploy.yml runs `npm test` on a shared runner) only warns about the
  // budget and gets a looser hard stop, so a slow runner cannot block a deploy. The budget is enforced on the dev box.
  const ci = !!env.CI && env.CI !== '0' && env.CI !== 'false';
  const budgetS = Number(live ? env.PK_TEST_LIVE_BUDGET_S || DEFAULT_LIVE_BUDGET_S : env.PK_TEST_BUDGET_S || DEFAULT_BUDGET_S);
  const files = expandPatterns(patterns.length ? patterns : [`${dir}/*.test.mjs`]);
  if (files.length === 0) { console.log(`run-tests: no test files for ${dir}`); return 0; }
  const tmp = mkdtempSync(join(tmpdir(), 'pk-test-'));
  const timing = join(tmp, 'timing.jsonl');
  writeFileSync(timing, '');
  const reporter = pathToFileURL(join(root, 'scripts/test-report.mjs')).href;
  const args = [
    '--experimental-strip-types', '--test',
    '--test-reporter=spec', '--test-reporter-destination=stdout',
    `--test-reporter=${reporter}`, '--test-reporter-destination=stdout',
    ...files,
  ];
  const t0 = Date.now();
  console.log(`run-tests: ${files.length} files from ${dir}, budget ${budgetS}s${ci ? ' (advisory in CI)' : ''} (hard stop at ${Math.max(budgetS * HARD_FACTOR, ci ? 1800 : 0)}s)`);
  // NODE_TEST_CONTEXT is set inside a node:test child; left in place, a nested `node --test` refuses to run files.
  const childEnv = { ...env, PK_TEST_TIMING: timing };
  delete childEnv.NODE_TEST_CONTEXT;
  const res = await runProcess(process.execPath, args, {
    cwd: root, env: childEnv, timeoutMs: Math.max(budgetS * HARD_FACTOR, ci ? 1800 : 0) * 1000,
    onLine: (l) => console.log(l),
  });
  const elapsedS = (Date.now() - t0) / 1000;
  const t = readTiming(timing);
  rmSync(timing, { force: true });
  try { rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
  console.log(`\nslowest 10 test files (of ${files.length}):\n${slowestTable(t.files)}`);
  if (env.PK_TEST_REPORT) {
    writeFileSync(env.PK_TEST_REPORT, JSON.stringify({ dir, elapsedS, counts: t.summary?.counts ?? null, files: t.files, tests: t.tests }, null, 1));
  }
  const verdict = judge({ elapsedS, budgetS, files: t.files, timedOut: res.timedOut, expected: files, advisory: ci, reported: [...new Set(t.tests.map((x) => x.file))] });
  console.log(verdict.message);
  if (res.timedOut) return 124;
  if (res.code !== 0) { console.log(`run-tests: node --test exited ${res.code}`); return res.code; }
  return verdict.ok ? 0 : 1;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().then((code) => process.exit(code));
}
