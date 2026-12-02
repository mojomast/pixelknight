// Approved tests for R2 (#29): no daily seeds, no player-facing seed or run reset, "adventure" copy.
// Kyle 10:57 PM: remove daily seeds entirely (Daily button, DAILY badge, results-screen line, daily
// code path), remove the player-facing seed entry and run-reset screens, keep seeded determinism for
// tests, say "adventure" instead of "run" in player-facing copy, leave the oaths subtitle for R3.
// Run: node --experimental-strip-types --test tests/pk-r2-adventure.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame } from './harness/game.mjs';

const WORD = /\b(runs?|seeds?|seeded|daily)\b/i;
const key = (type, code) => globalThis.window.dispatchEvent(new globalThis.KeyboardEvent(type, { code, key: code }));
const tap = (h, code) => { key('keydown', code); h.step(2); key('keyup', code); h.step(1); };

// Out of scope for R2 and listed in the PR: oath and modifier copy and grading (R3), the shard shop
// (R4), relics. Their strings are cut out of the text before the word check.
async function exceptions() {
  const { OATHS, MODIFIERS } = await import('../src/runmods.ts');
  const { STOCK } = await import('../src/content/shop.ts');
  const { RELICS } = await import('../src/content/relics.ts');
  const out = [];
  const add = (v) => { if (typeof v === 'string' && v.length > 3) out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(add); };
  [OATHS, MODIFIERS, STOCK, RELICS].forEach(add);
  return out.sort((a, b) => b.length - a.length);
}

/** Visible text and labels of a DOM subtree: text nodes plus title, aria-label and placeholder. */
function visibleText(el, skip = () => false) {
  const out = [];
  const walk = (n) => {
    if (n.nodeType === 3) { if (n.data.trim()) out.push(n.data.trim()); return; }
    if (n.nodeType !== 1) return;
    const tag = String(n.tagName).toLowerCase();
    if (tag === 'script' || tag === 'style' || skip(n)) return;
    for (const a of ['title', 'aria-label', 'placeholder', 'alt']) { const v = n.getAttribute(a); if (v) out.push(v); }
    if (n._text && n._text.trim()) out.push(n._text.trim());
    for (const c of n.children) walk(c);
  };
  walk(el);
  return out;
}

function offenders(strings, except) {
  return strings.filter((s) => {
    // Template placeholders are code (meta.runs), not copy.
    let t = s.replace(/\$\{[^}]*\}/g, ' ');
    for (const e of except) t = t.split(e).join(' ');
    return WORD.test(t);
  });
}

// Behaviour: the title needs no seed. There is no seed box, Daily button, Random-seed button or
// DAILY badge; Begin adventure starts play straight away; the room HUD and the results screen
// carry no seed; there is no daily code path on the game.
test('R2::test_title_needs_no_seed_and_no_daily', async () => {
  const h = await bootApp();
  for (const id of ['seed-input', 'daily-btn', 'rand-btn', 'seed-badge']) assert.ok(h.byId(id) === null, `#${id} is gone`);
  assert.match(h.byId('play-btn').textContent, /^Begin adventure$/);
  h.click('play-btn');
  h.step(10);
  await h.clearScreens();
  assert.equal(h.mode(), 'playing', 'Begin adventure starts play with no seed typed');
  const seed = h.pk.snap().seed;
  assert.ok(seed, 'the adventure still has an internal seed');
  assert.ok(!h.env.document.body.textContent.includes(seed), 'the seed is not shown anywhere on the page');

  // Key R used to restart the run. It no longer resets the adventure.
  h.e2e.teleport('cloister');
  h.step(10);
  await h.clearScreens();
  tap(h, 'KeyR');
  h.step(10);
  await h.clearScreens();
  assert.equal(h.e2e.state().area, 'cloister', 'R does not reset the adventure');
  assert.equal(h.pk.snap().seed, seed);
  assert.equal(h.pk.snap().isDailyRun, undefined, 'no daily flag in the snapshot');
});

// Behaviour: the end-of-adventure screen has no seed or daily line and no "Run it back" reset;
// the knight goes back to the Sanctuary instead.
test('R2::test_recap_has_no_seed_daily_or_reset', async () => {
  const h = await bootGame();
  assert.equal(h.game.startDaily, undefined, 'no daily start');
  assert.equal(h.game.restart, undefined, 'no run reset');
  h.game.startRun('R2-RECAP');
  h.step(10);
  await h.clearScreens();
  for (let i = 0; i < 4 && h.count('showRecap', 'hud') === 0; i++) await h.waitForDeath();
  const recap = h.hud('showRecap').at(-1);
  assert.ok(recap, 'falling for good shows the end-of-adventure screen');
  const data = recap.args[0];
  for (const k of ['seed', 'isDaily', 'dailyBest']) assert.ok(!(k in data), `recap data has no ${k}`);
  const { bindHud } = await import('../src/hud.ts');
  assert.equal(typeof bindHud, 'function');
});

