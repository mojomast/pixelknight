#!/usr/bin/env node
// Card #77 WEB-A: save and continue survive a full browser restart, in a real Chrome profile.
//
//   npm run build
//   xvfb-run -a node scripts/e2e-restart.mjs [--port 4179] [--settle 150000] [--only case,case]
//
// Chrome (PK_CHROME, default /usr/bin/google-chrome) is started as a normal process with a persistent
// --user-data-dir (not an incognito context) and driven over the DevTools protocol (scripts/cdp.mjs, no
// dependencies). The built game (dist/) is served by `vite preview` on a fixed port: localStorage is per
// origin, so the port is part of where the save lives (case other-origin shows it).
//
// Cases, each printed as its own PASS/FAIL line; exit code 1 if any fails:
//   restart-killed   write a save (autosave), wait --settle ms, SIGKILL Chrome, relaunch the same profile:
//                    Continue is offered and the loaded adventure has the same area, score, shards, hp, verbs
//                    and position as the stored save.
//   other-origin     the same profile on another port offers no save (expected; documents the origin rule).
//   restart-quit     Quit to title, close Chrome the way a user does, relaunch: same checks.
//   storage-blocked  window.localStorage throws SecurityError (private mode / cookies blocked): the title shows
//                    #save-warning ("Saving is off ...") and the game still starts.
//   quota-full       setItem throws QuotaExceededError for the adventure key: #save-warning says "Could not save".
//
// Chrome does not write localStorage to disk at once: it batches commits (about 5 s after a write) and
// rate-limits them per origin, so while the game keeps saving, the newest save can sit in memory for a minute
// or more. A clean close flushes it; a SIGKILL or crash inside that window loses it. Measured with the game's
// own saves: lost after 15 s and 30 s, kept after 150 s, and kept on every clean close. restart-killed waits
// --settle ms (default 150 s) so it tests persistence, not that window. That window is itself a finding: the
// newest autosave of a crashed browser can be missing.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome } from './cdp.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Resolve vite the way node does (node_modules may sit beside the repo, not inside it).
const viteBin = () => join(createRequire(join(root, 'package.json')).resolve('vite').replace(/[\\/]dist[\\/].*$/, ''), 'bin/vite.js');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
const port = Number(opt('port', 4179));
const settleMs = Number(opt('settle', 150000));
const only = opt('only', '');
const RUN_KEY = 'pixel-knight-neon-run-v1';
const STEP = 120000;
let cdpPort = 9420;

