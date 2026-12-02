// M2 (#25): the art packet pipeline. Spec: docs/pixel-knight/ASSET-PIPELINE.md.
// The bar is calibrated on the shipped pixel_32 art, so the first test is that
// every shipped PNG passes it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { decodePng, encodePng } from '../scripts/packet/png.mjs';
import { checkPacket, MAX_COLOURS } from '../scripts/packet/check.mjs';
import { walkPngs, groupMembers, stagedSize } from '../scripts/packet/slots.mjs';
import { inventory, danglingRefs } from '../scripts/packet/inventory.mjs';
import { ingest, requestText } from '../scripts/packet/packet.mjs';
import { BESTIARY } from '../src/content/foes.ts';

const REPO = join(import.meta.dirname, '..');
const PX = join(REPO, 'public/px');
const KINDS = BESTIARY.map((b) => b.kind);
const DOC = join(REPO, 'docs/pixel-knight/ASSET-PIPELINE.md');
const tmp = () => mkdtempSync(join(tmpdir(), 'pk-m2-'));
const dirHash = (d) => walkPngs(d).map((s) => s + createHash('sha256').update(readFileSync(join(d, s + '.png'))).digest('hex')).join('|');

/** Write a packet dir. files: {slot: Buffer}. */
function packet(files, over = {}) {
  const dir = tmp();
  const slots = {};
  for (const [slot, buf] of Object.entries(files)) {
    const f = slot.replace(/\//g, '__') + '.png';
    writeFileSync(join(dir, f), buf);
    slots[slot] = f;
  }
  const man = { spec: 1, packet: 't', license: 'MIT', palette: 'pixel_32', source: { kind: 'derived', derivedFrom: ['x'] }, slots, ...over };
  writeFileSync(join(dir, 'packet.json'), JSON.stringify(man));
  return dir;
}
const shipped = (slot) => readFileSync(join(PX, slot + '.png'));
const skeleton = () => Object.fromEntries(groupMembers('skeleton').map((s) => [s, shipped(s)]));
const fails = (res, id) => res.checks.some((c) => c.id === id && !c.pass);
/** Edit a shipped sprite's pixels. */
function edit(slot, fn) {
  const im = decodePng(shipped(slot));
  const px = new Uint8Array(im.rgba);
  fn(px, im.width, im.height);
  return encodePng(im.width, im.height, px);
}

test('PNG codec round-trips RGBA and reads every shipped PNG', () => {
  const rgba = new Uint8Array([1, 2, 3, 255, 0, 0, 0, 0, 9, 8, 7, 255, 4, 5, 6, 128]);
  const back = decodePng(encodePng(2, 2, rgba));
  assert.deepEqual([back.width, back.height, [...back.rgba]], [2, 2, [...rgba]]);
  const ids = walkPngs(PX);
  assert.equal(ids.length, 126);
  for (const id of ids) assert.ok(decodePng(shipped(id)).width > 0, id);
});

test('the bar is calibrated: a packet of all 126 shipped PNGs passes every automatic check', () => {
  const files = Object.fromEntries(walkPngs(PX).map((s) => [s, shipped(s)]));
  const res = checkPacket({ dir: packet(files), against: PX, foeKinds: KINDS });
  assert.deepEqual(res.checks.filter((c) => !c.pass).map((c) => `${c.id} ${c.slot} ${c.detail}`), []);
  assert.ok(res.checks.length > 400);
});

test('each acceptance question rejects the packet it is about', () => {
  const run = (files, over) => checkPacket({ dir: packet(files, over), against: PX, foeKinds: KINDS });
  assert.ok(!run(skeleton()).checks.some((c) => !c.pass), 'baseline packet passes');
  // A3 soft edge / soft shadow
  let r = run({ ...skeleton(), skeleton_front: edit('skeleton_front', (p) => { p[(63 * 64 + 5) * 4 + 3] = 90; }) });
  assert.ok(fails(r, 'A3'));
  // A2 wrong size
  r = run({ ...skeleton(), skeleton_side: encodePng(32, 32, new Uint8Array(32 * 32 * 4)) });
  assert.ok(fails(r, 'A2'));
  // A5 too many colours
  r = run({ ...skeleton(), skeleton_front: edit('skeleton_front', (p) => { let n = 0; for (let i = 0; i < p.length && n < 20; i += 4) if (p[i + 3]) { p[i] = (n * 11) & 255; p[i + 1] = 200 - n * 7; p[i + 2] = n * 13; n++; } }) });
  assert.ok(fails(r, 'A5'), `limit ${MAX_COLOURS}`);
  // A4 opaque corner
  r = run({ ...skeleton(), skeleton_front: edit('skeleton_front', (p) => { p.set([10, 10, 10, 255], 0); }) });
  assert.ok(fails(r, 'A4'));
  // A6 tiny silhouette
  r = run({ ...skeleton(), skeleton_front: edit('skeleton_front', (p, w, h) => { for (let i = 0; i < p.length; i += 4) { const x = (i / 4) % w, y = Math.floor(i / 4 / w); if (x < 20 || y < 40) p[i + 3] = 0; } }) });
  assert.ok(fails(r, 'A6'));
  // A9 floating sprite
  r = run({ ...skeleton(), skeleton_front: edit('skeleton_front', (p, w, h) => { const q = new Uint8Array(p.length); q.set(p.subarray(0, p.length - 16 * w * 4), 8 * w * 4); p.set(q); }) });
  assert.ok(fails(r, 'A9'));
  // A7 alert identical to front
  r = run({ ...skeleton(), skeleton_alert: shipped('skeleton_front') });
  assert.ok(fails(r, 'A7'));
  // A8 vfx frames identical
  const vfx = Object.fromEntries(groupMembers('vfx/slash').map((s) => [s, shipped('vfx/slash_1')]));
  assert.ok(fails(run(vfx), 'A8'));
  // M8 group incomplete
  const part = skeleton(); delete part.skeleton_alert;
  assert.ok(fails(run(part), 'M8'));
  // M7 unlisted PNG
  const d = packet(skeleton()); writeFileSync(join(d, 'stray.png'), shipped('skeleton_front'));
  assert.ok(fails(checkPacket({ dir: d, against: PX }), 'M7'));
  // M2 licence, M4 generated needs reviewer, M5 palette, M3 source kind
  assert.ok(fails(run(skeleton(), { license: 'proprietary' }), 'M2'));
  assert.ok(fails(run(skeleton(), { source: { kind: 'generated', generator: 'g', request: 'r' } }), 'M4'));
  assert.ok(!fails(run(skeleton(), { source: { kind: 'generated', generator: 'g', request: 'r', reviewer: 'k' } }), 'M4'));
  assert.ok(fails(run(skeleton(), { palette: 'other' }), 'M5'));
  assert.ok(fails(run(skeleton(), { source: { kind: 'stolen' } }), 'M3'));
  // S1 v1 packets cannot add a path
  assert.ok(fails(run({ ...skeleton(), 'props/new_thing': shipped('props/rock') }), 'S1'));
  // M1 no manifest
  assert.ok(!checkPacket({ dir: tmp(), against: PX }).ok);
});

test('staged (v2) slots: foe state frames validate by id and size', () => {
  assert.deepEqual(stagedSize('foe/mite/attack_4', KINDS), [64, 64]);
  assert.equal(stagedSize('foe/mite/attack_5', KINDS), null);
  assert.equal(stagedSize('foe/nothere/attack_1', KINDS), null);
  assert.deepEqual(stagedSize('player/side/dodge_3', KINDS), [64, 96]);
  assert.equal(groupMembers('foe/mite/death').length, 4);
  const frames = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`foe/mite/hit_${i + 1}`, shipped(i % 2 ? 'vfx/slash_2' : 'vfx/slash_1')]));
  // slash frames are not foes, so size and silhouette checks must fail loudly
  const res = checkPacket({ dir: packet(frames(2)), against: PX, foeKinds: KINDS });
  assert.ok(!res.ok);
});

