import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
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

test('artifact lists the test files that mention a declaration', () => {
  const withTests = inv.rows.filter((r) => Array.isArray(r.tests) && r.tests.length > 0);
  assert.ok(withTests.length > 90, `only ${withTests.length} rows list a test file`);
  assert.ok(inv.rows.find((r) => r.name === 'createGame').tests.includes('pk-game-inventory.test.mjs'));
});

// #142: the scan covers src/game.ts only; every src/systems module is named in the Scope section with its counts,
// so adding a declaration outside the scanned file without regenerating the scope note fails here.
test('scope note names every unscanned src/systems module with its declaration count', () => {
  const md = readFileSync(mdPath, 'utf8');
  assert.match(md, /^## Scope$/m, 'doc has a Scope section');
  assert.match(md, /scans `src\/game\.ts` only/, 'doc states the scope in one sentence');
  const dir = join(root, 'src/systems');
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts')).sort();
  assert.ok(files.length > 0, 'src/systems has modules');
  const decl = /^(?:export\s+)?(?:declare\s+)?(?:async\s+)?(const|type|interface|class|function)\s+[A-Za-z_$]/;
  for (const f of files) {
    const n = readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => decl.test(l)).length;
    const row = md.split('\n').find((l) => l.startsWith(`| \`src/systems/${f}\` |`));
    assert.ok(row, `Scope section lists src/systems/${f}`);
    assert.equal(Number(row.split('|')[3].trim()), n, `src/systems/${f}: scope note says ${row.split('|')[3].trim()} declarations, file has ${n}`);
  }
  assert.equal(inv.meta.notScanned.length, files.length, 'JSON meta lists the same modules');
});
