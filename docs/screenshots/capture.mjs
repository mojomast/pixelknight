// Screenshot capture helper for cards #133 and #135 (Board Runner). Run from the repo root inside a bee
// check sandbox: node scripts/... style, uses scripts/cdp.mjs (raw CDP, no playwright). Usage: node cap.mjs <133|135> <outDir>
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { deflateSync, crc32 } from 'node:zlib';

// Lossy-but-small output: median-cut to 256 colours (5-5-5 histogram), indexed PNG. Keeps exact viewport size.
function quantPng(buf) {
  const { width, height, rgba } = decodePng(buf); const n = width * height;
  const cnt = new Uint32Array(32768); const keyOf = new Uint16Array(n);
  for (let i = 0; i < n; i++) { const o = i * 4; const k = ((rgba[o] >> 3) << 10) | ((rgba[o + 1] >> 3) << 5) | (rgba[o + 2] >> 3); keyOf[i] = k; cnt[k]++; }
  const keys = []; for (let k = 0; k < 32768; k++) if (cnt[k]) keys.push(k);
  const ch = (k, c) => c === 0 ? k >> 10 : c === 1 ? (k >> 5) & 31 : k & 31;
  let boxes = [keys];
  while (boxes.length < 256) {
    let bi = -1, best = 0;
    boxes.forEach((b, i) => { if (b.length > 1) { let sum = 0; for (const k of b) sum += cnt[k]; if (sum > best) { best = sum; bi = i; } } });
    if (bi < 0) break;
    const b = boxes[bi]; let bc = 0, br = -1;
    for (let c = 0; c < 3; c++) { let lo = 31, hi = 0; for (const k of b) { const v = ch(k, c); if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo > br) { br = hi - lo; bc = c; } }
    b.sort((x, y) => ch(x, bc) - ch(y, bc));
    let tot = 0; for (const k of b) tot += cnt[k]; let acc = 0, cut = 1;
    for (let i = 0; i < b.length; i++) { acc += cnt[b[i]]; if (acc >= tot / 2) { cut = Math.max(1, Math.min(b.length - 1, i + 1)); break; } }
    boxes.splice(bi, 1, b.slice(0, cut), b.slice(cut));
  }
  const pal = new Uint8Array(boxes.length * 3); const map = new Uint8Array(32768);
  boxes.forEach((b, i) => { let r = 0, g = 0, bl = 0, t = 0; for (const k of b) { const c = cnt[k]; r += (k >> 10) * c; g += ((k >> 5) & 31) * c; bl += (k & 31) * c; t += c; map[k] = i; }
    pal[i * 3] = Math.min(255, Math.round(r / t * 8 + 4)); pal[i * 3 + 1] = Math.min(255, Math.round(g / t * 8 + 4)); pal[i * 3 + 2] = Math.min(255, Math.round(bl / t * 8 + 4)); });
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (width + 1)] = 0; for (let x = 0; x < width; x++) raw[y * (width + 1) + 1 + x] = map[keyOf[y * width + x]]; }
  const chunk = (type, data) => { const t = Buffer.from(type); const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0); return Buffer.concat([len, t, data, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', Buffer.from(pal)), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const root = process.cwd();
const { launchChrome } = await import(join(root, 'scripts/cdp.mjs'));
const { decodePng } = await import(join(root, 'scripts/packet/png.mjs'));
const card = process.argv[2];
const outDir = resolve(process.argv[3] || '/tmp/shots');
mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 4173;
const viteBin = join(createRequire(join(root, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
const log = (...a) => console.log('CAP', ...a);

function stats(buf) {
  const { width, height, rgba } = decodePng(buf);
  const n = width * height; let sum = 0, sum2 = 0; const hist = new Map();
  for (let i = 0; i < n; i++) {
    const o = i * 4; const l = 0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
    sum += l; sum2 += l * l;
    const k = (rgba[o] << 16) | (rgba[o + 1] << 8) | rgba[o + 2]; hist.set(k, (hist.get(k) || 0) + 1);
  }
  const mean = sum / n; const sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  let mode = 0; for (const c of hist.values()) if (c > mode) mode = c;
  return { width, height, sd: +sd.toFixed(1), diffPct: +((1 - mode / n) * 100).toFixed(1), colors: hist.size };
}

const vite = spawn(process.execPath, [viteBin, 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => { vout += d; }); vite.stderr.on('data', (d) => { vout += d; });
for (let i = 0; i < 100; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok) break; } catch {} await sleep(300); }

async function session(vw, vh, mobile, touch = mobile) {
  const profile = mkdtempSync(join(tmpdir(), 'pk-cap-'));
  const chrome = await launchChrome({ profile, port: 9400 + Math.floor(Math.random() * 400), chrome: process.env.PK_CHROME || 'google-chrome' });
  const page = chrome.page;
  await page.s.send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 1, mobile });
  if (touch) await page.s.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await page.goto(`http://127.0.0.1:${port}/?e2e=1&gl=1`);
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
    await page.press('Escape', 'Escape'); await sleep(200);
  }
  const frames = (n) => page.eval(`new Promise((res) => { let l = ${n}; const s = () => { if (--l <= 0) res(true); else requestAnimationFrame(s); }; requestAnimationFrame(s); })`, { timeout: 180000 });
  const goArea = async (id, x, z) => {
    const ok = await page.eval(`window.__pkE2E.teleport(${JSON.stringify(id)}${x === undefined ? '' : `, ${x}, ${z}`})`);
    if (!ok) throw new Error('teleport failed ' + id);
    await page.waitFor(`window.__pkE2E.state().area === ${JSON.stringify(id)}`, 60000);
    await frames(20);
  };
  return { chrome, page, renderer, frames, goArea, profile };
}

async function session2(vw, vh, mobile) {
  try { return await session(vw, vh, mobile, mobile); }
  catch (e) { if (!mobile) throw e; log('retry without mobile flag (touch emulation only)', vw, vh); return await session(vw, vh, false, true); }
}
const results = [];
log('vite-up', vout.replace(/\x1b\[[0-9;]*m/g, '').slice(-200).replace(/\n/g, ' | '));
async function shot(s, name) {
  await s.frames(40); await sleep(2000);
  let buf = await s.page.screenshot(); let st = stats(buf);
  if (st.sd <= 8) { log('blank-ish, retake', name, JSON.stringify(st)); await sleep(4000); buf = await s.page.screenshot(); st = stats(buf); }
  const rawBytes = buf.length; buf = quantPng(buf); const q = stats(buf);
  const file = join(outDir, name); writeFileSync(file, buf);
  const rec = { name, rawBytes, bytes: buf.length, sha: createHash('sha256').update(buf).digest('hex'), qsd: q.sd, qSize: q.width + 'x' + q.height, ...st, renderer: s.renderer, ok: st.sd > 8 && st.diffPct > 1 };
  results.push(rec); log('SHOT', JSON.stringify(rec));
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
    await s.page.s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'e', code: 'KeyE' });
    await sleep(500);
    await s.page.s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'e', code: 'KeyE' });
    await sleep(500);
    if (await s.page.eval(until)) { log('interact hit', area, x, z); return [x, z]; }
  }
  return false;
}

