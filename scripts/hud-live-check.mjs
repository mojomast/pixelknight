// Card #135: live-browser HUD check for the phone tier. Builds nothing itself:
// run `npm run build` first, then `npm run check:hud-live` (needs Chrome; under
// a headless box wrap it in `xvfb-run -a`). For each phone viewport it opens the
// game through vite preview, visits the courtyard, a fight (forge), a talk panel
// and the shop, and reads the real on-screen boxes of every visible fixed or
// absolute HUD element. It fails when
//   - two HUD boxes overlap. World-projected markers (quest-marker, exit-marker,
//     door-tag) and the transient damage popups (pk-qol-dmg) are skipped against
//     the HUD and each other, except a door-tag /
//     exit-marker over the touch stick or pad, which fails (card #160); or
//   - the coach box is taller than COACH_MAX_VH_PHONE of the viewport, or
//   - the talk panel is taller than TEXT_PANEL_MAX_VH of the viewport.
// The shop is a modal that owns the whole screen (SHOP_MAX_VH_PHONE caps its
// card list), so only its overlaps are checked. Coverage is printed, not gated.
// The touch stick and pad are measured as their own boxes (children of #touch),
// so a HUD panel sitting on the pad fails the check.
// Card #162 rework: the whole run has a hard limit (PK_HUD_TIMEOUT_S, default
// 900 s). On expiry, on SIGTERM/SIGINT/SIGHUP, and on every exit path, it SIGKILLs
// the Chrome process groups and the vite preview group it started, so nothing is
// left behind to keep a parent (npm test) alive. Every CDP call has a timeout, and
// it prints `HUD STEP <t>s <viewport> <state>` progress lines as it goes.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { COACH_MAX_VH_PHONE, TEXT_PANEL_MAX_VH, hudOverlapCounts } from '../src/content/hudlayout.ts';

const root = process.cwd();
const { launchChrome } = await import(join(root, 'scripts/cdp.mjs'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = Number(process.env.PK_HUD_PORT || 4174);
const viteBin = join(createRequire(join(root, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
const log = (...a) => console.log('HUD', ...a);
const T0 = Date.now();
const secs = () => ((Date.now() - T0) / 1000).toFixed(1);
const HARD_TIMEOUT_S = Number(process.env.PK_HUD_TIMEOUT_S || 900);
let phase = 'start';
const step = (p) => { phase = p; log('STEP', `${secs()}s`, p); };
const withTimeout = (p, ms, what) => Promise.race([p, sleep(ms).then(() => { throw new Error(`timeout ${ms} ms: ${what}`); })]);
const chromes = new Set();
let vite = null;
function cleanup() {
  for (const c of chromes) { try { process.kill(-c.proc.pid, 'SIGKILL'); } catch {} }
  chromes.clear();
  if (vite) { try { process.kill(-vite.pid, 'SIGKILL'); } catch {} try { vite.kill('SIGKILL'); } catch {} vite = null; }
}
process.on('exit', cleanup);
for (const [sig, code] of [['SIGTERM', 143], ['SIGINT', 130], ['SIGHUP', 129]]) {
  process.on(sig, () => { log('KILLED', sig, 'during', phase, `after ${secs()}s`); cleanup(); process.exit(code); });
}
setTimeout(() => {
  log('TIMEOUT', `hard limit ${HARD_TIMEOUT_S}s hit during: ${phase}`);
  log(`failed: timed out after ${secs()}s during ${phase}`);
  cleanup(); process.exit(124);
}, HARD_TIMEOUT_S * 1000).unref();

step('vite preview');
vite = spawn(process.execPath, [viteBin, 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' });
let vout = ''; vite.stdout.on('data', (d) => { vout += d; }); vite.stderr.on('data', (d) => { vout += d; });
for (let i = 0; i < 100; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok) break; } catch {} await sleep(300); }
for (let i = 0; i < 100; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok) break; } catch {} await sleep(300); }

async function session(vw, vh, mobile, touch = mobile) {
  const profile = mkdtempSync(join(tmpdir(), 'pk-hud-'));
  const chrome = await withTimeout(launchChrome({ profile, port: 9400 + Math.floor(Math.random() * 400), chrome: process.env.PK_CHROME || 'google-chrome' }), 90000, 'launchChrome');
  chromes.add(chrome);
  const kill9 = chrome.kill9.bind(chrome);
  chrome.kill9 = async () => { chromes.delete(chrome); try { process.kill(-chrome.proc.pid, 'SIGKILL'); } catch {} await kill9(); };
  const page = chrome.page;
  try {
  await withTimeout(page.s.send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 1, mobile }), 15000, 'Emulation.setDeviceMetricsOverride');
  if (touch) await withTimeout(page.s.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }), 15000, 'Emulation.setTouchEmulationEnabled');
  await withTimeout(page.goto(`http://127.0.0.1:${port}/?e2e=1&gl=1`), 150000, 'page.goto');
  try { await page.waitFor('window.__pkE2E', 45000); } catch (e) {
    log('DIAG waitFor failed', vw, vh, mobile, JSON.stringify(await page.eval(`({ rs: document.readyState, href: location.href, title: document.title, body: document.body ? document.body.innerText.slice(0, 200) : null, canv: document.querySelectorAll('canvas').length, play: Boolean(document.getElementById('play-btn')) })`).catch((x) => String(x))));
    log('DIAG errors', JSON.stringify(page.errors.slice(0, 8)).slice(0, 1500)); log('DIAG vite', vout.slice(-300)); await chrome.kill9(); throw e;
  }
  const renderer = await page.eval(`(() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return null; const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl2'; })()`).catch(() => null);
  await page.eval('window.__pkE2E.skipDialogue = true');
  await page.click('#play-btn');
  await page.waitFor("window.__pkE2E.state().mode !== 'title'", 90000);
  for (let i = 0; i < 10; i++) {
    const intro = await page.eval(`Boolean(document.querySelector('.pk-ends-screen[aria-label="Introduction"]'))`);
    if (!intro) break;
    await page.eval(`(() => { const init = { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }; const r = document.querySelector('.pk-ends-screen[aria-label="Introduction"]'); if (r) r.dispatchEvent(new KeyboardEvent('keydown', init)); document.dispatchEvent(new KeyboardEvent('keydown', init)); })()`);
    await withTimeout(page.press('Escape', 'Escape'), 15000, 'press Escape'); await sleep(200);
  }
  const frames = (n) => page.eval(`new Promise((res) => { let l = ${n}; const s = () => { if (--l <= 0) res(true); else requestAnimationFrame(s); }; requestAnimationFrame(s); })`, { timeout: 180000 });
  const goArea = async (id, x, z) => {
    const ok = await page.eval(`window.__pkE2E.teleport(${JSON.stringify(id)}${x === undefined ? '' : `, ${x}, ${z}`})`);
    if (!ok) throw new Error('teleport failed ' + id);
    await page.waitFor(`window.__pkE2E.state().area === ${JSON.stringify(id)}`, 60000);
    await frames(20);
  };
  return { chrome, page, renderer, frames, goArea, profile };
  } catch (e) { await chrome.kill9(); throw e; }
}