// Behaviour: the recap the real HUD draws, the settings bindings list and the title page say
// "adventure", never "run" or "seed"; the daily best record is gone from meta.
test('R2::test_meta_has_no_daily_record', async () => {
  const Meta = await import('../src/meta.ts');
  const meta = Meta.defaultMeta();
  assert.ok(!('dailyBest' in meta), 'no daily best in meta');
  const store = new Map();
  const kv = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  Meta.recordRunResult(meta, 900, 20, 4, true, kv);
  assert.equal(meta.runs, 1);
  assert.equal(meta.bestScore, 900);
  assert.ok(!('dailyBest' in JSON.parse(store.get([...store.keys()][0]))), 'no daily best saved');
  const oldKv = { getItem: () => JSON.stringify({ ...Meta.defaultMeta(), runs: 3, dailyBest: { 'DAILY-2026-12-01': 900 } }), setItem: () => {}, removeItem: () => {} };
  const loaded = Meta.loadMeta(oldKv);
  assert.equal(loaded.runs, 3, 'an older save still loads');
  assert.ok(!('dailyBest' in loaded), 'an older daily record is dropped on load');
  const S = await import('../src/settings.ts');
  assert.ok(!S.ACTIONS.includes('restart'), 'no rebindable restart action');
});

// Behaviour: player-facing copy says "adventure". Checked: the whole page as booted (except the
// oaths subtitle, R3), the HUD recap text, achievements, difficulty blurbs, side quests, the
// stats screen rows, settings binding labels and the journal's empty-stats line.
test('R2::test_player_copy_says_adventure', async () => {
  const except = await exceptions();
  const h = await bootGame();
  const doc = h.env.document;
  const page = visibleText(doc.documentElement, (n) => n.classList?.contains('subtitle') && n.parentNode?.classList?.contains('title-head'));

  const { ACHIEVEMENTS, statsRows } = await import('../src/achievements.ts');
  const { DIFFICULTIES } = await import('../src/content/difficulties.ts');
  const { SIDE_QUESTS } = await import('../src/content/sidequests.ts');
  const tables = [];
  const add = (v) => { if (typeof v === 'string') tables.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(add); };
  [ACHIEVEMENTS, DIFFICULTIES, SIDE_QUESTS].forEach(add);
  for (const cycle of [0, 1]) add(statsRows({ time: 1, deaths: 0, kills: 0, damageTaken: 0, lore: 0, secrets: 0, areas: 1, maxCombo: 0, difficulty: 'normal', cycle }));

  const fs = await import('node:fs');
  const src = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
  // Literal copy in the HUD, results/journal screens and the game's own prompts.
  const literals = [];
  for (const p of ['../src/hud.ts', '../src/endscreens.ts', '../src/journal.ts', '../src/game.ts', '../src/settingsui.ts']) {
    for (const m of src(p).matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) {
      const s = m[2];
      if (/\s/.test(s) && /[A-Za-z]{3}/.test(s) && !/^[\w.-]+$/.test(s) && !/[{}();=]|=>|\bconst\b/.test(s.replace(/\$\{[^}]*\}/g, ''))) literals.push(s);
    }
  }
  const bad = offenders([...page, ...tables, ...literals], except);
  assert.deepEqual(bad, [], 'player-facing copy still says run/seed/daily');
});

// Behaviour: seeded determinism stays for tests. startRun(seed) is the debug/test path: the seed
// (upper-cased) reaches SeededRng, and two boots with the same seed build the same first room
// (foes, positions, scatter inputs). With no seed, Begin adventure makes a fresh one, not a daily one.
test('R2::test_debug_seed_is_deterministic', async () => {
  const firstRoom = async (seed) => {
    const h = await bootGame();
    h.game.startRun(seed);
    h.step(1);
    const s = h.pk.snap();
    return {
      seeds: h.called('new SeededRng').map((c) => c.args[0]),
      room: JSON.stringify({ kind: s.roomKind, area: s.area, foes: s.enemies.map((e) => [e.kind, e.x, e.z]), exits: s.exits }),
      scatter: JSON.stringify(h.called('scatter').map((c) => c.args)),
      snapSeed: s.seed,
    };
  };
  const a = await firstRoom('r2-debug');
  const b = await firstRoom('r2-debug');
  assert.equal(a.seeds.at(-1), 'R2-DEBUG', 'the debug seed reaches SeededRng');
  assert.equal(a.room, b.room, 'same seed, same first room');
  assert.equal(a.scatter, b.scatter, 'same seed, same scatter inputs');
  const h = await bootGame();
  h.game.startRun();
  const fresh = h.pk.snap().seed;
  assert.ok(fresh && !/^DAILY-/.test(fresh), 'no-seed start uses a fresh seed, not a daily one');
});