try {
  if (card === '133') {
    for (const [vw, vh, mobile] of [[360, 640, true], [1280, 800, false]]) {
      let s = null;
      try {
        s = await session2(vw, vh, mobile); log('renderer', s.renderer, 'viewport', vw, vh);
        await s.goArea('courtyard'); await s.page.eval('window.__pkE2E.defeatAll()');
        await s.frames(30);
        const n = await s.page.eval(`document.querySelectorAll('#exit-marker-layer .exit-marker').length`);
        const ids = await s.page.eval(`[...document.querySelectorAll('#exit-marker-layer .exit-marker')].map((e) => e.dataset.exitId)`);
        log('markers', vw, vh, n, JSON.stringify(ids));
        await shot(s, `after-${vw}x${vh}.png`);
        await s.page.eval(`(() => { const l = document.getElementById('exit-marker-layer'); if (l) l.style.display = 'none'; })()`);
        await shot(s, `before-${vw}x${vh}.png`);
      } catch (e) { log('ERR', vw, vh, e.message); }
      if (s) await s.chrome.kill9();
    }
  } else {
    const only = (process.argv[4] || '360,390,768,1280').split(',').map(Number);
    const scenes = (process.argv[5] || 'reach,dialogue,shop').split(',');
    const tiers = [[360, 640, true], [390, 844, true], [768, 1024, true], [1280, 800, false]].filter((t) => only.includes(t[0]));
    const hits = { d: [-5, 2.5], s: [5, 2.5] };
    for (const [vw, vh, mobile] of tiers) {
      let s = null;
      try {
        s = await session2(vw, vh, mobile); log('renderer', s.renderer, 'viewport', vw, vh);
        // one-handed reach: measure the touch controls, draw the bottom-180px band, outline each control
        await s.goArea('courtyard'); await s.page.eval('window.__pkE2E.defeatAll()'); await s.frames(30);
        const reach = await s.page.eval(`(() => {
          const W = innerWidth, H = innerHeight, BAND = 180;
          const sel = [['stick', '#stick'], ...[...document.querySelectorAll('#touch-pad button')].map((b, i) => ['pad' + i + ':' + (b.textContent || '').trim().slice(0, 6), b])];
          const rows = [];
          for (const [name, q] of sel) {
            const e = typeof q === 'string' ? document.querySelector(q) : q; if (!e) continue;
            const r = e.getBoundingClientRect(); if (r.width === 0) continue;
            rows.push({ name, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), fromBottom: Math.round(H - r.bottom), topFromBottom: Math.round(H - r.top), inBand: (H - r.top) <= BAND + 4, tap44: r.width >= 44 && r.height >= 44, side: (r.left + r.width / 2) < W / 2 ? 'left' : 'right' });
          }
          return { W, H, BAND, touchShown: document.body.classList.contains('show-touch'), rows };
        })()`);
        log('REACH', JSON.stringify(reach));
        if (reach.rows.length && scenes.includes('reach')) {
          await s.page.eval(`(() => {
            const H = innerHeight, W = innerWidth, o = document.createElement('div'); o.id = 'reach-overlay';
            o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;font:700 11px monospace;';
            o.innerHTML = '<div style="position:absolute;left:0;right:0;bottom:0;height:180px;background:#2fd35c33;border-top:2px dashed #2fd35c"></div><div style="position:absolute;left:4px;bottom:182px;color:#2fd35c;text-shadow:0 0 3px #000">one-handed band: bottom 180 px</div>';
            const els = [document.querySelector('#stick'), ...document.querySelectorAll('#touch-pad button')];
            for (const e of els) { if (!e) continue; const r = e.getBoundingClientRect(); const ok = (H - r.top) <= 184; const b = document.createElement('div'); b.style.cssText = 'position:absolute;box-sizing:border-box;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;border:2px solid ' + (ok ? '#2fd35c' : '#ff4d4d') + ';'; o.appendChild(b); }
            document.body.appendChild(o);
          })()`);
          await shot(s, `reach-${vw}x${vh}.png`);
          await s.page.eval(`document.getElementById('reach-overlay').remove()`);
        } else log('REACH skipped/none', vw, vh);
        const dialogueMark = `window.__pkE2E.state().mode === 'dialogue'`;
        const shopMark = `Boolean(document.querySelector('.shopui-overlay:not([hidden])'))`;
        const got = scenes.includes('dialogue') ? await findInteract(s, 'courtyard', dialogueMark, hits.d) : false;
        if (got) { hits.d = got; await shot(s, `dialogue-${vw}x${vh}.png`); } else if (scenes.includes('dialogue')) log('ERR no dialogue found', vw, vh);
        await s.page.eval('window.__pkE2E.skipDialogue = true'); await s.frames(10); await s.page.eval('window.__pkE2E.skipDialogue = false');
        const got2 = scenes.includes('shop') ? await findInteract(s, 'sanctuary', shopMark, hits.s) : false;
        if (got2) { hits.s = got2; await shot(s, `shop-${vw}x${vh}.png`); } else if (scenes.includes('shop')) log('ERR no shop found', vw, vh);
      } catch (e) { log('ERR', vw, vh, e.message); }
      if (s) await s.chrome.kill9();
    }
  }
} finally { try { vite.kill('SIGKILL'); } catch {} }
log('SUMMARY', JSON.stringify(results.map((r) => [r.name, r.width + 'x' + r.height, r.bytes, r.sd, r.diffPct, r.ok])));
process.exit(0);