async function session2(vw, vh, mobile) {
  try { return await session(vw, vh, mobile, mobile); }
  catch (e) { if (!mobile) throw e; log('retry without mobile flag (touch emulation only)', vw, vh); return await session(vw, vh, false, true); }
}

async function findInteract(s, area, until, first) {
  await s.goArea(area);
  await s.page.eval('window.__pkE2E.defeatAll()');
  await s.page.eval('window.__pkE2E.skipDialogue = false');
  const pts = [];
  for (const z of [2.5, 5, 7.5, 1, 10]) for (const x of [-7.5, -5, -2.5, 0, 2.5, 5, 7.5]) pts.push([x, z]);
  if (first) pts.unshift(first);
  for (const [x, z] of pts) {
    await s.page.eval(`window.__pkE2E.teleport(${JSON.stringify(area)}, ${x}, ${z})`);
    await s.frames(8);
    await s.page.eval('window.__pkE2E.defeatAll()');
    await withTimeout(s.page.s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'e', code: 'KeyE' }), 15000, 'keyDown e');
    await sleep(500);
    await withTimeout(s.page.s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'e', code: 'KeyE' }), 15000, 'keyUp e');
    await sleep(500);
    if (await s.page.eval(until)) { log('interact hit', area, x, z); return [x, z]; }
  }
  return false;
}



