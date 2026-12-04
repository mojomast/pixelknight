#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHROME_FLAGS, CHROME_FLAGS_HARDWARE, defaultChrome, launchChrome } from '../cdp.mjs';
import { decodePng } from '../packet/png.mjs';
import { cells, judgeCell, machineClass, renderMatrix } from './report.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

// Resolve vite the way node does (node_modules may sit beside the repo, not inside it).
const viteBin = () => join(createRequire(join(root, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : dflt;
};
const outDir = resolve(root, opt('out', 'docs/pixel-knight/render-matrix'));
const frameCount = Math.max(1, Number(opt('frames', 120)) || 120);
const vitePort = Number(opt('port', 5174));
const cdpBase = Number(opt('cdp-port', 9300));
const writeDoc = args.includes('--write-doc');
const readback = args.includes('--readback');
// --hardware (card #144): run on this machine's own GPU (no SwiftShader flags) and print one
// FIRSTFRAME-HW summary line to paste back. `npm run render:hw` is this with --frames 30.
const hardware = args.includes('--hardware');
const chromePath = defaultChrome();
const chromeFlags = hardware ? CHROME_FLAGS_HARDWARE : CHROME_FLAGS;
const OPTS_KEY = 'pixel_knight_neon_opts_v1'; // gitleaks:allow (a localStorage key name, same as src/meta.ts)
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const rendererExpr = `(() => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  } catch {
    return null;
  }
})()`;

function optsScript(tier) {
  return `(() => {
    try {
      const key = ${JSON.stringify(OPTS_KEY)};
      const raw = localStorage.getItem(key);
      const base = raw ? JSON.parse(raw) : {};
      localStorage.setItem(key, JSON.stringify({ ...base, quality: ${JSON.stringify(tier)}, grade: 'hd2d' }));
    } catch {}
  })()`;
}

async function startVite() {
  const vite = spawn(
    process.execPath,
    [viteBin(), '--port', String(vitePort), '--host', '127.0.0.1', '--strictPort'],
    { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, BROWSER: 'none' } },
  );
  let viteOut = '';
  vite.stdout.on('data', (d) => { viteOut += String(d); });
  vite.stderr.on('data', (d) => { viteOut += String(d); });
  try {
    await new Promise((done, fail) => {
      const timer = setTimeout(() => fail(new Error('vite did not start')), 30000);
      vite.stdout.on('data', (data) => {
        if (String(data).includes('ready')) {
          clearTimeout(timer);
          done();
        }
      });
      vite.on('exit', (code) => fail(new Error('vite exited ' + code + ': ' + viteOut.slice(-600))));
    });
  } catch (error) {
    try {
      vite.kill('SIGKILL');
    } catch {}
    throw error;
  }
  return vite;
}

function frameWait(page, count) {
  return page.eval(
    `new Promise((resolve) => {
      let left = ${count};
      const step = () => {
        left -= 1;
        if (left <= 0) resolve(true);
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })`,
    { timeout: 180000 },
  );
}

function collectFrames(page, count) {
  return page.eval(
    `new Promise((resolve) => {
      const out = [];
      let last = null;
      const step = (now) => {
        if (last !== null) out.push(now - last);
        last = now;
        if (out.length >= ${count}) resolve(out);
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })`,
    { timeout: 600000 },
  );
}

function diffShare(a, b) {
  const left = decodePng(a);
  const right = decodePng(b);
  if (left.width !== right.width || left.height !== right.height) {
    throw new Error('screenshot size mismatch');
  }
  const total = left.width * left.height;
  if (total === 0) return null;
  let changed = 0;
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (
      Math.abs(left.rgba[o] - right.rgba[o]) > 8 ||
      Math.abs(left.rgba[o + 1] - right.rgba[o + 1]) > 8 ||
      Math.abs(left.rgba[o + 2] - right.rgba[o + 2]) > 8
    ) {
      changed += 1;
    }
  }
  return changed / total;
}

function readbackDiff(a, b, threshold = 8) {
  if (!a || !b) return null;
  if (a.w !== b.w || a.h !== b.h) throw new Error('readback size mismatch');
  const total = a.w * a.h;
  if (total === 0) return null;
  let changed = 0;
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (
      Math.abs(a.data[o] - b.data[o]) > threshold ||
      Math.abs(a.data[o + 1] - b.data[o + 1]) > threshold ||
      Math.abs(a.data[o + 2] - b.data[o + 2]) > threshold
    ) {
      changed += 1;
    }
  }
  return changed / total;
}