test('ingest lands v1 slots in place, stages v2 slots, and writes nothing when the bar fails', () => {
  const target = tmp(), staged = tmp();
  for (const s of groupMembers('skeleton')) { mkdirSync(dirname(join(target, s + '.png')), { recursive: true }); copyFileSync(join(PX, s + '.png'), join(target, s + '.png')); }
  const before = dirHash(target);
  const bad = packet({ ...skeleton(), skeleton_front: edit('skeleton_front', (p) => { p[3] = 90; }) });
  const refused = ingest({ dir: bad, to: target, staged, kinds: KINDS });
  assert.ok(!refused.ok);
  assert.equal(dirHash(target), before, 'a refused packet changes nothing');
  assert.equal(readdirSync(staged).length, 0);
  const tinted = Object.fromEntries(groupMembers('skeleton').map((s) => [s, edit(s, (p) => { for (let i = 0; i < p.length; i += 4) if (p[i + 3]) p[i + 2] = 0; })]));
  const out = ingest({ dir: packet(tinted), to: target, staged, kinds: KINDS });
  assert.ok(out.ok);
  assert.equal(out.landed.length, 3);
  assert.notEqual(dirHash(target), before);
  assert.deepEqual(decodePng(readFileSync(join(target, 'skeleton_front.png'))).rgba.filter((_, i) => i % 4 === 2 && decodePng(readFileSync(join(target, 'skeleton_front.png'))).rgba[i + 1] > 0).length, 0);
});

test('the demo packet validates, and ingesting it touches only a copy', () => {
  const demo = join(REPO, 'docs/pixel-knight/packets/demo-skeleton-ember');
  const shippedBefore = dirHash(PX);
  const res = checkPacket({ dir: demo, against: PX, foeKinds: KINDS });
  assert.ok(res.ok, res.checks.filter((c) => !c.pass).map((c) => c.id + c.detail).join());
  const copy = tmp();
  for (const s of groupMembers('skeleton')) copyFileSync(join(PX, s + '.png'), join(copy, s + '.png'));
  assert.ok(ingest({ dir: demo, to: copy, staged: tmp(), kinds: KINDS }).ok);
  assert.notEqual(dirHash(copy), dirHash(PX).length ? dirHash(copy) + 'x' : '');
  assert.notDeepEqual(readFileSync(join(copy, 'skeleton_front.png')), shipped('skeleton_front'));
  assert.equal(dirHash(PX), shippedBefore, 'public/px is untouched');
});