const COVER_JS = `(() => {
  const W = innerWidth, H = innerHeight, canvas = document.querySelector('body > canvas');
  const vis = (e) => { const cs = getComputedStyle(e); if (e.hidden || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return null; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null; const x0 = Math.max(0, r.left), y0 = Math.max(0, r.top), x1 = Math.min(W, r.right), y1 = Math.min(H, r.bottom); if (x1 <= x0 || y1 <= y0) return null; return { x0, y0, x1, y1, cs }; };
  const painted = (cs) => cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || cs.borderStyle !== 'none' && parseFloat(cs.borderWidth) > 0;
  const boxes = [];
  const walk = (el, depth) => {
    for (const e of el.children) {
      if (e === canvas || ['SCRIPT', 'STYLE', 'LINK', 'CANVAS'].includes(e.tagName)) continue;
      const v = vis(e); if (!v) continue;
      const full = (v.x1 - v.x0) * (v.y1 - v.y0) > 0.9 * W * H;
      const pos = v.cs.position === 'fixed' || v.cs.position === 'absolute';
      if ((pos || el.id === 'touch') && e.id !== 'touch' && !(full && !painted(v.cs))) { boxes.push({ id: e.id || (e.className && String(e.className).split(' ')[0]) || e.tagName, x: Math.round(v.x0), y: Math.round(v.y0), w: Math.round(v.x1 - v.x0), h: Math.round(v.y1 - v.y0), pct: +(100 * (v.x1 - v.x0) * (v.y1 - v.y0) / (W * H)).toFixed(1) }); continue; }
      if (depth < 4) walk(e, depth + 1);
    }
  };
  walk(document.body, 0);
  const G = 4; let hit = 0, tot = 0;
  for (let y = 0; y < H; y += G) for (let x = 0; x < W; x += G) { tot++; if (boxes.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)) hit++; }
  const overlaps = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (ix > 0 && iy > 0) overlaps.push([a.id, b.id, ix * iy]); }
  const st = window.__pkE2E && window.__pkE2E.state ? window.__pkE2E.state() : {};
  return { W, H, mode: st.mode, area: st.area, coverPct: +(100 * hit / tot).toFixed(1), boxes, overlaps };
})()`;

const VIEWPORTS = [[360, 640], [390, 844]];
const failures = [];
function judge(state, vw, vh, cover) {
  log('COVER', state, `${vw}x${vh}`, `${cover.coverPct}%`, cover.boxes.map((b) => `${b.id}:${b.pct}`).join(' '));
  for (const [a, b, px] of cover.overlaps) {
    if (!hudOverlapCounts(a, b)) continue;
    failures.push(`${state} ${vw}x${vh}: ${a} overlaps ${b} by ${px} px²`);
  }
  const cap = (id, vhPct) => {
    for (const b of cover.boxes.filter((x) => x.id === id)) {
      if (b.h > (vh * vhPct) / 100 + 1) failures.push(`${state} ${vw}x${vh}: ${id} is ${b.h} px tall, cap ${vhPct}vh = ${Math.round((vh * vhPct) / 100)} px`);
    }
  };
  cap('coach', COACH_MAX_VH_PHONE);
  cap('dialogue-panel', TEXT_PANEL_MAX_VH);
}

const missing = [];
try {
  for (const [vw, vh] of VIEWPORTS) {
    let s = null;
    const v0 = Date.now();
    const at = `${vw}x${vh}`;
    try {
      step(`${at} start browser`);
      s = await session2(vw, vh, true);
      step(`${at} courtyard`);
      await s.goArea('courtyard'); await s.page.eval('window.__pkE2E.defeatAll()'); await s.frames(30);
      for (let i = 0; i < 4; i++) { const open = await s.page.eval(`(() => { const m = document.getElementById('pause-modal'); if (!m) return false; const cs = getComputedStyle(m); if (m.hidden || cs.display === 'none' || cs.visibility === 'hidden') return false; const b = [...m.querySelectorAll('button')].find((x) => /resume/i.test(x.textContent || '')); if (b) b.click(); return true; })()`); if (!open) break; await s.frames(20); }
      judge('courtyard', vw, vh, await s.page.eval(COVER_JS));
      step(`${at} fight (forge)`);
      await s.goArea('forge'); await s.frames(90);
      judge('fight', vw, vh, await s.page.eval(COVER_JS));
      step(`${at} dialogue`);
      if (await findInteract(s, 'courtyard', `window.__pkE2E.state().mode === 'dialogue'`, [-5, 2.5])) judge('dialogue', vw, vh, await s.page.eval(COVER_JS));
      else missing.push(`dialogue ${vw}x${vh}`);
      await s.page.eval('window.__pkE2E.skipDialogue = true'); await s.frames(10); await s.page.eval('window.__pkE2E.skipDialogue = false');
      step(`${at} shop`);
      if (await findInteract(s, 'sanctuary', `Boolean(document.querySelector('.shopui-overlay:not([hidden])'))`, [5, 2.5])) judge('shop', vw, vh, await s.page.eval(COVER_JS));
      else missing.push(`shop ${vw}x${vh}`);
    } catch (e) { missing.push(`${vw}x${vh}: ${e.message}`); }
    if (s) await s.chrome.kill9();
    log('VIEWPORT', at, `done in ${((Date.now() - v0) / 1000).toFixed(1)}s`);
  }
} finally {
  step('cleanup');
  cleanup();
}
for (const m of missing) log('MISSING', m);
for (const f of failures) log('FAIL', f);
const ok = failures.length === 0 && missing.length === 0;
log(ok ? 'ok: no HUD overlaps, coach and talk panel within caps' : `failed: ${failures.length} problem(s), ${missing.length} state(s) not reached`, `(${secs()}s)`);
process.exit(ok ? 0 : 1);
