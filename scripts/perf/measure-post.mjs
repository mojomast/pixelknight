#!/usr/bin/env node
// Measure the HD-2D post chain on one fixed scene (card #51).
//
//   npm run measure:post -- [--frames 15] [--rounds 5] [--repeat 1] [--out docs/pixel-knight/perf] [--write-doc]
//
// --repeat N runs the whole measurement N times and keeps the run whose DoF reduction is the median;
// every run's reduction is stored in dof.repeatReductionPct so the spread on a shared box is visible.
//
// It starts the Vite dev server, opens scripts/perf/post-bench.html in a Chromium that has no
// GPU (ANGLE + SwiftShader, the software rasteriser), times every variant round-robin, and writes
// post-budget.json, dof-before.png, dof-after.png and dof-side-by-side.png. With --write-doc it
// also refreshes the table between the markers in docs/pixel-knight/POST-BUDGET.md.
//
// Times from a software rasteriser are RATIOS. They rank the passes against each other on this
// machine; they are not hardware predictions. Needs playwright-core and a Chrome binary, which are
// not repo dependencies: set PK_PLAYWRIGHT_CORE (package folder) and PK_CHROME (binary path).
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pctReduction, renderTable, summarize, validateBudget } from './stats.mjs';
import { DOF_BASELINE, DOF_KERNEL, dofAvgFetches } from '../../src/core/dofkernel.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : dflt;
};
const frames = Number(opt('frames', 15));
const rounds = Number(opt('rounds', 5));
const outDir = resolve(root, opt('out', 'docs/pixel-knight/perf'));
const port = Number(opt('port', 5173));
const writeDoc = args.includes('--write-doc');
const repeat = Number(opt('repeat', 1));
const chrome = process.env.PK_CHROME || '/usr/bin/google-chrome';
const pwPath = process.env.PK_PLAYWRIGHT_CORE;

function loadPlaywright() {
  const require = createRequire(join(root, 'package.json'));
  try {
    return require(pwPath || 'playwright-core');
  } catch {
    console.error('playwright-core not found. Set PK_PLAYWRIGHT_CORE to its package folder (it is not a repo dependency).');
    process.exit(3);
  }
}

async function startVite() {
  const vite = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((ok, fail) => {
    const t = setTimeout(() => fail(new Error('vite did not start')), 30000);
    vite.stdout.on('data', (d) => { if (String(d).includes('ready')) { clearTimeout(t); ok(); } });
    vite.on('exit', (c) => fail(new Error('vite exited ' + c)));
  });
  return vite;
}

const dataUrlToBuffer = (u) => Buffer.from(u.split(',')[1], 'base64');
// The box is shared, so contention only ever ADDS time: the lower quartile is steadier than the median.
const med = (a) => summarize(a).p25;

const { chromium } = loadPlaywright();

