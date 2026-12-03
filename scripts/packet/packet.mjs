#!/usr/bin/env node
// Asset packet CLI. Usage:
//   node --experimental-strip-types scripts/packet/packet.mjs validate <packetDir> [--against public/px]
//   node --experimental-strip-types scripts/packet/packet.mjs ingest   <packetDir> [--to public/px] [--staged assets-staged]
//   node --experimental-strip-types scripts/packet/packet.mjs inventory
//   node --experimental-strip-types scripts/packet/packet.mjs request <group> [--kind <foe kind>]
// Exit codes: 0 ok, 1 packet failed the bar, 2 bad usage.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPacket, REVIEWER_QUESTIONS, MAX_COLOURS, MIN_FILL, MAX_FILL, MIN_HEIGHT_SHARE, MIN_POSE_DIFF, MIN_FRAME_DIFF, MAX_BOTTOM_GAP } from './check.mjs';
import { decodePng } from './png.mjs';
import { isStaged, groupMembers, stagedSize } from './slots.mjs';
import { inventory } from './inventory.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

function flag(args, name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
}

async function foeKinds() {
  const { BESTIARY } = await import(join(REPO, 'src/content/foes.ts'));
  return BESTIARY.map((b) => b.kind);
}

function printChecks(res) {
  for (const c of res.checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.id} field=${c.field}${c.slot ? ` [${c.slot}]` : ''} ${c.question}${!c.pass && c.detail ? ` -> ${c.detail}` : ''}`);
  console.log(`\n${res.checks.filter((c) => c.pass).length}/${res.checks.length} automatic checks pass`);
  console.log('\nReviewer questions (answer by looking; none needs taste):');
  for (const [id, q] of REVIEWER_QUESTIONS) console.log(`  ${id} ${q}`);
}

export function ingest({ dir, to, staged, kinds }) {
  const res = checkPacket({ dir, against: to, foeKinds: kinds });
  if (!res.ok) return { ok: false, res, landed: [] };
  const landed = [];
  for (const [slot, file] of Object.entries(res.manifest.slots)) {
    const base = isStaged(slot) ? join(staged, res.manifest.packet) : to;
    const out = join(base, slot + '.png');
    mkdirSync(dirname(out), { recursive: true });
    copyFileSync(join(dir, file), out);
    const sha = createHash('sha256').update(readFileSync(out)).digest('hex').slice(0, 12);
    landed.push({ slot, path: out, staged: isStaged(slot), sha });
  }
  return { ok: true, res, landed };
}

/** Fill the image-generation request template for one slot group. */
export function requestText(group, { px, kinds } = {}) {
  const members = groupMembers(group);
  if (!members) return null;
  const rows = [];
  for (const id of members) {
    let size = stagedSize(id, kinds);
    if (!size && px && existsSync(join(px, id + '.png'))) {
      const im = decodePng(readFileSync(join(px, id + '.png')));
      size = [im.width, im.height];
    }
    if (!size) return null;
    rows.push(`| ${id} | ${size[0]}x${size[1]} | ${isStaged(id) ? 'staged (needs the render card)' : 'replaces public/px/' + id + '.png'} |`);
  }
  return [
    `# Art request: ${group}`,
    '',
    'Make pixel art in the style of the assetrizz `pixel_32` pack (hard pixel edges, no anti-aliasing, 3/4 top-down view, light from the upper left).',
    '',
    '| slot id | size | lands as |',
    '| --- | --- | --- |',
    ...rows,
    '',
    'Rules (each is checked by `packet.mjs validate`, so a file that breaks one is rejected, not judged):',
    `- PNG, 8-bit RGBA. Every pixel fully clear or fully opaque: no soft edges, no soft shadow.`,
    `- At most ${MAX_COLOURS} distinct colours per file. Four corners fully clear.`,
    '- No drawn shadow, no ground patch, no text, no signature, no logo, nobody else\'s character.',
    `- The feet (lowest opaque pixel) sit within ${MAX_BOTTOM_GAP} px of the bottom edge.`,
    `- Silhouette fills ${Math.round(MIN_FILL * 100)}-${Math.round(MAX_FILL * 100)}% of the canvas and at least ${Math.round(MIN_HEIGHT_SHARE * 100)}% of its height.`,
    `- Frames of one sequence differ from each other by at least ${Math.round(MIN_FRAME_DIFF * 100)}% of pixels; an alert pose differs from the front pose by at least ${Math.round(MIN_POSE_DIFF * 100)}%.`,
    '',
    'Deliver a folder with the PNGs and a packet.json (see docs/pixel-knight/ASSET-PIPELINE.md section 3). Set source.kind to "generated" and fill generator, request and reviewer.',
  ].join('\n');
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'validate') {
    const dir = args[0];
    if (!dir) { console.error('usage: validate <packetDir> [--against public/px]'); process.exit(2); }
    const res = checkPacket({ dir, against: resolve(flag(args, '--against', join(REPO, 'public/px'))), foeKinds: await foeKinds() });
    printChecks(res);
    process.exit(res.ok ? 0 : 1);
  } else if (cmd === 'ingest') {
    const dir = args[0];
    if (!dir) { console.error('usage: ingest <packetDir> [--to public/px] [--staged assets-staged]'); process.exit(2); }
    const out = ingest({
      dir, to: resolve(flag(args, '--to', join(REPO, 'public/px'))),
      staged: resolve(flag(args, '--staged', join(REPO, 'assets-staged'))), kinds: await foeKinds(),
    });
    if (!out.ok) { printChecks(out.res); console.error('\nnot ingested: the packet failed the acceptance bar'); process.exit(1); }
    for (const l of out.landed) console.log(`${l.staged ? 'staged' : 'landed'} ${l.slot} sha256:${l.sha}`);
    process.exit(0);
  } else if (cmd === 'inventory') {
    console.log(JSON.stringify(inventory({ repo: REPO, kinds: await foeKinds() }), null, 2));
  } else if (cmd === 'request') {
    const group = args[0];
    const text = group ? requestText(group, { px: join(REPO, 'public/px'), kinds: await foeKinds() }) : null;
    if (!text) { console.error('usage: request <group> (e.g. skeleton, knight, vfx/slash, foe/mite/attack, foe/mite/poses)'); process.exit(2); }
    console.log(text);
  } else {
    console.error('commands: validate | ingest | inventory | request');
    process.exit(2);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
