// Approved tests (card #80 ART-A, Board Runner): `node scripts/check-packet.mjs <packet.json | packetDir>`.
//   node --experimental-strip-types --test tests/pk-a80-check-packet.test.mjs
// The checker answers yes/no against docs/pixel-knight/ASSET-PIPELINE.md using the M2 bar in scripts/packet/check.mjs.
// Every failure line names the manifest field (or slot field) that broke, so a packet author knows what to fix:
//   FAIL <check id> field=<field> ...
// Exit codes: 0 the packet passes, 1 it fails the bar, 2 bad usage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decodePng, encodePng } from '../scripts/packet/png.mjs';

const REPO = join(import.meta.dirname, '..');
const DEMO = join(REPO, 'docs/pixel-knight/packets/demo-skeleton-ember');
const CLI = join(REPO, 'scripts/check-packet.mjs');

const run = (...args) => spawnSync(process.execPath, ['--experimental-strip-types', '--no-warnings', CLI, ...args], { cwd: REPO, encoding: 'utf8' });
function copyDemo() {
  const d = mkdtempSync(join(tmpdir(), 'pk-a80-'));
  cpSync(DEMO, d, { recursive: true });
  return d;
}
const manifest = (d) => JSON.parse(readFileSync(join(d, 'packet.json'), 'utf8'));
const writeManifest = (d, m) => writeFileSync(join(d, 'packet.json'), JSON.stringify(m, null, 1));
function editPng(d, file, fn) {
  const im = decodePng(readFileSync(join(d, file)));
  const out = fn({ width: im.width, height: im.height, rgba: new Uint8Array(im.rgba) });
  writeFileSync(join(d, file), encodePng(out.width, out.height, out.rgba));
}
const failLines = (r) => r.stdout.split('\n').filter((l) => l.startsWith('FAIL '));

test('CheckPacket::the demo packet passes, by packet.json path and by folder', () => {
  for (const arg of [join(DEMO, 'packet.json'), DEMO]) {
    const r = run(arg);
    assert.equal(r.status, 0, `exit 0 for ${arg}\n${r.stdout}${r.stderr}`);
    assert.deepEqual(failLines(r), [], 'no FAIL lines');
    assert.match(r.stdout, /PASS/, 'prints the passing checks');
  }
});

test('CheckPacket::bad usage exits 2', () => {
  assert.equal(run().status, 2, 'no argument');
  assert.equal(run(join(tmpdir(), 'pk-a80-does-not-exist', 'packet.json')).status, 2, 'missing path');
});

// One wrong field per case; the failure must name that field.
const MANIFEST_CASES = [
  ['license', (m) => { m.license = 'GPL-3.0'; }, /field=license\b/],
  ['palette', (m) => { m.palette = 'pixel_16'; }, /field=palette\b/],
  ['spec', (m) => { m.spec = 2; }, /field=spec\b/],
  ['packet name', (m) => { m.packet = ''; }, /field=packet\b/],
  ['source.kind', (m) => { m.source.kind = 'scraped'; }, /field=source\.kind\b/],
  ['source.derivedFrom', (m) => { delete m.source.derivedFrom; }, /field=source\.derivedFrom\b/],
  ['unknown slot', (m) => { m.slots.not_a_slot = 'skeleton_front.png'; }, /field=slots\.not_a_slot\b/],
  ['incomplete group', (m) => { delete m.slots.skeleton_alert; }, /field=slots\b.*skeleton_alert/],
];
for (const [name, mutate, want] of MANIFEST_CASES) {
  test(`CheckPacket::a wrong ${name} fails naming the field`, () => {
    const d = copyDemo();
    const m = manifest(d);
    mutate(m);
    writeManifest(d, m);
    if (name === 'incomplete group') unlinkSync(join(d, 'skeleton_alert.png'));
    const r = run(join(d, 'packet.json'));
    assert.equal(r.status, 1, `exit 1\n${r.stdout}`);
    assert.ok(failLines(r).some((l) => want.test(l)), `a FAIL line matches ${want}\n${failLines(r).join('\n')}`);
  });
}

const IMAGE_CASES = [
  ['dimensions', ({ width, height, rgba }) => {
    const w = width + 2; const out = new Uint8Array(w * height * 4);
    for (let y = 0; y < height; y++) out.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), y * w * 4);
    return { width: w, height, rgba: out };
  }, /field=slots\.skeleton_front\.dimensions\b/],
  ['soft alpha', (im) => { const i = im.rgba.findIndex((v, k) => k % 4 === 3 && v === 255); im.rgba[i] = 128; return im; }, /field=slots\.skeleton_front\.alpha\b/],
  ['colours', (im) => {
    let n = 0;
    for (let p = 0; p < im.width * im.height && n < 40; p++) if (im.rgba[p * 4 + 3] === 255) { im.rgba[p * 4] = (n * 6) & 255; im.rgba[p * 4 + 1] = 200 - n; im.rgba[p * 4 + 2] = n * 3; n++; }
    return im;
  }, /field=slots\.skeleton_front\.colours\b/],
  ['anchor', ({ width, height, rgba }) => {
    const out = new Uint8Array(rgba.length); const lift = 8;
    out.set(rgba.subarray(lift * width * 4), 0);
    return { width, height, rgba: out };
  }, /field=slots\.skeleton_front\.anchor\b/],
  ['corners', (im) => { im.rgba.set([10, 10, 10, 255], 0); return im; }, /field=slots\.skeleton_front\.corners\b/],
];
for (const [name, fn, want] of IMAGE_CASES) {
  test(`CheckPacket::a skeleton_front with wrong ${name} fails naming the slot field`, () => {
    const d = copyDemo();
    editPng(d, manifest(d).slots.skeleton_front, fn);
    const r = run(d);
    assert.equal(r.status, 1, `exit 1\n${r.stdout}`);
    assert.ok(failLines(r).some((l) => want.test(l)), `a FAIL line matches ${want}\n${failLines(r).join('\n')}`);
  });
}

test('CheckPacket::an unlisted PNG in the folder fails naming files', () => {
  const d = copyDemo();
  cpSync(join(d, 'skeleton_front.png'), join(d, 'stray.png'));
  const r = run(d);
  assert.equal(r.status, 1);
  assert.ok(failLines(r).some((l) => /field=files\b.*stray\.png/.test(l)), failLines(r).join('\n'));
});

test('CheckPacket::ASSET-PIPELINE.md documents the checker, its field names and the ambiguous rules', () => {
  const doc = readFileSync(join(REPO, 'docs/pixel-knight/ASSET-PIPELINE.md'), 'utf8');
  assert.ok(doc.includes('scripts/check-packet.mjs'), 'names the checker');
  for (const f of ['field=', 'license', 'palette', 'source.kind', 'dimensions', 'anchor', 'colours']) assert.ok(doc.includes(f), 'documents ' + f);
  assert.match(doc, /ambigu/i, 'says which spec rules are ambiguous');
  assert.ok(existsSync(CLI));
});
