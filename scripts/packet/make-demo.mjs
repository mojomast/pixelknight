#!/usr/bin/env node
// Builds the demo packet used to prove the pipeline end to end. It is NOT
// commissioned art: it is a deterministic ember tint of the three shipped
// pixel_32 skeleton poses (MIT), so the round trip costs nothing and replaces
// nothing in public/px (the packet is ingested into a copy of the build).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng, encodePng } from './png.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const out = resolve(process.argv[2] ?? join(REPO, 'docs/pixel-knight/packets/demo-skeleton-ember'));
mkdirSync(out, { recursive: true });
const poses = ['front', 'side', 'alert'];
const slots = {};
for (const p of poses) {
  const im = decodePng(readFileSync(join(REPO, `public/px/skeleton_${p}.png`)));
  const px = new Uint8Array(im.rgba);
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] === 0) continue;
    px[i] = Math.min(255, Math.round(px[i] * 1.05));
    px[i + 1] = Math.round(px[i + 1] * 0.5);
    px[i + 2] = Math.round(px[i + 2] * 0.22);
  }
  writeFileSync(join(out, `skeleton_${p}.png`), encodePng(im.width, im.height, px));
  slots[`skeleton_${p}`] = `skeleton_${p}.png`;
}
writeFileSync(join(out, 'packet.json'), JSON.stringify({
  spec: 1,
  packet: 'demo-skeleton-ember',
  license: 'MIT',
  palette: 'pixel_32',
  source: {
    kind: 'derived',
    derivedFrom: poses.map((p) => `public/px/skeleton_${p}.png`),
    note: 'Deterministic ember tint made by scripts/packet/make-demo.mjs. Proves the pipeline; not commissioned art.',
  },
  slots,
}, null, 2) + '\n');
console.log(`wrote ${Object.keys(slots).length} PNGs and packet.json to ${out}`);