async function startPreview(p) {
  const vite = spawn(process.execPath, [viteBin(), 'preview', '--port', String(p), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((ok, fail) => {
    const t = setTimeout(() => fail(new Error('vite preview did not start')), 30000);
    let out = '';
    const on = (d) => { out += String(d); if (/Local|127\.0\.0\.1/.test(String(d))) { clearTimeout(t); ok(); } };
    vite.stdout.on('data', on); vite.stderr.on('data', on);
    vite.on('exit', (c) => fail(new Error('vite preview exited ' + c + ': ' + out.slice(-600))));
  });
  return vite;
}

const launch = (profile) => launchChrome({ profile, port: cdpPort++ });
const url = (p) => `http://127.0.0.1:${p}/?e2e=1`;
const mode = (page) => page.eval('window.__pkE2E.state().mode');
// Screens (intro, results) listen for keydown on their own root, so send the key there as well as to the document.
const esc = (page) => page.eval(`(() => { const init = { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }; const r = document.querySelector('.pk-ends-screen'); if (r) r.dispatchEvent(new KeyboardEvent('keydown', init)); else document.dispatchEvent(new KeyboardEvent('keydown', init)); return true; })()`);

async function openTitle(page, p) {
  await page.goto(url(p));
  await page.waitFor('Boolean(window.__pkE2E)', STEP);
  await page.eval('window.__pkE2E.skipDialogue = true');
}
async function startAdventure(page) {
  await page.click('#play-btn');
  await page.waitFor("window.__pkE2E.state().mode !== 'title'", STEP);
  for (let i = 0; i < 20 && (await mode(page)) !== 'playing'; i++) { await esc(page); await page.sleep(300); }
  try {
    await page.waitFor("window.__pkE2E.state().mode === 'playing'", STEP);
  } catch (e) {
    const d = await page.eval(`JSON.stringify({ mode: window.__pkE2E.state().mode, screens: [...document.querySelectorAll('[aria-label]')].filter((n) => n.offsetParent).map((n) => n.className + '|' + n.getAttribute('aria-label')).slice(0, 8), errors: 0 })`).catch(() => '?');
    throw new Error(e.message + ' | ' + d + ' | page errors: ' + JSON.stringify(page.errors.slice(0, 3)));
  }
}
/** Play to a distinctive state: the Forge cleared, the Phase Step granted, standing off-centre. */
async function makeProgress(page) {
  await page.eval("window.__pkE2E.teleport('forge', 0, 0)");
  await page.waitFor("window.__pkE2E.state().area === 'forge'", STEP);
  for (let i = 0; i < 60; i++) {
    const s = await page.eval('window.__pkE2E.state()');
    if (s.roomCleared) break;
    if (s.mode !== 'playing') await esc(page);
    await page.eval('window.__pkE2E.defeatAll()');
    await page.sleep(300);
  }
  await page.eval("window.__pkE2E.grant('phase'), window.__pkE2E.teleport('forge', 2.5, 1.5)");
  // play time (and so the autosave timer) only runs while playing
  for (let i = 0; i < 20 && (await mode(page)) !== 'playing'; i++) { await esc(page); await page.sleep(300); }
  await page.sleep(500);
}
const progressView = (page) => page.eval(`(() => { const s = window.__pk.snap(); return { area: s.area, score: s.score, shards: s.runShards, hp: s.player.hp, maxHp: s.player.maxHp, verbs: s.verbs.slice().sort(), x: s.player.x, z: s.player.z, cleared: s.roomCleared }; })()`);
const savedView = (page) => page.eval(`(() => { const r = JSON.parse(localStorage.getItem(${JSON.stringify(RUN_KEY)}) || 'null'); return r && { area: r.area, score: r.score, shards: r.shards, hp: r.hp, maxHp: r.maxHp, verbs: r.verbs.slice().sort(), x: r.x, z: r.z }; })()`);
const waitForAutosave = (page) => page.waitFor(`(() => { const r = JSON.parse(localStorage.getItem(${JSON.stringify(RUN_KEY)}) || 'null'); return !!r && r.area === 'forge' && r.verbs.includes('phase'); })()`, STEP, 200);

function compare(before, after) {
  const bad = [];
  for (const k of ['area', 'score', 'shards', 'hp', 'maxHp']) if (before[k] !== after[k]) bad.push(`${k} ${before[k]} -> ${after[k]}`);
  if (JSON.stringify(before.verbs) !== JSON.stringify(after.verbs)) bad.push(`verbs ${before.verbs} -> ${after.verbs}`);
  for (const k of ['x', 'z']) if (Math.abs(before[k] - after[k]) > 0.5) bad.push(`${k} ${before[k].toFixed(2)} -> ${after[k].toFixed(2)}`);
  return bad;
}
async function continueAndRead(page) {
  const offered = await page.visible('#continue-btn');
  if (!offered) return { offered, loaded: null };
  await page.click('#continue-btn');
  await page.waitFor("window.__pkE2E.state().mode !== 'title'", STEP);
  for (let i = 0; i < 10 && (await mode(page)) !== 'playing'; i++) { await esc(page); await page.sleep(300); }
  await page.sleep(300);
  return { offered, loaded: await progressView(page) };
}

const results = [];
const record = (name, pass, detail) => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}: ${detail}`); };
const want = (name) => !only || only.split(',').includes(name);
const scratch = mkdtempSync(join(tmpdir(), 'pk-w77-'));

async function restartCase(name, end) {
  const profile = join(scratch, name);
  mkdirSync(profile, { recursive: true });
  let b = await launch(profile);
  try {
    await openTitle(b.page, port);
    await startAdventure(b.page);
    await makeProgress(b.page);
    await waitForAutosave(b.page);
    if (end === 'quit') {
      await esc(b.page); // pause menu
      await b.page.waitFor("(() => { const e = document.querySelector('#abandon-btn'); return !!e && e.getBoundingClientRect().width > 0; })()", STEP);
      await b.page.click('#abandon-btn');
      await b.page.waitFor("window.__pkE2E.state().mode === 'title'", STEP);
    }
    const saved = await savedView(b.page);
    if (!saved) { record(name, false, 'no save was written before the restart'); return; }
    if (end === 'kill') { await b.page.sleep(settleMs); await b.kill9(); } else { await b.close(); }
    b = await launch(profile);
    await openTitle(b.page, port);
    const after = await continueAndRead(b.page);
    if (!after.offered) { record(name, false, `Continue not offered after relaunch (${end === 'kill' ? 'settle ' + settleMs + ' ms' : 'normal close'})`); return; }
    const bad = compare(saved, after.loaded);
    const errs = b.page.errors.slice(0, 3);
    record(name, bad.length === 0 && errs.length === 0, bad.length ? 'loaded state differs: ' + bad.join(', ') : errs.length ? 'console errors: ' + errs.join(' | ') : `Continue offered and loaded ${JSON.stringify(after.loaded)}`);
    if (end === 'kill' && want('other-origin')) {
      await b.close();
      const other = await startPreview(port + 1);
      try {
        b = await launch(profile);
        await openTitle(b.page, port + 1);
        const offered = await b.page.visible('#continue-btn');
        record('other-origin', !offered, offered ? 'a save from another port was offered (unexpected)' : `port ${port + 1} offers no save: the save belongs to the origin (expected)`);
      } finally { other.kill(); }
    }
  } catch (e) {
    record(name, false, 'error: ' + e.message);
  } finally { await b.kill9().catch(() => {}); }
}

async function blockedCase() {
  const b = await launch(join(scratch, 'blocked'));
  try {
    await b.page.addInitScript("Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } });");
    await openTitle(b.page, port);
    const shown = await b.page.visible('#save-warning');
    const text = shown ? await b.page.eval("document.querySelector('#save-warning').textContent") : '';
    await startAdventure(b.page);
    record('storage-blocked', shown && /saving is off/i.test(text), `warning shown: ${shown}; text: "${String(text).trim()}"; game started: true`);
  } catch (e) {
    record('storage-blocked', false, 'error: ' + e.message);
  } finally { await b.kill9(); }
}

async function quotaCase() {
  const b = await launch(join(scratch, 'quota'));
  try {
    await b.page.addInitScript(`(() => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === ${JSON.stringify(RUN_KEY)}) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return real.call(this, k, v); }; })();`);
    await openTitle(b.page, port);
    await startAdventure(b.page);
    await makeProgress(b.page);
    await b.page.sleep(2500);
    const shown = await b.page.visible('#save-warning');
    const text = shown ? await b.page.eval("document.querySelector('#save-warning').textContent") : '';
    const stored = await b.page.eval(`localStorage.getItem(${JSON.stringify(RUN_KEY)})`);
    record('quota-full', shown && /could not save/i.test(text) && stored === null, `save stored: ${stored !== null}; warning shown: ${shown}; text: "${String(text).trim()}"`);
  } catch (e) {
    record('quota-full', false, 'error: ' + e.message);
  } finally { await b.kill9(); }
}

const vite = await startPreview(port);
try {
  if (want('restart-killed') || want('other-origin')) await restartCase('restart-killed', 'kill');
  if (want('restart-quit')) await restartCase('restart-quit', 'quit');
  if (want('storage-blocked')) await blockedCase();
  if (want('quota-full')) await quotaCase();
} finally {
  vite.kill();
  rmSync(scratch, { recursive: true, force: true });
}
console.log(`\n${results.filter((r) => r.pass).length}/${results.length} cases pass`);
process.exitCode = results.every((r) => r.pass) ? 0 : 1;