function insertReadbackColumn(table, judged) {
  let row = 0;
  return table
    .split('\n')
    .map((line) => {
      if (!line.startsWith('|')) return line;
      const parts = line.split('|');
      if (parts.length < 4) return line;
      if (line.startsWith('| backend ')) {
        parts.splice(parts.length - 2, 0, ' readback diff ');
        return parts.join('|');
      }
      if (/^\|\s*---/.test(line)) {
        parts.splice(parts.length - 2, 0, '---');
        return parts.join('|');
      }
      const cell = judged[row++];
      const value = cell && typeof cell.readbackDiff === 'number'
        ? `${(cell.readbackDiff * 100).toFixed(1)}%`
        : 'n/a';
      parts.splice(parts.length - 2, 0, ' ' + value + ' ');
      return parts.join('|');
    })
    .join('\n');
}

async function dismissIntro(page) {
  for (let i = 0; i < 10; i++) {
    const present = await page.eval(
      `Boolean(document.querySelector('.pk-ends-screen[aria-label="Introduction"]'))`,
    );
    if (!present) return true;
    await page.eval(`(() => {
      const init = { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true };
      const root = document.querySelector('.pk-ends-screen[aria-label="Introduction"]');
      if (root) root.dispatchEvent(new KeyboardEvent('keydown', init));
      document.dispatchEvent(new KeyboardEvent('keydown', init));
      return true;
    })()`);
    await page.press('Escape', 'Escape');
    await sleep(200);
  }
  return !(await page.eval(
    `Boolean(document.querySelector('.pk-ends-screen[aria-label="Introduction"]'))`,
  ));
}

async function cycleGradeTo(page, target) {
  for (let i = 0; i < 8; i++) {
    const grade = await page.eval('(() => { try { return window.__pk.snap().grade; } catch { return null; } })()');
    if (grade === target) return true;
    await page.press('p', 'KeyP');
    await frameWait(page, 2);
  }
  return (await page.eval('(() => { try { return window.__pk.snap().grade; } catch { return null; } })()')) === target;
}

async function measureCell(spec, index) {
  const profile = mkdtempSync(join(tmpdir(), 'pk-render-matrix-'));
  const cell = {
    backend: spec.backend,
    tier: spec.tier,
    booted: false,
    actualBackend: null,
    consoleErrors: [],
    firstFrameMs: null,
    frameMs: [],
    gradeDiff: null,
  };
  const notes = [];
  let chrome = null;
  let page = null;
  let chromeVersion = null;
  let renderer = null;

  try {
    chrome = await launchChrome({ profile, port: cdpBase + index, chrome: chromePath, flags: chromeFlags });
    page = chrome.page;
    chromeVersion = chrome.version ? String(chrome.version) : null;
    await page.addInitScript(optsScript(spec.tier));

    const query = spec.backend === 'webgl2' ? '?e2e=1&gl=1' : '?e2e=1';
    const url = `http://127.0.0.1:${vitePort}/${query}`;
    const deadline = Date.now() + 60000;
    const started = Date.now();
    try {
      await page.goto(url, { timeout: Math.max(1000, deadline - Date.now()) });
      await page.waitFor(
        `(async () => {
          if (!window.__pk) return false;
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          return true;
        })()`,
        Math.max(1000, deadline - Date.now()),
      );
      cell.firstFrameMs = Date.now() - started;
      cell.booted = true;
    } catch {
      cell.firstFrameMs = null;
      cell.booted = false;
      notes.push('boot timeout');
    }

    if (cell.booted) {
      renderer = await page.eval(rendererExpr).catch(() => null);
      const snap = await page.eval(
        '(() => { try { return window.__pk.snap(); } catch { return null; } })()',
      );
      cell.actualBackend = snap?.backend ?? null;
      const actualQuality = snap?.quality ?? null;
      if (actualQuality !== spec.tier) {
        notes.push(`quality ${actualQuality ?? 'unknown'}, expected ${spec.tier}`);
      }

      try {
        await page.waitFor('window.__pkE2E', 30000);
        await page.eval('window.__pkE2E.skipDialogue = true');
        await page.click('#play-btn');
        await page.waitFor("window.__pkE2E.state().mode !== 'title'", 60000);
        await dismissIntro(page);
        const entered = await page.eval("window.__pkE2E.teleport('forge')");
        if (!entered) throw new Error('teleport to forge failed');
        await page.waitFor("window.__pkE2E.state().area === 'forge'", 60000);
        await frameWait(page, 30);
        cell.frameMs = await collectFrames(page, frameCount);

        const hd2d = await page.screenshot();
        mkdirSync(outDir, { recursive: true });
        const shotName = `${spec.backend}-${spec.tier}.png`;
        writeFileSync(join(outDir, shotName), hd2d);
        cell.screenshot = shotName;

        const hd2dReadback = readback
          ? await page.eval('window.__pkE2E.readback()').catch(() => null)
          : null;

        if (!(await cycleGradeTo(page, 'clean'))) throw new Error('could not switch grade to clean');
        await frameWait(page, 2);
        const clean = await page.screenshot();
        cell.gradeDiff = diffShare(hd2d, clean);

        if (readback) {
          const cleanReadback = await page.eval('window.__pkE2E.readback()').catch(() => null);
          cell.readbackDiff = readbackDiff(hd2dReadback, cleanReadback);
        }
      } catch (error) {
        notes.push('driver: ' + (error instanceof Error ? error.message : String(error)));
      }
    }
  } catch (error) {
    notes.push('driver: ' + (error instanceof Error ? error.message : String(error)));
  } finally {
    if (page) cell.consoleErrors = [...page.errors];
    if (chrome) {
      try {
        await chrome.kill9();
      } catch {}
    }
    rmSync(profile, { recursive: true, force: true });
  }

  return { cell, notes, chromeVersion, renderer };
}

