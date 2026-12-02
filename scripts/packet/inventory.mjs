// Inventory of what the game needs against what public/px provides. Every
// number in docs/pixel-knight/ASSET-PIPELINE.md section 2 comes from here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  FOE_SHEETS, FOE_POSES, FOE_STATES, PLAYER_FACINGS, PLAYER_STATES, VFX_FAMILIES, VFX_FRAMES, classOf, walkPngs,
} from './slots.mjs';

/** Map foe kind -> sheet by reading the `const tex =` chain in src/rooms.ts. */
export function foeSheetMap(roomsSrc, kinds) {
  const m = roomsSrc.match(/const tex =([\s\S]*?);\n/);
  if (!m) throw new Error('could not find the foe texture chain in src/rooms.ts');
  const chain = m[1];
  const map = {};
  const re = /bank\.(\w+)/g;
  let last = 0, hit;
  while ((hit = re.exec(chain))) {
    const seg = chain.slice(last, hit.index);
    for (const k of kinds) if (new RegExp(`'${k}'`).test(seg) && !(k in map)) map[k] = hit[1];
    last = hit.index + hit[0].length;
  }
  for (const k of kinds) if (!(k in map)) map[k] = 'beetle'; // the chain's final fallback
  return map;
}

/** Paths like icons/x.png named in source text that do not exist on disk. */
export function danglingRefs(srcTexts, pxDir) {
  const have = new Set(walkPngs(pxDir));
  const bad = new Set();
  for (const t of srcTexts) {
    for (const m of t.matchAll(/\b((?:icons|portraits|markers|props|tiles|ui)\/[a-z0-9_]+)\.png/g)) if (!have.has(m[1])) bad.add(m[1]);
  }
  return [...bad].sort();
}

export function inventory({ repo, kinds }) {
  const px = join(repo, 'public/px');
  const files = walkPngs(px);
  const byClass = {};
  for (const f of files) byClass[classOf(f)] = (byClass[classOf(f)] ?? 0) + 1;
  const map = foeSheetMap(readFileSync(join(repo, 'src/rooms.ts'), 'utf8'), kinds);
  const withoutOwnArt = kinds.filter((k) => k !== map[k]);
  const sheetsInUse = new Set(Object.values(map));
  const foeStateFrames = Object.values(FOE_STATES).reduce((a, b) => a + b, 0);
  const playerStateFrames = Object.values(PLAYER_STATES).reduce((a, b) => a + b, 0);
  return {
    files: files.length,
    byClass,
    foeKinds: kinds.length,
    foeSheets: FOE_SHEETS.length,
    sheetsInUse: sheetsInUse.size,
    kindsWithOwnSheet: kinds.filter((k) => map[k] === k).length,
    kindsSharingASheet: withoutOwnArt.length,
    sheetMap: map,
    gapFoePoses: withoutOwnArt.length * FOE_POSES.length,
    gapFoeStateFrames: kinds.length * foeStateFrames,
    gapPlayerStateFrames: PLAYER_FACINGS.length * playerStateFrames,
    foeStateFramesPerKind: foeStateFrames,
    playerStateFramesPerFacing: playerStateFrames,
    vfxFiles: VFX_FAMILIES.length * VFX_FRAMES,
  };
}
