// The acceptance bar as code. Every check is a yes/no question with a number
// behind it; none needs taste. Thresholds are calibrated on the 126 shipped
// pixel_32 PNGs (tests/pk-m2-packet.test.mjs proves they all pass).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { decodePng } from './png.mjs';
import { classOf, groupOf, groupMembers, isStaged, stagedSize, walkPngs } from './slots.mjs';

export const LICENSES = ['MIT', 'CC0-1.0'];
export const SOURCE_KINDS = ['assetrizz', 'generated', 'derived'];
export const MAX_COLOURS = 24; // shipped max is 24
export const SILHOUETTE_CLASSES = ['foe', 'player'];
export const MIN_FILL = 0.35; // opaque share of the canvas, shipped foe/player 40..71 %
export const MAX_FILL = 0.75;
export const MIN_HEIGHT_SHARE = 0.85; // opaque bounding box height / canvas height
export const MAX_BOTTOM_GAP = 3; // the loader anchors sprites by the bottom edge (shipped max 2)
export const MIN_POSE_DIFF = 0.15; // alert vs front: share of canvas pixels that differ (shipped min 27 %)
export const MIN_FRAME_DIFF = 0.10; // consecutive frames must differ (shipped vfx min 21 %)

export function metrics({ width: w, height: h, rgba }) {
  let semi = 0, opaque = 0, minx = w, maxx = -1, miny = h, maxy = -1;
  const colours = new Set();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = rgba[i + 3];
      if (a > 0 && a < 255) semi++;
      if (a > 0) {
        opaque++;
        if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
        colours.add((rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2]);
      }
    }
  }
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((p) => rgba[p * 4 + 3]);
  return {
    semi, opaque, colours: colours.size, fill: opaque / (w * h),
    heightShare: opaque ? (maxy - miny + 1) / h : 0,
    bottomGap: opaque ? h - 1 - maxy : h,
    cornersClear: corners.every((a) => a === 0),
  };
}

export function diffShare(a, b) {
  if (a.width !== b.width || a.height !== b.height) return 1;
  let d = 0;
  for (let i = 0; i < a.width * a.height; i++) {
    const o = i * 4;
    if (a.rgba[o + 3] !== b.rgba[o + 3] || (a.rgba[o + 3] > 0 && (a.rgba[o] !== b.rgba[o] || a.rgba[o + 1] !== b.rgba[o + 1] || a.rgba[o + 2] !== b.rgba[o + 2]))) d++;
  }
  return d / (a.width * a.height);
}

/** Questions a reviewer answers by looking, still without taste. Expected answer is in brackets. */
export const REVIEWER_QUESTIONS = [
  ['R1', 'Is there a drawn shadow, ground patch or ellipse under the feet that is not part of the creature? [No]'],
  ['R2', 'Is any text, signature, watermark or logo visible? [No]'],
  ['R3', 'Does it show a recognisable character, logo or brand from someone else\'s work? [No]'],
  ['R4', 'Is the art a single creature or object per file, with nothing else (no second figure, no scenery, no UI) in frame? [Yes]'],
  ['R5', 'Is the source request id in the manifest present in the request log, with the prompt text stored? [Yes]'],
];

/** The manifest or slot field a failed check is about. */
export function fieldOf(check) { return check.field; }

/**
 * @param {{dir:string, against?:string, foeKinds?:string[]}} o
 * @returns {{ok:boolean, checks:{id:string,field:string,slot?:string,pass:boolean,question:string,detail:string}[], manifest?:any}}
 */
