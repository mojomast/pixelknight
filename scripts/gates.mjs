// Card #176: `npm run gates` runs the whole merge gate in one go and prints the block a reviewer pastes on the PR.
//   npm run gates               test, test:live, typecheck, build --base /pixelknight/, boundaries, links, inventory, gitleaks
//   npm run gates -- --no-live  the same without test:live (a fast loop; the summary says test:live was skipped by flag)
// Steps run in order and the run stops at the first failure. Every step has its own timeout and runs in its own process
// group, so a hung step (a stuck browser, a stalled build) is killed with everything it started and fails the run instead
// of blocking it. Exit code 0 only when every step passed. gitleaks is skipped with one line when it is not on PATH.
// test:live is part of the default run because AGENTS.md's merge checklist requires it; it skips by itself, printing why,
// on a machine with no browser.
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runProcess, which } from './hud-live-gate.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const last = (out, re) => { let m = null; for (const l of out.split('\n')) { const x = re.exec(l); if (x) m = x; } return m; };

function testCounts(out) {
  const n = (k) => last(out, new RegExp(`^ℹ ${k} (\\d+)`))?.[1] ?? '?';
  const budget = last(out, /^(test budget ok: .*)$/)?.[1];
  return `tests ${n('tests')}, pass ${n('pass')}, fail ${n('fail')}, skipped ${n('skipped')}` + (budget ? `; ${budget}` : '');
}

/** The real steps. `cmd` is [command, ...args]; `summarize` turns a passing step's output into the pasted detail. */
export function defaultSteps({ live = true, env = process.env, which: w = which } = {}) {
  const npm = (...a) => (env.npm_execpath ? [process.execPath, env.npm_execpath, ...a] : ['npm', ...a]);
  const steps = [
    { name: 'test', cmd: npm('test'), again: 'npm test', timeoutS: 1000, summarize: testCounts },
  ];
  if (live) {
    steps.push({
      name: 'test:live', cmd: npm('run', 'test:live'), again: 'npm run test:live', timeoutS: 2000,
      summarize: (o) => {
        const skip = last(o, /(check:hud-live skipped:.*)$/)?.[1];
        const hud = last(o, /^(HUD ok: .*)$/)?.[1];
        return `${testCounts(o)}; ${skip ?? hud ?? 'no HUD result line'}`;
      },
    });
  } else {
    steps.push({ name: 'test:live', skip: 'skipped by --no-live (the merge checklist still requires it)' });
  }
  steps.push(
    { name: 'typecheck', cmd: npm('run', 'typecheck'), again: 'npm run typecheck', timeoutS: 300, summarize: () => 'tsc --noEmit clean' },
    { name: 'build', cmd: npm('run', 'build', '--', '--base', '/pixelknight/'), again: 'npm run build -- --base /pixelknight/', timeoutS: 600,
      summarize: (o) => `vite build ${last(o, /built in ([\d.]+m?s)/)?.[0] ?? 'ok'}, --base /pixelknight/` },
    { name: 'boundaries', cmd: npm('run', 'check:boundaries'), again: 'npm run check:boundaries', timeoutS: 120,
      summarize: (o) => last(o, /^(\d+ files, .*violations.*)$/)?.[1] ?? 'ok' },
    { name: 'links', cmd: [process.execPath, 'docs/pixel-knight/check-links.mjs'], again: 'node docs/pixel-knight/check-links.mjs', timeoutS: 120,
      summarize: (o) => last(o, /^check-links: (.*)$/)?.[1] ?? 'ok' },
    { name: 'inventory', cmd: [process.execPath, 'scripts/pk-inventory-game.mjs', '--check'], again: 'node scripts/pk-inventory-game.mjs --check', timeoutS: 120,
      summarize: (o) => last(o, /^game-inventory: (.*)$/)?.[1] ?? 'ok' },
  );
  const gl = w('gitleaks', env);
  if (!gl) {
    steps.push({ name: 'gitleaks', skip: 'skipped: gitleaks is not on PATH' });
  } else {
    let range = '-n 50';
    try { execFileSync('git', ['rev-parse', '--verify', '-q', 'origin/main'], { cwd: root, stdio: 'ignore' }); range = 'origin/main..HEAD'; } catch { /* no origin/main: scan the last 50 commits */ }
    steps.push({ name: 'gitleaks', cmd: [gl, 'git', '--no-banner', '--redact', `--log-opts=${range}`, '.'], again: `gitleaks git --no-banner --redact --log-opts=${range} .`, timeoutS: 300,
      summarize: (o) => (/no leaks found/i.test(o) ? `no leaks found (${range})` : `ok (${range})`) });
  }
  return steps;
}

