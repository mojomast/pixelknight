// Minimal Chrome DevTools Protocol client for repo scripts (cards #77 and #78). No dependencies:
// it uses Node's built-in fetch and WebSocket (Node 22+) and a Chrome binary.
//
//   const chrome = await launchChrome({ profile, port: 9300 });   // a real Chrome process on a profile folder
//   const page = await chrome.newPage();
//   await page.goto('http://127.0.0.1:4179/?e2e=1');
//   await page.waitFor('window.__pkE2E', 60000);
//   const state = await page.eval('window.__pkE2E.state()');
//   await chrome.kill9();                                          // SIGKILL: no clean shutdown
//
// On a machine without a display run the calling script under `xvfb-run -a`. WebGPU needs a secure
// context such as http://localhost or file://, not data:. Software rendering (SwiftShader) is used:
// times measured this way are ratios, not hardware predictions.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

export const CHROME_FLAGS = [
  '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check',
  '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-webgpu-adapter=swiftshader',
  '--window-size=960,540', '--remote-allow-origins=*',
];

/**
 * Real-GPU flags (card #144): the same headless page as CHROME_FLAGS, but WebGL and WebGPU run on
 * the machine's own GPU instead of being forced onto SwiftShader. Used by
 * `node scripts/render-matrix/run.mjs --hardware` (`npm run render:hw`).
 */
export const CHROME_FLAGS_HARDWARE = [
  '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--ignore-gpu-blocklist', '--enable-gpu', '--enable-unsafe-webgpu',
  '--window-size=960,540', '--remote-allow-origins=*',
];

/**
 * The Chrome binary to launch: PK_CHROME if set, else the usual install path for the platform
 * (Windows: Program Files / Program Files (x86) / LocalAppData; macOS: /Applications), else
 * `fallback`. `exists` is injectable so the lookup can be tested without a Chrome install.
 */
export function defaultChrome({ platform = process.platform, env = process.env, exists = existsSync, fallback = 'google-chrome' } = {}) {
  if (env.PK_CHROME) return env.PK_CHROME;
  const candidates = platform === 'win32'
    ? [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA]
      .filter(Boolean)
      .map((dir) => dir + '\\Google\\Chrome\\Application\\chrome.exe')
    : platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
      : [];
  return candidates.find((path) => exists(path)) ?? fallback;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Session {
  constructor(ws) {
    this.ws = ws; this.nextId = 1; this.pending = new Map(); this.listeners = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { ok, fail } = this.pending.get(msg.id); this.pending.delete(msg.id);
        msg.error ? fail(new Error(`${msg.error.message}`)) : ok(msg.result);
      } else if (msg.method) for (const fn of this.listeners.get(msg.method) ?? []) fn(msg.params);
    });
    ws.addEventListener('close', () => { for (const { fail } of this.pending.values()) fail(new Error('connection closed')); this.pending.clear(); });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((ok, fail) => { this.pending.set(id, { ok, fail }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  on(method, fn) { (this.listeners.get(method) ?? this.listeners.set(method, []).get(method)).push(fn); }
}

async function openSocket(url) {
  const ws = new WebSocket(url);
  await new Promise((ok, fail) => { ws.addEventListener('open', ok); ws.addEventListener('error', () => fail(new Error('websocket error'))); });
  return new Session(ws);
}

export class Page {
  constructor(session) { this.s = session; this.errors = []; }
  static async attach(wsUrl) {
    const page = new Page(await openSocket(wsUrl));
    await page.s.send('Page.enable'); await page.s.send('Runtime.enable');
    page.s.on('Runtime.exceptionThrown', (p) => page.errors.push(p.exceptionDetails?.exception?.description ?? p.exceptionDetails?.text ?? 'exception'));
    page.s.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') page.errors.push(p.args.map((a) => a.value ?? a.description ?? '').join(' ')); });
    return page;
  }
  /** Run JavaScript in the page and return its value (promises are awaited). */
  async eval(expression, { timeout = 60000 } = {}) {
    const run = this.s.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    const r = await Promise.race([run, sleep(timeout).then(() => { throw new Error('eval timeout: ' + expression.slice(0, 80)); })]);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  }
  async goto(url, { timeout = 120000 } = {}) {
    await this.s.send('Page.navigate', { url });
    await this.waitFor("document.readyState === 'complete' || document.readyState === 'interactive'", timeout);
  }
  /** Poll a JavaScript expression until it is truthy. */
  async waitFor(expression, timeout = 60000, every = 100) {
    const end = Date.now() + timeout; let last;
    while (Date.now() < end) {
      try { last = await this.eval(expression, { timeout: 15000 }); if (last) return last; } catch { /* page still loading */ }
      await sleep(every);
    }
    throw new Error('waitFor timeout: ' + expression.slice(0, 100));
  }
  visible(selector) {
    return this.eval(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; })()`);
  }
  click(selector) { return this.eval(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) throw new Error('no element ' + ${JSON.stringify(selector)}); e.click(); return true; })()`); }
  async press(key, code = key) {
    await this.s.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code });
    await this.s.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
  }
  /** Run a script in every new document before the page's own scripts. */
  addInitScript(source) { return this.s.send('Page.addScriptToEvaluateOnNewDocument', { source }); }
  /** PNG bytes of the viewport. */
  async screenshot() { return Buffer.from((await this.s.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'); }
  sleep(ms) { return sleep(ms); }
}

/** Start Chrome as a normal process on a persistent profile folder and attach to its first page. */
export async function launchChrome({ profile, port, chrome = process.env.PK_CHROME || '/usr/bin/google-chrome', extraArgs = [], flags = CHROME_FLAGS }) {
  const proc = spawn(chrome, [...flags, `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, '--remote-debugging-address=127.0.0.1', ...extraArgs, 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore'], detached: true });
  const exited = (ms) => new Promise((r) => { if (proc.exitCode !== null || proc.signalCode) return r(true); const t = setTimeout(() => r(false), ms); proc.once('exit', () => { clearTimeout(t); r(true); }); });
  let targets = null;
  for (let i = 0; i < 150 && !targets; i++) {
    await sleep(200);
    try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.some((t) => t.type === 'page')) targets = list; } catch { /* not up yet */ }
  }
  if (!targets) { try { process.kill(-proc.pid, 'SIGKILL'); } catch {} throw new Error('chrome did not start'); }
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  const pageWs = targets.find((t) => t.type === 'page').webSocketDebuggerUrl;
  const first = await Page.attach(pageWs);
  return {
    proc, version: version.Browser, page: first,
    async newPage() { return first; },
    /** SIGKILL the whole Chrome process group: nothing gets to shut down cleanly. */
    async kill9() { try { process.kill(-proc.pid, 'SIGKILL'); } catch {} await exited(10000); },
    /** Close the way a user does (Browser.close), waiting for the process to exit. */
    async close() {
      try { const b = await openSocket(version.webSocketDebuggerUrl); b.send('Browser.close').catch(() => {}); } catch {}
      if (!(await exited(20000))) { try { process.kill(proc.pid, 'SIGTERM'); } catch {} await exited(10000); }
      try { process.kill(-proc.pid, 'SIGKILL'); } catch {} // stray helpers only
    },
  };
}