export function checkPacket({ dir, against, foeKinds }) {
  const checks = [];
  const add = (id, question, pass, detail = '', slot, field) => checks.push({ id, field, slot, question, pass: !!pass, detail });
  const mpath = join(dir, 'packet.json');
  if (!existsSync(mpath)) {
    add('M1', 'Does the packet contain a packet.json manifest?', false, 'missing packet.json', undefined, 'packet.json');
    return { ok: false, checks };
  }
  let man;
  try { man = JSON.parse(readFileSync(mpath, 'utf8')); } catch (e) {
    add('M1', 'Is packet.json valid JSON?', false, String(e.message), undefined, 'packet.json');
    return { ok: false, checks };
  }
  const m1pass = man.spec === 1 && typeof man.packet === 'string' && man.packet.length > 0;
  const m1field = man.spec !== 1 ? 'spec' : m1pass ? 'spec' : 'packet';
  add('M1', 'Is packet.json valid JSON with spec = 1 and a packet name?', m1pass, `spec=${man.spec} packet=${man.packet}`, undefined, m1field);
  add('M2', `Is the licence one of ${LICENSES.join(', ')}?`, LICENSES.includes(man.license), `license=${man.license}`, undefined, 'license');
  const src = man.source ?? {};
  add('M3', `Is source.kind one of ${SOURCE_KINDS.join(', ')}?`, SOURCE_KINDS.includes(src.kind), `source.kind=${src.kind}`, undefined, 'source.kind');
  if (src.kind === 'generated') {
    const pass = !!(src.generator && src.request && src.reviewer);
    const field = pass ? 'source' : !src.generator ? 'source.generator' : !src.request ? 'source.request' : 'source.reviewer';
    add('M4', 'Do generated packets name generator, request id and a human reviewer?', pass, `generator=${!!src.generator} request=${!!src.request} reviewer=${!!src.reviewer}`, undefined, field);
  } else if (src.kind === 'assetrizz') {
    const pass = !!(src.pack && Array.isArray(src.files) && src.files.length);
    const field = pass ? 'source' : !src.pack ? 'source.pack' : 'source.files';
    add('M4', 'Do assetrizz packets name the pack and the file paths used?', pass, `pack=${src.pack}`, undefined, field);
  } else {
    const pass = !!(Array.isArray(src.derivedFrom) && src.derivedFrom.length);
    add('M4', 'Do derived packets name the original files they derive from?', pass, '', undefined, pass ? 'source' : 'source.derivedFrom');
  }
  add('M5', 'Is the palette field "pixel_32"?', man.palette === 'pixel_32', `palette=${man.palette}`, undefined, 'palette');

  const slots = man.slots && typeof man.slots === 'object' ? man.slots : {};
  const ids = Object.keys(slots);
  add('M6', 'Does the manifest list at least one slot?', ids.length > 0, `${ids.length} slots`, undefined, 'slots');
  const listed = new Set(Object.values(slots));
  const onDisk = existsSync(dir) ? readdirRecursive(dir) : [];
  const extra = onDisk.filter((f) => f.endsWith('.png') && !listed.has(f));
  add('M7', 'Does the packet hold PNGs the manifest does not list? [must be No]', extra.length === 0, extra.join(', '), undefined, 'files');

  // Group completeness.
  const groups = new Map();
  for (const id of ids) {
    const g = groupOf(id);
    groups.set(g, (groups.get(g) ?? 0) + 1);
  }
  for (const [g, n] of groups) {
    const members = groupMembers(g);
    if (!members) continue;
    const missing = members.filter((m) => !(m in slots));
    add('M8', `Does the packet supply the whole group "${g}" (${members.length} files)?`, missing.length === 0, missing.length ? `missing ${missing.join(', ')}` : `${n}/${members.length}`, undefined, 'slots');
  }

  const images = {};
  for (const id of ids) {
    const file = slots[id];
    const full = join(dir, String(file));
    const cls = classOf(id);
    const staged = isStaged(id);
    let want = null;
    if (staged) {
      want = stagedSize(id, foeKinds);
      add('S1', `Is "${id}" a valid staged slot id?`, !!want, want ? `${want[0]}x${want[1]}` : 'unknown staged slot', id, `slots.${id}`);
    } else {
      const target = against ? join(against, id + '.png') : null;
      const exists = target ? existsSync(target) : false;
      add('S1', `Does "${id}" replace an existing slot (v1 packets cannot add paths)?`, exists, target ? '' : 'no --against dir', id, `slots.${id}`);
      if (exists) { const t = decodePng(readFileSync(target)); want = [t.width, t.height]; }
    }
    if (!existsSync(full)) { add('A1', 'Is the file present?', false, `${file} missing`, id, `slots.${id}`); continue; }
    let img;
    try { img = decodePng(readFileSync(full)); } catch (e) { add('A1', 'Is it an 8-bit PNG with an alpha channel?', false, e.message, id, `slots.${id}.format`); continue; }
    add('A1', 'Is it an 8-bit PNG with an alpha channel?', img.hasAlphaChannel, '', id, `slots.${id}.format`);
    images[id] = img;
    if (want) add('A2', `Is it exactly ${want[0]}x${want[1]}?`, img.width === want[0] && img.height === want[1], `${img.width}x${img.height}`, id, `slots.${id}.dimensions`);
    const m = metrics(img);
    add('A3', 'Is every pixel either fully clear or fully opaque (no soft edges, no soft shadow)?', m.semi === 0, `${m.semi} semi-transparent px`, id, `slots.${id}.alpha`);
    if (cls === 'tile') add('A4', 'Is the tile at least 85% opaque?', m.fill >= 0.85, `${(m.fill * 100).toFixed(0)}%`, id, `slots.${id}.fill`);
    else add('A4', 'Are all four corners fully clear?', m.cornersClear || cls === 'ui' || cls === 'icon' || cls === 'portrait' || cls === 'marker', m.cornersClear ? '' : 'a corner is opaque', id, `slots.${id}.corners`);
    add('A5', `Does it use at most ${MAX_COLOURS} distinct colours?`, m.colours <= MAX_COLOURS, `${m.colours} colours`, id, `slots.${id}.colours`);
    if (SILHOUETTE_CLASSES.includes(cls)) {
      add('A6', `Does the silhouette cover ${Math.round(MIN_FILL * 100)}-${Math.round(MAX_FILL * 100)}% of the canvas and at least ${Math.round(MIN_HEIGHT_SHARE * 100)}% of its height?`,
        m.fill >= MIN_FILL && m.fill <= MAX_FILL && m.heightShare >= MIN_HEIGHT_SHARE, `fill ${(m.fill * 100).toFixed(0)}%, height ${(m.heightShare * 100).toFixed(0)}%`, id, `slots.${id}.silhouette`);
      add('A9', `Does the lowest opaque pixel sit within ${MAX_BOTTOM_GAP} px of the bottom edge (feet anchored)?`, m.bottomGap <= MAX_BOTTOM_GAP, `${m.bottomGap} px`, id, `slots.${id}.anchor`);
    }
  }
  // Pose and frame differences.
  for (const [g] of groups) {
    const members = groupMembers(g);
    if (!members) continue;
    if (/^(beetle|skeleton|wisp|golem)$/.test(g) || /^foe\/\w+\/poses$/.test(g)) {
      const [f, , a] = members;
      if (images[f] && images[a]) {
        const d = diffShare(images[f], images[a]);
        add('A7', `Does the alert pose differ from the front pose in at least ${Math.round(MIN_POSE_DIFF * 100)}% of pixels (the tell must read)?`, d >= MIN_POSE_DIFF, `${(d * 100).toFixed(0)}%`, a, `slots.${a}.pose`);
      }
    }
    if (/^vfx\//.test(g) || /^(foe|player)\/.*\/(attack|hit|death|dodge)$/.test(g)) {
      for (let i = 1; i < members.length; i++) {
        if (images[members[i - 1]] && images[members[i]]) {
          const d = diffShare(images[members[i - 1]], images[members[i]]);
          add('A8', `Does frame ${i + 1} differ from frame ${i} in at least ${Math.round(MIN_FRAME_DIFF * 100)}% of pixels?`, d >= MIN_FRAME_DIFF, `${(d * 100).toFixed(1)}%`, members[i], `slots.${members[i]}.frames`);
        }
      }
    }
  }
  return { ok: checks.every((c) => c.pass), checks, manifest: man };
}

function readdirRecursive(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...readdirRecursive(p, base));
    else out.push(p.slice(base.length + 1));
  }
  return out;
}

export { walkPngs };