test('inventory: counts, not categories, and no dangling art references', () => {
  const inv = inventory({ repo: REPO, kinds: KINDS });
  assert.equal(inv.files, 126);
  assert.equal(inv.foeKinds, 21);
  assert.equal(inv.kindsWithOwnSheet, 4);
  assert.equal(inv.kindsSharingASheet, 17);
  assert.equal(inv.gapFoePoses, 51);
  assert.equal(inv.gapFoeStateFrames, 210);
  assert.equal(inv.gapPlayerStateFrames, 52);
  assert.equal(inv.vfxFiles, 36);
  const texts = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ts|html)$/.test(e.name)) texts.push(readFileSync(p, 'utf8')); } };
  walk(join(REPO, 'src')); texts.push(readFileSync(join(REPO, 'index.html'), 'utf8'));
  assert.deepEqual(danglingRefs(texts, PX), []);
});

test('request template is filled from the slot table', () => {
  const t = requestText('skeleton', { px: PX, kinds: KINDS });
  assert.match(t, /skeleton_front \| 64x64 \| replaces public\/px\/skeleton_front\.png/);
  assert.match(t, /at most 24 distinct colours/);
  assert.match(requestText('foe/mite/attack', { px: PX, kinds: KINDS }), /foe\/mite\/attack_4 \| 64x64 \| staged/);
  assert.equal(requestText('nope', { px: PX, kinds: KINDS }), null);
});

test('CLI: validate exits 0/1, ingest refuses a bad packet, usage exits 2', () => {
  const cli = (...a) => spawnSync(process.execPath, ['--experimental-strip-types', '--no-warnings', join(REPO, 'scripts/packet/packet.mjs'), ...a], { encoding: 'utf8' });
  const demo = join(REPO, 'docs/pixel-knight/packets/demo-skeleton-ember');
  assert.equal(cli('validate', demo).status, 0);
  assert.match(cli('validate', demo).stdout, /33\/33 automatic checks pass/);
  const bad = packet({ ...skeleton(), skeleton_front: edit('skeleton_front', (p) => { p[3] = 90; }) });
  assert.equal(cli('validate', bad).status, 1);
  const to = tmp();
  assert.equal(cli('ingest', bad, '--to', to).status, 1);
  assert.equal(readdirSync(to).length, 0);
  assert.equal(cli('nonsense').status, 2);
});

test('ASSET-PIPELINE.md: sections, every check id, the round trip and the owner questions', () => {
  assert.ok(existsSync(DOC), 'docs/pixel-knight/ASSET-PIPELINE.md exists');
  const doc = readFileSync(DOC, 'utf8');
  for (const h of ['## 1. Scope and what v1 can and cannot do', '## 2. Inventory: needs against pixel_32', '## 3. Packet format', '## 4. Requests', '## 5. Ingest', '## 6. Acceptance bar', '## 7. Round trip', '## 8. Decisions for the owners']) {
    assert.ok(doc.includes(h), `heading: ${h}`);
  }
  const res = checkPacket({ dir: join(REPO, 'docs/pixel-knight/packets/demo-skeleton-ember'), against: PX, foeKinds: KINDS });
  const ids = new Set(res.checks.map((c) => c.id));
  for (const id of ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'S1', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'R1', 'R2', 'R3', 'R4', 'R5']) {
    assert.match(doc, new RegExp(`\\*\\*${id}\\*\\*`), `bar question ${id} is in the doc`);
  }
  const inv = inventory({ repo: REPO, kinds: KINDS });
  for (const n of [inv.files, inv.foeKinds, inv.kindsSharingASheet, inv.gapFoePoses, inv.gapFoeStateFrames, inv.gapPlayerStateFrames]) {
    assert.match(doc, new RegExp(`\\*\\*${n}\\*\\*`), `inventory number ${n} is stated`);
  }
  for (const k of KINDS) assert.ok(doc.includes('`' + k + '`'), `foe kind ${k} is in the inventory table`);
  assert.match(doc, /demo-skeleton-ember/);
  assert.match(doc, /roundtrip-compare\.png/);
  assert.ok(existsSync(join(REPO, 'docs/pixel-knight/packets/demo-skeleton-ember/roundtrip-compare.png')));
  assert.match(doc, /Decisions for the owners[\s\S]*render card/i);
  // linked from the docs index and the spec
  assert.match(readFileSync(join(REPO, 'docs/pixel-knight/README.md'), 'utf8'), /ASSET-PIPELINE\.md/);
  assert.match(readFileSync(join(REPO, 'CREDITS.md'), 'utf8'), /ASSET-PIPELINE\.md/);
});
