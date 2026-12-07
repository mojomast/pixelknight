// Card #162: the live phone-tier HUD check also runs from `npm test` when a
// browser is available, and skips cleanly with one log line when there is none.
// This module only plans and runs the check; scripts/hud-live-check.mjs stays
// the check itself, and package.json / .github/ are untouched.
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { delimiter, join, sep } from 'node:path';

export const HUD_LIVE_SKIP_PREFIX = 'check:hud-live skipped:';

export function which(name, env = process.env) {
  if (name.includes('/') || name.includes('\\') || name.includes(sep)) {
    return existsSync(name) ? name : null;
  }
  const path = env.PATH;
  if (!path) return null;
  for (const dir of path.split(delimiter)) {
    if (!dir) continue;
    const candidate = join(dir, name);
    if (existsSync(candidate)) return candidate;
    if (process.platform === 'win32') {
      const exe = candidate + '.exe';
      if (existsSync(exe)) return exe;
    }
  }
  return null;
}

export function hudLivePlan({ env = process.env, platform = process.platform, which: w = (n) => which(n, env) } = {}) {
  if (env.PK_HUD_LIVE === '0') {
    return { run: false, reason: HUD_LIVE_SKIP_PREFIX + ' disabled by PK_HUD_LIVE=0' };
  }
  const browser = (env.PK_CHROME ? w(env.PK_CHROME) : null)
    || w('google-chrome')
    || w('google-chrome-stable')
    || w('chromium')
    || w('chromium-browser')
    || null;
  if (!browser) {
    return { run: false, reason: HUD_LIVE_SKIP_PREFIX + ' no browser found (install Chrome or set PK_CHROME)' };
  }
  let wrap = [];
  if (platform === 'linux') {
    // The check needs WebGL, and a DISPLAY that happens to be set (CI sandboxes, ssh sessions) often cannot give it
    // (measured: DISPLAY=:1 with no GL -> 'waitFor timeout: window.__pkE2E', every state unreached). A private
    // xvfb-run display always can, so prefer it; use the ambient DISPLAY only when there is no xvfb-run.
    const xvfb = w('xvfb-run');
    if (xvfb) {
      wrap = [xvfb, '-a'];
    } else if (!env.DISPLAY) {
      return { run: false, reason: HUD_LIVE_SKIP_PREFIX + ' no display and no xvfb-run for ' + browser };
    }
  }
  return { run: true, browser, wrap };
}

/** Hard limit for the live check itself (seconds); the script enforces it and the wrapper backs it up. */
export const HUD_LIVE_TIMEOUT_S = 900;
export const HUD_LIVE_PROGRESS = /^HUD (STEP|VIEWPORT|COVER|FAIL|MISSING|TIMEOUT|KILLED|ok|failed)/;

/** SIGKILL a child's whole process tree: it runs in its own process group (detached), so -pid reaches
 * xvfb-run, node, vite and Chrome alike. On Windows, taskkill /T does the same. */
export function killTree(child) {
  if (!child || !child.pid) return;
  if (process.platform === 'win32') {
    try { spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' }).unref(); } catch {}
    return;
  }
  try { process.kill(-child.pid, 'SIGKILL'); } catch {}
  try { child.kill('SIGKILL'); } catch {}
}

/**
 * Runs a command with a hard timeout. On timeout the whole process tree is killed and the pipes are
 * destroyed, so no grandchild (Chrome, vite, Xvfb) can keep the caller's event loop alive. Lines
 * matching `onLine`'s filter are passed through as they arrive (progress).
 */
export function runProcess(command, args, { cwd, env, timeoutMs, onLine = null }) {
  return new Promise((resolve) => {
    let output = '';
    let pending = '';
    let settled = false;
    let child;
    const finish = (code, timedOut) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      killTree(child); // strays only on a normal exit; the whole tree on a timeout
      if (child) {
        child.stdout?.destroy();
        child.stderr?.destroy();
        child.unref();
      }
      resolve({ code: timedOut ? 124 : code, output, timedOut });
    };
    const timer = setTimeout(() => {
      output += `\nhud-live-gate: killed the process tree after ${Math.round(timeoutMs / 1000)}s (timeout)\n`;
      finish(124, true);
    }, timeoutMs);
    const take = (d) => {
      output += d;
      if (!onLine) return;
      pending += d;
      const lines = pending.split('\n');
      pending = lines.pop();
      for (const line of lines) onLine(line);
    };
    try {
      child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' });
    } catch (err) {
      output += String(err);
      finish(1, false);
      return;
    }
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    child.on('error', (err) => {
      output += String(err);
      finish(1, false);
    });
    child.on('close', (code) => finish(code === null ? 1 : code, false));
  });
}

export async function runHudLive(plan, { cwd = process.cwd(), env = process.env } = {}) {
  const viteBin = join(createRequire(join(cwd, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
  const build = await runProcess(process.execPath, [viteBin, 'build'], { cwd, env, timeoutMs: 300_000 });
  if (build.code !== 0) {
    return { build: build.code, status: build.code, output: build.output };
  }

  const command = plan.wrap.length ? plan.wrap[0] : process.execPath;
  const args = [
    ...plan.wrap.slice(1),
    ...(plan.wrap.length ? [process.execPath] : []),
    '--experimental-strip-types',
    '--no-warnings',
    'scripts/hud-live-check.mjs',
  ];
  const limitS = Number(env.PK_HUD_TIMEOUT_S || HUD_LIVE_TIMEOUT_S);
  const show = (line) => { if (HUD_LIVE_PROGRESS.test(line)) console.log(line); };
  // The script stops itself at limitS; the wrapper's own kill is a backstop 60 s later.
  const check = await runProcess(command, args, { cwd, env: { ...env, PK_CHROME: plan.browser, PK_HUD_TIMEOUT_S: String(limitS) }, timeoutMs: (limitS + 60) * 1000, onLine: show });
  return { build: 0, status: check.code, output: check.output };
}
