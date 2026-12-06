#!/usr/bin/env node
// Layer boundary check for Pixel Knight Neon. See docs/pixel-knight/MODULARITY.md.
//
// Every file under src/ belongs to exactly one layer. A layer may only import from the
// layers listed in ALLOWED, and the pure layers (core, content) may not touch three.js,
// browser globals or wall-clock time. Files under src/core/, src/content/, src/ports/ and
// src/adapters/ are classified by folder; older root files are listed in LEGACY_LAYER.
//
// DEBT lists known violations that a planned refactor slice will remove. It is a ratchet:
// a new violation fails, and a DEBT entry that no longer happens also fails, so the list
// only ever shrinks. Run: node scripts/check-boundaries.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LAYERS = ['core', 'content', 'ports', 'render', 'platform', 'ui', 'mixed', 'systems', 'app'];

// Who may import whom. Engine-neutral layers come first; app is the composition root.
export const ALLOWED = {
  content: ['content'], // plus `import type` from core
  core: ['core', 'content'], // plus `import type` from ports
  ports: ['ports', 'core', 'content'],
  render: ['render', 'ports', 'core', 'content'],
  platform: ['platform', 'ports', 'core', 'content'],
  ui: ['ui', 'ports', 'core', 'content'],
  mixed: ['mixed', 'render', 'ports', 'core', 'content'],
  // Systems split out of game.ts (card #70, docs/pixel-knight/GAME-DECOMPOSITION.md). Never `app`, so no system can import game.ts.
  systems: ['systems', 'mixed', 'render', 'platform', 'ui', 'ports', 'core', 'content'],
  app: LAYERS,
};

// Layers that must stay portable: no three.js, no DOM or browser APIs, no wall clock.
export const PURE = new Set(['core', 'content', 'ports']);

// Folder rules win over this table. Root files are listed by their current role.
export const LEGACY_LAYER = {
  // pure rules and state
  'achievements.ts': 'core', 'areadress.ts': 'core', 'bestiary.ts': 'core', 'codex.ts': 'core',
  'coach.ts': 'core', 'collision.ts': 'core', 'enemy.ts': 'core', 'player.ts': 'core', 'extrasave.ts': 'core', 'gear.ts': 'core', 'loadout.ts': 'core', 'mapfog.ts': 'core',
  'build.ts': 'core', 'meta.ts': 'core', 'pacing.ts': 'core', 'qol.ts': 'core', 'quest.ts': 'core', 'region.ts': 'core',
  'relics.ts': 'core', 'rng.ts': 'core', 'roomplan.ts': 'core', 'roomsize.ts': 'core', 'runmods.ts': 'core', 'runsave.ts': 'core', 'savestore.ts': 'core',
  'scatter.ts': 'core', 'setpieces.ts': 'core', 'settings.ts': 'core', 'shop.ts': 'core',
  'sidequests.ts': 'core', 'story.ts': 'core', 'storyflow.ts': 'core', 'travel.ts': 'core',
  'tune.ts': 'core', 'sound/cues.ts': 'core', 'sound/mix.ts': 'core', 'sound/score.ts': 'core',
  // three.js rendering
  'assets.ts': 'render', 'billboard.ts': 'render', 'e2ereadback.ts': 'render', 'foemodels.ts': 'render', 'foeview.ts': 'render', 'materials.ts': 'render',
  'particles.ts': 'render', 'post.ts': 'render', 'projectiles.ts': 'render', 'propkit.ts': 'render', 'vfx.ts': 'render',
  // browser devices: keyboard, gamepad, Web Audio
  'input.ts': 'platform', 'pad.ts': 'platform', 'audio.ts': 'platform',
  // DOM overlays
  'hud.ts': 'ui', 'dialogue.ts': 'ui', 'endscreens.ts': 'ui', 'journal.ts': 'ui', 'minimap.ts': 'ui',
  'qolui.ts': 'ui', 'settingsui.ts': 'ui', 'shopui.ts': 'ui', 'loadoutui.ts': 'ui',
  // simulation entities still fused with their three.js view (to be split)
  'rooms.ts': 'mixed',
  // composition root
  'game.ts': 'app', 'main.ts': 'app',
};

// Known violations, each owned by a refactor slice in MODULARITY.md. Shrink only.
// Entries match a violation line without its trailing "(...)" note.
export const DEBT = [
];

