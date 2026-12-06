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

function runProcess(command, args, { cwd, env, timeoutMs }) {
  return new Promise((resolve) => {
    let output = '';
    let settled = false;
    let child;
    const finish = (code, timedOut) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code: timedOut ? 124 : code, output, timedOut });
    };
    const timer = setTimeout(() => {
      if (child) child.kill('SIGKILL');
      finish(124, true);
    }, timeoutMs);
    try {
      child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (err) {
      output += String(err);
      finish(1, false);
      return;
    }
    child.stdout.on('data', (d) => { output += d; });
    child.stderr.on('data', (d) => { output += d; });
    child.on('error', (err) => {
      output += String(err);
      finish(1, false);
    });
    child.on('close', (code) => finish(code === null ? 1 : code, false));
  });
}

export async function runHudLive(plan, { cwd = process.cwd(), env = process.env } = {}) {
  const viteBin = join(createRequire(join(cwd, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
  const build = await runProcess(process.execPath, [viteBin, 'build'], { cwd, env, timeoutMs: 600_000 });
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
  const check = await runProcess(command, args, { cwd, env: { ...env, PK_CHROME: plan.browser }, timeoutMs: 1_200_000 });
  return { build: 0, status: check.code, output: check.output };
}
