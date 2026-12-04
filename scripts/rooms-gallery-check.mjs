#!/usr/bin/env node
// Check for the room-mechanics gallery (card #148). No browser needed for the default run:
//   node --experimental-strip-types --no-warnings scripts/rooms-gallery-check.mjs
// It verifies that every registered element's autopilot clears its pure core and replays identically, that
// ROOM-MECHANICS.md documents all 14 elements and marks the built ones, and that the multi-page build wiring
// is in place. With `--shots <dir>` it also serves dist/ locally and takes one headless-Chrome screenshot per
// built element from `mechanics.html?el=<id>&auto=1` (needs a prior `npm run build` and google-chrome).
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const bad = (m) => problems.push(m);

const { MECHANICS, PLANNED } = await import('../src/rooms/mechanics/index.ts');
const { runAutopilot } = await import('../src/core/mechanics/common.ts');

const IDS = [...MECHANICS.map((m) => m.id), ...PLANNED];
if (IDS.length !== 14 || new Set(IDS).size !== 14) bad(`registry plus planned list has ${IDS.length} ids, want 14 distinct`);

for (const m of MECHANICS) {
  const core = (await import(`../src/core/mechanics/${m.id}.ts`)).core;
  const a = runAutopilot(core).result;
  const b = runAutopilot(core).result;
  if (a.status !== 'done') bad(`${m.id}: autopilot ended ${a.status}`);
  if (a.checksum !== b.checksum || a.events.join('|') !== b.events.join('|')) bad(`${m.id}: replay differs`);
  console.log(`${m.id}: ${a.status} in ${a.frames} frames (${(a.frames / 60).toFixed(1)} s), checksum ${a.checksum}`);
}

const doc = readFileSync(join(root, 'docs/pixel-knight/ROOM-MECHANICS.md'), 'utf8');
for (const id of IDS) {
  if (!new RegExp(`^### ${id} `, 'm').test(doc)) bad(`ROOM-MECHANICS.md has no section heading for ${id}`);
  const row = doc.split('\n').find((l) => l.startsWith('|') && l.includes(`\`${id}\``));
  if (!row) { bad(`ROOM-MECHANICS.md summary table has no row for ${id}`); continue; }
  const built = MECHANICS.some((m) => m.id === id);
  if (built && !/\bbuilt\b/.test(row)) bad(`${id} is registered but its table row does not say built`);
  if (!built && /\bbuilt\b/.test(row)) bad(`${id} is not registered but its table row says built`);
}

if (!existsSync(join(root, 'mechanics.html'))) bad('mechanics.html is missing');
else if (!readFileSync(join(root, 'mechanics.html'), 'utf8').includes('/src/rooms/mechanics/gallery.ts')) bad('mechanics.html does not load the gallery');
const vite = readFileSync(join(root, 'vite.config.ts'), 'utf8');
if (!/index: 'index\.html'/.test(vite) || !/mechanics: 'mechanics\.html'/.test(vite)) bad('vite.config.ts build.rollupOptions.input lacks index and mechanics');
const gameLines = readFileSync(join(root, 'src/game.ts'), 'utf8').split('\n').length - 1;
console.log(`src/game.ts lines: ${gameLines}`);
if (/rooms\/mechanics/.test(readFileSync(join(root, 'src/game.ts'), 'utf8'))) bad('src/game.ts references the gallery');

const shotsAt = process.argv.indexOf('--shots');
if (shotsAt > 0) {
  const out = process.argv[shotsAt + 1];
  const dist = join(root, 'dist');
  if (!out) bad('--shots needs a directory');
  else if (!existsSync(join(dist, 'mechanics.html'))) bad('dist/mechanics.html missing: run npm run build first');
  else {
    mkdirSync(out, { recursive: true });
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css' };
    const server = createServer((req, res) => {
      const path = join(dist, new URL(req.url, 'http://x').pathname);
      if (!path.startsWith(dist) || !existsSync(path)) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const port = server.address().port;
    // Seconds of autopilot to pre-play (`&ff=`) so each shot is mid-action.
    const MOMENT = { 'spike-gate-dash-window': 2.7, 'spike-pit-lure': 1.4, 'primed-egg-blast': 2.5 };
    for (const m of MECHANICS) {
      const file = join(out, `${m.id}.png`);
      // Async spawn: the server above lives in this process and must keep answering while Chrome loads.
      const r = await new Promise((done) => {
        const p = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--window-size=1280,720', '--virtual-time-budget=200', `--screenshot=${file}`, `http://127.0.0.1:${port}/mechanics.html?el=${m.id}&auto=1&ff=${MOMENT[m.id] ?? 2}`], { stdio: ['ignore', 'ignore', 'pipe'] });
        let err = '';
        p.stderr.on('data', (d) => { err += d; });
        const t = setTimeout(() => p.kill('SIGKILL'), 45000);
        p.on('close', (status) => { clearTimeout(t); done({ status, stderr: err }); });
      });
      if (r.status !== 0 || !existsSync(file)) bad(`${m.id}: screenshot failed (${r.stderr.split('\n').slice(-3).join(' ')})`);
      else console.log(`shot ${file}`);
    }
    server.close();
  }
}

for (const p of problems) console.log(`PROBLEM ${p}`);
console.log(`${MECHANICS.length} built, ${PLANNED.length} planned, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