const list = cells();
const outcomes = [];
let measuredChrome = null;
let measuredRenderer = null;
let vite = null;

try {
  vite = await startVite();
  for (let index = 0; index < list.length; index++) {
    const spec = list[index];
    const outcome = await measureCell(spec, index);
    outcomes.push({ spec, outcome });
    if (!measuredChrome && outcome.chromeVersion) measuredChrome = outcome.chromeVersion;
    if (!measuredRenderer && outcome.renderer) measuredRenderer = outcome.renderer;
  }
} finally {
  if (vite) {
    try {
      vite.kill('SIGKILL');
    } catch {}
  }
}

const measuredOn = `${measuredChrome ?? 'unknown Chrome'} · ${measuredRenderer ?? 'unknown renderer'}`;
const measuredMachineClass = machineClass(measuredOn);
const judged = outcomes.map(({ spec, outcome }) => {
  const judgedCell = judgeCell(outcome.cell, { machineClass: measuredMachineClass });
  for (const note of outcome.notes) judgedCell.reasons.push(note);
  if (outcome.notes.length > 0) judgedCell.pass = false;
  console.error(`${spec.backend}/${spec.tier}: ${judgedCell.pass ? 'PASS' : 'FAIL'}`);
  return judgedCell;
});
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, 'matrix.json'),
  JSON.stringify({ measuredOn, cells: judged }, null, 2) + '\n',
);
const table = readback
  ? insertReadbackColumn(renderMatrix(judged, { measuredOn }), judged)
  : renderMatrix(judged, { measuredOn });

if (writeDoc) {
  const docPath = join(root, 'docs/pixel-knight/RENDER-MATRIX.md');
  const doc = readFileSync(docPath, 'utf8');
  const next = doc.replace(
    /<!-- render-matrix:start -->\n[\s\S]*?\n<!-- render-matrix:end -->/,
    () => `<!-- render-matrix:start -->\n${table.trim()}\n<!-- render-matrix:end -->`,
  );
  writeFileSync(docPath, next);
}

console.log(table);
if (hardware) {
  const firsts = judged.map((cell) => cell.firstFrameMs).filter((ms) => typeof ms === 'number');
  const worst = firsts.length ? Math.max(...firsts) : null;
  const over = firsts.filter((ms) => ms >= 3000).length;
  if (measuredMachineClass !== 'hardware') {
    console.log(`WARNING: renderer is "${measuredRenderer ?? 'unknown'}", which is not a hardware GPU; this run cannot confirm the hardware limit.`);
  }
  console.log(`FIRSTFRAME-HW class=${measuredMachineClass} renderer="${measuredRenderer ?? 'unknown'}" chrome="${measuredChrome ?? 'unknown'}" cells=${judged.length} booted=${judged.filter((cell) => cell.booted).length} maxFirstFrameMs=${worst ?? 'none'} over3000=${over}`);
}
process.exit(0);
