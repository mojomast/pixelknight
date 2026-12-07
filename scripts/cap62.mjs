// Card #62 screenshot helper (Board Runner, scratch; run inside a pixelknight-gates check bee under xvfb-run).
// Renders the real results card (src/endscreens.ts showStats) on a dark page via the vite dev server and
// captures it with prefers-color-scheme: dark emulated. Usage: node cap62.mjs <outDir> <name.png>
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { deflateSync, crc32 } from 'node:zlib';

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


const root = process.cwd();
const { launchChrome } = await import(join(root, 'scripts/cdp.mjs'));
const { decodePng } = await import(join(root, 'scripts/packet/png.mjs'));
const outDir = resolve(process.argv[2] || '/tmp/shots');
const name = process.argv[3] || 'results-dark.png';
mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('CAP', ...a);
writeFileSync(join(root, 'shot62.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="dark"><title>results</title>
<style>html,body{margin:0;height:100%;background:#05070d;}</style></head><body>
<script type="module">
import { showStats } from '/src/endscreens.ts';
import { emptyStats, ACHIEVEMENTS } from '/src/achievements.ts';
const s = { ...emptyStats(), time: 2843, deaths: 3, kills: 214, lore: 9, secrets: 4, maxCombo: 27, damageTaken: 41, areas: 22, bossDown: true };
window.__screen = showStats(s, { completion: 82, newAchievements: ACHIEVEMENTS.slice(0, 2).map((a) => a.id) });
window.__ready = true;
</script></body></html>`);
const port = 5199;
const viteBin = join(createRequire(join(root, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
const vite = spawn(process.execPath, [viteBin, '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => { vout += d; }); vite.stderr.on('data', (d) => { vout += d; });
for (let i = 0; i < 100; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/shot62.html`); if (r.ok) break; } catch {} await sleep(300); }
const [vw, vh] = (process.env.CAP_SIZE || '1280x800').split('x').map(Number);
const profile = mkdtempSync(join(tmpdir(), 'pk-cap-'));
const chrome = await launchChrome({ profile, port: 9400 + Math.floor(Math.random() * 400), chrome: process.env.PK_CHROME || 'google-chrome' });
try {
  const page = chrome.page;
  await page.s.send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 1, mobile: false });
  await page.s.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await page.goto(`http://127.0.0.1:${port}/shot62.html`);
  await page.waitFor('window.__ready === true', 60000);
  await sleep(1500);
  if (process.env.CAP_SCROLL) await page.eval(`(() => { const c = document.querySelector('.pk-ends-results-card'); const r = document.querySelector('.pk-ends-results-screen'); for (const el of [c, r]) if (el) el.scrollTop = el.scrollHeight; return true; })()`);
  await sleep(300);
  const info = await page.eval(`JSON.stringify({ dark: matchMedia('(prefers-color-scheme: dark)').matches, buttons: [...document.querySelectorAll('.pk-ends-result-actions button')].map((b) => b.textContent.trim() + (b.classList.contains('pk-ends-primary') ? '*' : '') + (document.activeElement === b ? '[focus]' : '')), hint: (document.querySelector('.pk-ends-hint') || {}).textContent })`);
  log('INFO', info);
  let buf = await page.screenshot(); const st = stats(buf);
  const rawBytes = buf.length; buf = quantPng(buf);
  writeFileSync(join(outDir, name), buf);
  log('SHOT', JSON.stringify({ name, rawBytes, bytes: buf.length, sha: createHash('sha256').update(buf).digest('hex'), ...st }));
} catch (e) { log('ERR', String(e && e.stack || e).slice(0, 800)); log('VITE', vout.slice(-400)); process.exitCode = 1; }
finally { await chrome.kill9(); vite.kill('SIGKILL'); }
process.exit(process.exitCode || 0);
