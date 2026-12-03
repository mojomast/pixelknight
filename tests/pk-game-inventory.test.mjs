import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const jsonPath = join(root, 'docs/pixel-knight/game-inventory.json');
const mdPath = join(root, 'docs/pixel-knight/GAME-INVENTORY.md');
const script = join(root, 'scripts/pk-inventory-game.mjs');
const inv = JSON.parse(readFileSync(jsonPath, 'utf8'));

function scanCount() {
  const lines = readFileSync(join(root, 'src/game.ts'), 'utf8').split('\n');
  const cg = lines.findIndex((l) => /^export\s+(?:async\s+)?function\s+createGame\b/.test(l));
  let end = lines.length - 1;
  while (end > cg && lines[end] !== '}') end--;
  let n = 0;
  lines.forEach((l, i) => {
    const inside = i > cg && i < end;
    if (!inside && /^(?:export\s+)?(?:declare\s+)?(?:async\s+)?(?:const|type|interface|class|function)\s+[A-Za-z_$]/.test(l)) n++;
    if (inside && /^ {2}(?:(?:const|let)\s+\S|(?:async\s+)?function\s|class\s)/.test(l)) n++;
  });
  return n;
}

test('inventory JSON shape and unique names', () => {
  assert.ok(Array.isArray(inv.rows));
  const names = inv.rows.map((r) => r.name);
  assert.equal(new Set(names).size, names.length);
});

test('row count matches a re-scan of src/game.ts', () => {
  const n = scanCount();
  console.log(`game-inventory rows: ${inv.rows.length} (re-scan: ${n})`);
  assert.equal(inv.rows.length, n);
});

test('row spans and tags are well formed', () => {
  const ok = new Set(['save', 'room', 'modal', 'frame']);
  for (const r of inv.rows) {
    assert.ok(r.startLine <= r.endLine, r.name);
    assert.equal(r.loc, r.endLine - r.startLine + 1, r.name);
    for (const t of r.tags) assert.ok(ok.has(t), `${r.name}: ${t}`);
  }
});

test('committed inventory is up to date (check mode never writes)', () => {
  const before = [readFileSync(jsonPath), readFileSync(mdPath)];
  execFileSync(process.execPath, [script, '--check'], { stdio: 'pipe' });
  const after = [readFileSync(jsonPath), readFileSync(mdPath)];
  assert.ok(before[0].equals(after[0]), 'json was modified');
  assert.ok(before[1].equals(after[1]), 'md was modified');
});

test('artifact does not list test files (depends on src/game.ts only)', () => {
  for (const r of inv.rows) assert.ok(!Object.hasOwn(r, 'tests'), r.name);
  const md = readFileSync(mdPath, 'utf8').split('\n');
  const at = md.indexOf('## Rows');
  const header = md.slice(at).find((l) => l.startsWith('| Name |'));
  assert.ok(header && !/Tests/.test(header), header);
});