const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s` : `${s.toFixed(1)}s`);

/**
 * Runs steps in order, stops at the first failure. Returns { ok, results, totalS }. `log` gets progress lines;
 * a long step prints a still-running line every `tickS` seconds so a quiet step never looks hung.
 */
export async function runGates(steps, { cwd = root, env = process.env, log = console.log, tickS = 60 } = {}) {
  const results = [];
  const t0 = Date.now();
  let failed = false;
  for (const [i, step] of steps.entries()) {
    const tag = `[${i + 1}/${steps.length}] ${step.name}`;
    if (step.skip) { results.push({ name: step.name, status: 'skip', detail: step.skip, s: 0 }); log(`${tag}: ${step.skip}`); continue; }
    if (failed) { results.push({ name: step.name, status: 'not run', detail: 'an earlier step failed', s: 0 }); continue; }
    log(`${tag}: running (timeout ${fmt(step.timeoutS)}): ${step.again}`);
    const s0 = Date.now();
    const tick = setInterval(() => log(`${tag}: still running (${fmt((Date.now() - s0) / 1000)})`), tickS * 1000);
    const res = await runProcess(step.cmd[0], step.cmd.slice(1), { cwd, env, timeoutMs: step.timeoutS * 1000 });
    clearInterval(tick);
    const s = (Date.now() - s0) / 1000;
    if (res.code === 0) {
      results.push({ name: step.name, status: 'pass', detail: step.summarize ? step.summarize(res.output) : '', s });
      log(`${tag}: pass (${fmt(s)})`);
    } else {
      failed = true;
      const why = res.timedOut ? `TIMED OUT after ${fmt(step.timeoutS)} (process tree killed)` : `exit ${res.code}`;
      results.push({ name: step.name, status: 'FAIL', detail: why, s, again: step.again, tail: res.output.trim().split('\n').slice(-30).join('\n') });
      log(`${tag}: FAIL, ${why}`);
    }
  }
  return { ok: !failed, results, totalS: (Date.now() - t0) / 1000 };
}

export function summaryBlock({ ok, results, totalS }, { head = '', node = process.version } = {}) {
  const lines = [`npm run gates: ${ok ? 'PASS' : 'FAIL'}${head ? ` (${head}, node ${node})` : ` (node ${node})`}`, ''];
  const w = Math.max(...results.map((r) => r.name.length));
  for (const r of results) lines.push(`${r.status.padEnd(7)} ${r.name.padEnd(w)}  ${r.s ? fmt(r.s).padStart(7) : '      -'}  ${r.detail}`);
  lines.push('', `total wall time ${fmt(totalS)}`);
  const bad = results.find((r) => r.status === 'FAIL');
  if (bad) lines.push('', `FAILED STEP: ${bad.name}. Re-run it with: ${bad.again}`, '--- last output of the failed step ---', bad.tail);
  return lines.join('\n');
}

function gitHead() {
  try {
    const run = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return `${run('rev-parse', '--abbrev-ref', 'HEAD')} @ ${run('rev-parse', '--short', 'HEAD')}`;
  } catch { return ''; }
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  const steps = defaultSteps({ live: !argv.includes('--no-live'), env });
  const result = await runGates(steps, { env });
  console.log('\n' + summaryBlock(result, { head: gitHead() }));
  return result.ok ? 0 : 1;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().then((code) => process.exit(code));
}
