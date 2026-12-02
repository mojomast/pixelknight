// Slot model for art packets (spec v1). A slot is a path under public/px
// without ".png". v1 packets replace the file at an existing slot; the size of
// a slot is the size of the file it replaces. v2 ("staged") slots name art the
// loader cannot consume yet: they are validated and stored, not shipped.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const FOE_SHEETS = ['beetle', 'skeleton', 'wisp', 'golem'];
export const FOE_POSES = ['front', 'side', 'alert'];
export const PLAYER_FACINGS = ['front', 'three_quarter', 'side', 'back'];
export const VFX_FAMILIES = ['slash', 'dust', 'impact', 'spark', 'flame', 'smoke', 'bolt', 'ice', 'heal'];
export const VFX_FRAMES = 4;
// Frame counts per state for staged (v2) art. Owners may change these numbers.
export const FOE_STATES = { attack: 4, hit: 2, death: 4 };
export const PLAYER_STATES = { attack: 4, dodge: 3, hit: 2, death: 4 };
export const STAGED_SIZE = { foe: [64, 64], player: [64, 96] };

export function classOf(slot) {
  if (/^foe\//.test(slot)) return 'foe';
  if (/^player\//.test(slot)) return 'player';
  if (/^knight_/.test(slot)) return 'player';
  if (new RegExp(`^(${FOE_SHEETS.join('|')})_(${FOE_POSES.join('|')})$`).test(slot)) return 'foe';
  if (slot.startsWith('vfx/')) return 'vfx';
  if (slot.startsWith('props/') || slot === 'iron_key') return 'prop';
  if (slot.startsWith('tiles/')) return 'tile';
  for (const c of ['icons', 'portraits', 'markers', 'ui']) if (slot.startsWith(c + '/')) return c.replace(/s$/, '');
  return 'unknown';
}

/** The group a slot belongs to. A packet that touches a group must supply all of it. */
export function groupOf(slot) {
  let m;
  if (slot.startsWith('knight_')) return 'knight';
  if ((m = slot.match(/^(\w+)_(front|side|alert)$/)) && FOE_SHEETS.includes(m[1])) return m[1];
  if ((m = slot.match(/^vfx\/(\w+)_\d+$/))) return `vfx/${m[1]}`;
  if ((m = slot.match(/^foe\/(\w+)\/(front|side|alert)$/))) return `foe/${m[1]}/poses`;
  if ((m = slot.match(/^foe\/(\w+)\/(\w+)_\d+$/))) return `foe/${m[1]}/${m[2]}`;
  if ((m = slot.match(/^player\/(\w+)\/(\w+)_\d+$/))) return `player/${m[1]}/${m[2]}`;
  return slot;
}

/** Slots in a group, in order, or null when the group is not enumerable. */
export function groupMembers(group) {
  let m;
  if (group === 'knight') return PLAYER_FACINGS.map((f) => `knight_${f === 'three_quarter' ? 'three_quarter' : f}`);
  if (FOE_SHEETS.includes(group)) return FOE_POSES.map((p) => `${group}_${p}`);
  if ((m = group.match(/^vfx\/(\w+)$/))) return Array.from({ length: VFX_FRAMES }, (_, i) => `vfx/${m[1]}_${i + 1}`);
  if ((m = group.match(/^foe\/(\w+)\/poses$/))) return FOE_POSES.map((p) => `foe/${m[1]}/${p}`);
  if ((m = group.match(/^foe\/(\w+)\/(\w+)$/)) && FOE_STATES[m[2]]) return Array.from({ length: FOE_STATES[m[2]] }, (_, i) => `foe/${m[1]}/${m[2]}_${i + 1}`);
  if ((m = group.match(/^player\/(\w+)\/(\w+)$/)) && PLAYER_STATES[m[2]]) return Array.from({ length: PLAYER_STATES[m[2]] }, (_, i) => `player/${m[1]}/${m[2]}_${i + 1}`);
  return null;
}

/** A staged (v2) slot id is valid if it follows the foe/ or player/ naming. */
export function stagedSize(slot, foeKinds) {
  let m;
  if ((m = slot.match(/^foe\/([a-z]+)\/(?:(front|side|alert)|([a-z]+)_(\d+))$/))) {
    if (foeKinds && !foeKinds.includes(m[1])) return null;
    if (m[2]) return STAGED_SIZE.foe;
    return FOE_STATES[m[3]] && +m[4] >= 1 && +m[4] <= FOE_STATES[m[3]] ? STAGED_SIZE.foe : null;
  }
  if ((m = slot.match(/^player\/([a-z_]+)\/([a-z]+)_(\d+)$/))) {
    return PLAYER_FACINGS.includes(m[1]) && PLAYER_STATES[m[2]] && +m[3] >= 1 && +m[3] <= PLAYER_STATES[m[2]] ? STAGED_SIZE.player : null;
  }
  return null;
}

export function isStaged(slot) { return /^(foe|player)\//.test(slot); }

export function walkPngs(dir, base = dir) {
  const out = [];
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...walkPngs(p, base));
    else if (f.endsWith('.png')) out.push(p.slice(base.length + 1).replace(/\.png$/, ''));
  }
  return out;
}