async function measureOnce(browser) {
  const samples = {};
  let info, before, after, cmp;
  for (const order of ['before-first', 'after-first']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', (e) => console.error('pageerror', String(e).slice(0, 300)));
    await page.goto(`http://127.0.0.1:${port}/scripts/perf/post-bench.html?order=${order}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__bench?.ready, null, { timeout: 180000 });
    const got = await page.evaluate(([f, r]) => window.__bench.measure(f, r), [frames, rounds]);
    for (const [id, list] of Object.entries(got)) (samples[id] ||= []).push(...list);
    if (order === 'before-first') {
      info = await page.evaluate(() => ({ backend: window.__bench.backend, resolution: window.__bench.resolution, focusY: window.__bench.focusY, blur: window.__bench.blur }));
      before = await page.evaluate(() => window.__bench.shot('tier:high:before'));
      after = await page.evaluate(() => window.__bench.shot('tier:high:after'));
      cmp = await page.evaluate(([a, b]) => window.__bench.compare(a, b), [before, after]);
    }
    await page.close();
  }
  return { info, samples, before, after, cmp };
}

const round1 = (x) => Math.round(x * 100) / 100;

function buildBudget(result) {
  const ms = (id) => med(result.samples[id]);
  const delta = (id) => Math.max(0.01, ms(id) - ms('pass:scene'));
  const b = {
    schema: 1,
    card: 51,
    method: {
      rasteriser: 'SwiftShader via ANGLE (software, no GPU), three.js WebGL2 backend',
      unit: 'ms on a software rasteriser: use as ratios only, not hardware numbers',
      resolution: result.info.resolution,
      frames,
      rounds,
      focusY: result.info.focusY,
      scene: 'seeded synthetic diorama: floor, 90 boxes (every ninth emissive), one capsule hero; fixed camera; no shadows',
      estimator: 'lower quartile (p25) of frames x rounds samples per variant, variants visited round-robin, pooled over two build orders (before-first and after-first) to cancel creation-order bias; a pass costs its isolated chain minus the scene-only chain',
    },
    passes: {
      scene: { ms: round1(ms('pass:scene')) },
      dof: { before: { ms: round1(delta('pass:dof:before')) }, after: { ms: round1(delta('pass:dof:after')) } },
      bloom: { ms: round1(delta('pass:bloom')) },
      lut: { ms: round1(delta('pass:lut')) },
      gtao: { ms: round1(delta('pass:gtao')) },
    },
    tiers: Object.fromEntries(['low', 'medium', 'high', 'ultra'].map((t) => [t, {
      active: t === 'low' ? ['scene', 'lut'] : t === 'ultra' ? ['scene', 'dof', 'bloom', 'lut', 'gtao'] : ['scene', 'dof', 'bloom', 'lut'],
      totalBefore: round1(ms(`tier:${t}:before`)),
      totalAfter: round1(ms(`tier:${t}:after`)),
    }])),
    dof: {
      fetchesBefore: 1 + DOF_BASELINE.taps.length,
      fetchesAfterAvg: Math.round(dofAvgFetches(DOF_KERNEL, result.info.focusY, result.info.blur) * 100) / 100,
      reductionPct: 0,
      psnrDb: Math.round(result.cmp.psnrDb * 10) / 10,
      focusY: result.info.focusY,
    },
  };
  b.dof.reductionPct = pctReduction(b.passes.dof.before.ms, b.passes.dof.after.ms);
  return b;
}

const vite = await startVite();
const runs = [];
try {
  const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (let i = 0; i < repeat; i++) {
    const result = await measureOnce(browser);
    runs.push({ result, budget: buildBudget(result) });
    console.error(`run ${i + 1}/${repeat}: DoF cost reduced by ${runs[i].budget.dof.reductionPct}%`);
  }
  await browser.close();
} finally {
  vite.kill();
}
const sorted = [...runs].sort((x, y) => x.budget.dof.reductionPct - y.budget.dof.reductionPct);
const { result, budget } = sorted[Math.floor((sorted.length - 1) / 2)];
if (runs.length > 1) budget.dof.repeatReductionPct = sorted.map((r) => r.budget.dof.reductionPct);

const errors = validateBudget(budget);
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'post-budget.json'), JSON.stringify(budget, null, 2) + '\n');
writeFileSync(join(outDir, 'dof-before.png'), dataUrlToBuffer(result.before));
writeFileSync(join(outDir, 'dof-after.png'), dataUrlToBuffer(result.after));
writeFileSync(join(outDir, 'dof-side-by-side.png'), dataUrlToBuffer(result.cmp.sideBySide));
if (writeDoc) {
  const docPath = join(root, 'docs/pixel-knight/POST-BUDGET.md');
  const doc = readFileSync(docPath, 'utf8');
  const next = doc.replace(/<!-- table:start -->\n[\s\S]*?\n<!-- table:end -->/, () => `<!-- table:start -->\n${renderTable(budget).trim()}\n<!-- table:end -->`);
  writeFileSync(docPath, next);
}
console.log(renderTable(budget));
if (errors.length) {
  console.error('budget is not valid:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