// rooms/ (card #148) holds the room-mechanic gallery: three.js views plus a DOM entry. It is a render-side
// layer, so it may import core but nothing in core or content may import it.
const FOLDER_LAYER = [['rooms/', 'render'], ['systems/', 'systems'], ['core/', 'core'], ['content/', 'content'], ['ports/', 'ports'], ['adapters/three/', 'render'], ['adapters/dom/', 'ui'], ['adapters/', 'platform']];
const BROWSER = ['window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'HTMLElement', 'AudioContext', 'fetch', 'location'];

// Line ceilings, a ratchet: lower a number when code leaves the file, never raise it.
// Ceilings only fall. game.ts is 4516 after #113 moved the per-frame foe presentation
// into src/foeview.ts (4557 on the tree after merging main 029ea10); the next
// extraction wave (#110) lowers this again. foeview.ts, enemy.ts and ports/foeview.ts
// got their ceilings from the same split. enemy.ts rises 1033 -> 1053 because merging
// main after the split brought in #89's boss phase system (+38 lines); the number is the
// post-merge tree size, as game.ts's was, and the next extraction lowers it again.
// game.ts rises 4516 -> 4543 after merging main 7f6e2c2 into #84's branch: the gear loadout
// wiring (requestStart, the panel's pad routing and the loadout-seeded owned relics) is
// three hunks of composition-root glue with nothing pure left to lift into src/core/, so the
// number is the measured post-merge size. Card #84; the next extraction lowers it again.
// #110: game.ts 4529 -> 4449 with gear-rewards moved out; the cap table now covers every file in
// src/systems/ (codex, travelfade, runstate and gear-rewards added), each at its measured size.
// #110: game.ts 4167 -> 4018 with the modals region moved to systems/modals.ts (245 lines, with its deps interface).
// #110: game.ts 4018 -> 3760 with the map-travel region moved to systems/map-travel.ts (395 lines, with its deps
// interface). game.ts keeps the FogGrid/MarkerSet/Minimap constructors: the harness spies only its imports.
// #110: game.ts 3760 -> 3606 with the quest-story region moved to systems/quest-story.ts (293 lines, with its
// deps interface). That is the eighth and last module of the card's list.
// #110 re-merge: game.ts 3606 -> 3608 for main's two CAM-EXIT lines (#133: the exitindicator import and the
// per-frame hud.setExitMarkers call). No #110 code added; the number is the post-merge measured size.
// #110 re-merge: game.ts 3608 -> 3616 for main's #128 save-store wiring (the boot saveWarning chain over
// savedRunProblem/savedExtraProblem/savedCodexProblem/savedMetaProblem, and writeCodexSave/writeExtraSave in the two
// save closures). Composition-root glue: no pure code to lift, so this is the measured post-merge size.
// #110 re-merge: game.ts 3616 -> 3619 for main's #97 readback hook (the e2ereadback import, the E2EHook
// `readback` field and its one-line hook body). Composition-root glue again — the hook closes over
// renderer/scene/camera/post/viewport — so the number is the measured post-merge size; the next card
// to touch game.ts moves a line out rather than raising it a third time.
// #146: game.ts 3619 -> 3624 for the boot saveWarning chain over opts/setup/binds (savedOptsProblem,
// savedSetupProblem, savedBindsProblem) plus the three matching import names. Composition-root glue,
// measured post-merge size; nothing pure is left to lift for this card.
// #124: game.ts 3624 -> 3616 with the room-wave rules (gale-aerie's second wave and the Swarm Pact pack)
// moved to src/core/roomwaves.ts; game.ts only spawns what nextRoomWave() returns.
// #132: 3616 -> 3621 for the recover-profile wiring (two imports + a 3-line hud.bindRecover call) on top of
// merge #117: cap follows the merged tree — game.ts 3621 (main 0591b09) -> 3612, because the
// camera-rig extraction in this branch took it below main's ceiling. The ratchet moves down, never up.
// the #124 extraction; measured on the post-merge tree after merging origin/main into this branch.
// Salt Road map series: 3621 -> 3614. The entry-spawn ternary moved into entryPoint() in rooms.ts and
// QUEST_IDS comes from region.ts, which pays for the region wiring with lines to spare.
// game-polish: 3621 -> 3616. The inline soft-target loop moved to src/core/softtarget.ts (-10), which paid for
// the foe-nav and threat-marker wiring (+5: three imports, the foeNav instance, one hud call).
// First-person camera: 3621 -> 3612 with the camera, tilt-shift focus and sun-shadow placement moved out of
// sync() into src/systems/camera-rig.ts (which also holds the optional first- and third-person modes; its
// ceiling is its measured size once the third-person mode joined it, in the same PR that created it).
// merge #125: union of both cap tables; game.ts follows the merged tree at 3607 lines (was 3616 branch / 3612 main)
// merge #123: union of both cap tables; game.ts follows the merged tree at 3600 lines (branch 3614 / main 3607)
export const LINE_CAPS = { 'game.ts': 3600, 'systems/camera-rig.ts': 123, 'foeview.ts': 174, 'ports/foeview.ts': 50, 'enemy.ts': 1053, 'systems/blocks.ts': 138, 'systems/dialogue.ts': 57, 'systems/arena.ts': 185, 'systems/codex.ts': 36, 'systems/travelfade.ts': 27, 'systems/runstate.ts': 29, 'systems/gear-rewards.ts': 159, 'systems/verbs-cast.ts': 161, 'systems/lore-npc.ts': 63, 'systems/api-setters.ts': 201, 'systems/shop-fns.ts': 147, 'systems/modals.ts': 245, 'systems/map-travel.ts': 395, 'systems/quest-story.ts': 293 };

export function layerOf(rel) {
  for (const [prefix, layer] of FOLDER_LAYER) if (rel.startsWith(prefix)) return layer;
  return LEGACY_LAYER[rel] ?? null;
}

// Drop comments and string/template contents so words like "document" in prose don't count.
export function stripCode(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
    .replace(/`(?:\\[\s\S]|\$\{[^}]*\}|[^`\\])*`/g, '``')
    .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
    .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.ts$/.test(name) && !/\.d\.ts$/.test(name)) out.push(p);
  }
  return out;
}

export function scan(root) {
  const srcDir = join(root, 'src');
  const files = walk(srcDir).map((p) => relative(srcDir, p).split('\\').join('/')).sort();
  const found = [];
  const unclassified = [];
  for (const rel of files) {
    const layer = layerOf(rel);
    if (!layer) { unclassified.push(rel); continue; }
    const raw = readFileSync(join(srcDir, rel), 'utf8');
    const cap = LINE_CAPS[rel];
    if (cap !== undefined) {
      const lines = raw.split('\n').length - (raw.endsWith('\n') ? 1 : 0);
      if (lines > cap) found.push(`${rel} has ${lines} lines, over its ceiling of ${cap}`);
    }
    const specs = [...raw.matchAll(/(?:^|\n)\s*(import|export)(\s+type)?\s[^;]*?from\s+['"]([^'"]+)['"]/g)].map((m) => [m[3], !!m[2]])
      .concat([...raw.matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => [m[1], false]));
    for (const [spec, typeOnly] of specs) {
      if (spec === 'three' || spec.startsWith('three/')) {
        if (PURE.has(layer)) found.push(`${rel} imports three (${layer} must stay engine-neutral)`);
        continue;
      }
      if (!spec.startsWith('.')) continue;
      let target = normalize(join(dirname(rel), spec)).split('\\').join('/');
      if (!target.endsWith('.ts')) target += '.ts';
      const tl = layerOf(target);
      if (!tl) continue;
      // Content may borrow a type from core (erased at runtime), never a value.
      if (layer === 'content' && tl === 'core' && typeOnly) continue;
      // Ports are the interfaces the core asks for (hexagonal style): core may name them as types.
      if (layer === 'core' && tl === 'ports' && typeOnly) continue;
      if (!ALLOWED[layer].includes(tl)) found.push(`${rel} -> ${target} (${layer} imports ${tl}${typeOnly ? ', type-only' : ''})`);
    }
    if (PURE.has(layer)) {
      const code = stripCode(raw);
      // Randomness in rules must come from a seeded SeededRng so runs replay; rng.ts owns the one seed source.
      if (rel !== 'rng.ts' && /\bMath\s*\.\s*random\b/.test(code)) found.push(`${rel} uses Math.random`);
      for (const g of BROWSER) {
        if (new RegExp(`(?<![\\w$.])${g}\\b`).test(code)) found.push(`${rel} uses ${g}`);
      }
    }
    if (layer === 'mixed' || layer === 'render') {
      // Simulation timing must come from the frame dt, not the wall clock.
      if (/(?<![\w$.])performance\s*\.\s*now\b/.test(stripCode(raw))) found.push(`${rel} uses performance`);
    }
  }
  const bare = (v) => v.replace(/ \([^)]*\)$/, '');
  const debt = new Set(DEBT);
  const violations = found.filter((v) => !debt.has(bare(v)));
  const stale = DEBT.filter((d) => !found.some((v) => bare(v) === d));
  return { files, unclassified, found, violations, stale };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  if (!existsSync(join(root, 'src'))) { console.error('no src/ folder'); process.exit(2); }
  const r = scan(root);
  for (const u of r.unclassified) console.log(`UNCLASSIFIED ${u}  (add it to LEGACY_LAYER or put it in a layer folder)`);
  for (const v of r.violations) console.log(`VIOLATION    ${v}`);
  for (const s of r.stale) console.log(`STALE DEBT   ${s}  (fixed: delete it from DEBT)`);
  console.log(`${r.files.length} files, ${r.found.length - r.violations.length} known debt, ${r.violations.length} violations, ${r.unclassified.length} unclassified, ${r.stale.length} stale`);
  process.exit(r.violations.length || r.unclassified.length || r.stale.length ? 1 : 0);
}
