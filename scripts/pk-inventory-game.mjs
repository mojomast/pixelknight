#!/usr/bin/env node
// Card #95 - mechanical inventory of src/game.ts.
// Scope (card #142): src/game.ts ONLY. Modules moved out of game.ts into src/systems/ are intentionally not inventoried;
// the doc's Scope section lists each of them with its line and top-level declaration counts, so --check drifts when one changes.
// Usage: node scripts/pk-inventory-game.mjs [--check]  (--check writes nothing; exits 1 if the committed files drifted)
// Writes docs/pixel-knight/game-inventory.json and docs/pixel-knight/GAME-INVENTORY.md.
// Deterministic: no timestamps, no absolute paths, no randomness. No dependencies.
// Parsing is textual (indent + regex), not a TypeScript AST; limits are listed in the generated doc.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src', 'game.ts');
const TESTS_DIR = join(ROOT, 'tests');
const OUT_JSON = join(ROOT, 'docs', 'pixel-knight', 'game-inventory.json');
const OUT_MD = join(ROOT, 'docs', 'pixel-knight', 'GAME-INVENTORY.md');

const CARD_CLAIM = 238; // the card's figure, quoted for comparison only
const INBOUND_CAP = 40;
const CLUSTER_MAX = 30;
const TRUNC_NAMES = 20;
const TRUNC_FOREIGN = 12;
const TAGS = ['save', 'room', 'modal', 'frame'];
const TAG_SIGNALS = {
  save: /save|Save|SAVE_KEY|RUN_KEY|EXTRA_KEY|SETTINGS_KEY|localStorage|serialize/,
  room: /room|Room|enterArea|areaId|transition/,
  modal: /modal|Modal|sanctuary|shrine|well|panel/,
  frame: /frame|requestAnimationFrame|tick|step|update|render|sync/,
};

const lines = readFileSync(SRC, 'utf8').split('\n');
if (lines[lines.length - 1] === '') lines.pop();
const indentOf = (s) => s.length - s.trimStart().length;
const IDENT = /[A-Za-z_$][\w$]*/g;

// ---- imports from other src/ modules ----
const MODULE_DECL = /^(?:export\s+)?(?:declare\s+)?(?:async\s+)?(const|type|interface|class|function)\s+([A-Za-z_$][\w$]*)/;
const firstDecl = lines.findIndex((l) => MODULE_DECL.test(l));
const importText = lines.slice(0, firstDecl).join('\n');
const imported = new Set();
for (const m of importText.matchAll(/import\s+(?:type\s+)?([^'"]*?)\s*from\s*'(\.[^']*)'/g)) {
  const clause = m[1];
  const braces = clause.match(/\{([^}]*)\}/);
  if (braces) {
    for (const part of braces[1].split(',')) {
      const p = part.trim().replace(/^type\s+/, '');
      if (!p) continue;
      const asM = p.match(/\bas\s+([\w$]+)$/);
      imported.add(asM ? asM[1] : p);
    }
  }
  const star = clause.match(/\*\s+as\s+([\w$]+)/);
  if (star) imported.add(star[1]);
  const def = clause.replace(/\{[^}]*\}/, '').replace(/\*\s+as\s+[\w$]+/, '').replace(/,/g, '').trim();
  if (def) imported.add(def);
}

// ---- find declarations ----
const cgIdx = lines.findIndex((l) => /^export\s+(?:async\s+)?function\s+createGame\b/.test(l));
if (cgIdx < 0) throw new Error('createGame not found');
let cgEnd = lines.length - 1;
while (cgEnd > cgIdx && lines[cgEnd] !== '}') cgEnd--;

const CONTINUE_START = /^[.?:|&+*\-/]/; // continuation of a multi-line expression at base indent
function spanEnd(startIdx, base, limitIdx) {
  let end = startIdx;
  for (let j = startIdx + 1; j <= limitIdx; j++) {
    const l = lines[j];
    if (l.trim() === '') continue;
    const t = l.trimStart();
    const ind = indentOf(l);
    if (ind > base) { end = j; continue; }
    if (ind === base && /^[})\]]/.test(t)) { end = j; continue; }
    if (ind === base && CONTINUE_START.test(t) && !t.startsWith('//')) { end = j; continue; }
    break;
  }
  while (end > startIdx && (lines[end].trim() === '' || lines[end].trim().startsWith('//'))) end--;
  return end;
}

// pattern source for `const { a, b } = ...` (may span lines)
function patternAt(idx, col) {
  let depth = 0;
  let out = '';
  for (let j = idx; j < lines.length; j++) {
    const s = j === idx ? lines[j].slice(col) : lines[j];
    for (const ch of s) {
      out += ch;
      if (ch === '{' || ch === '[') depth++;
      if (ch === '}' || ch === ']') { depth--; if (depth === 0) return out; }
    }
    out += ' ';
  }
  throw new Error(`unterminated pattern at line ${idx + 1}`);
}
function normPattern(src) {
  return src.replace(/\s+/g, ' ').replace(/([{[]) /g, '$1').replace(/ ([}\]])/g, '$1').replace(/,(?=\S)/g, ', ');
}
function boundNames(src) {
  const inner = src.slice(1, -1);
  return inner.split(',').map((p) => p.trim()).filter(Boolean).map((p) => {
    p = p.replace(/^\.\.\./, '').replace(/\s*=.*$/, '');
    const c = p.lastIndexOf(':');
    return (c >= 0 ? p.slice(c + 1) : p).trim();
  }).filter((n) => /^[A-Za-z_$][\w$]*$/.test(n));
}

const rows = [];
function pushRow(r) { rows.push(r); }

// module-level (col 0, before/after createGame excluded by span)
for (let i = firstDecl; i < lines.length; i++) {
  if (i > cgIdx && i <= cgEnd) continue;
  const m = lines[i].match(MODULE_DECL);
  if (!m) continue;
  const isCG = i === cgIdx;
  const end = isCG ? cgEnd : spanEnd(i, 0, lines.length - 1);
  pushRow({ name: m[2], names: [m[2]], kind: m[1], scope: 'module', startIdx: i, endIdx: end, bodyEnd: isCG ? headerEnd(i) : end });
}
function headerEnd(i) {
  for (let j = i; j <= cgEnd; j++) if (/\{\s*$/.test(lines[j])) return j;
  return i;
}

// inside createGame at exactly two spaces
const CG_DECL = /^ {2}(?:(const|let)\s+(?=\S)|(?:async\s+)?(function)\s+|(class)\s+)/;
for (let i = cgIdx + 1; i < cgEnd; i++) {
  const l = lines[i];
  const m = l.match(CG_DECL);
  if (!m) continue;
  const kind = m[1] || m[2] || m[3];
  const rest = l.slice(m[0].length);
  let name;
  let names;
  if (m[1] && (rest.startsWith('{') || rest.startsWith('['))) {
    const src = patternAt(i, m[0].length);
    name = normPattern(src);
    names = boundNames(src);
  } else {
    const id = rest.match(/^([A-Za-z_$][\w$]*)/);
    if (!id) throw new Error(`cannot name declaration at line ${i + 1}`);
    name = id[1];
    names = [name];
  }
  const end = spanEnd(i, 2, cgEnd - 1);
  pushRow({ name, names, kind, scope: 'createGame', startIdx: i, endIdx: end, bodyEnd: end });
}
rows.sort((a, b) => a.startIdx - b.startIdx);

const seen = new Set();
for (const r of rows) {
  if (seen.has(r.name)) throw new Error(`duplicate row name ${r.name} (line ${r.startIdx + 1})`);
  seen.add(r.name);
}

// ---- references ----
const identOwner = new Map(); // identifier -> row index
rows.forEach((r, i) => { for (const n of r.names) if (!identOwner.has(n)) identOwner.set(n, i); });
const letIdents = new Set(rows.filter((r) => r.kind === 'let').flatMap((r) => r.names));

const testMap = new Map(); // identifier -> Set(file)
for (const f of readdirSync(TESTS_DIR).filter((x) => x.endsWith('.test.mjs')).sort()) {
  const txt = readFileSync(join(TESTS_DIR, f), 'utf8');
  for (const id of new Set(txt.match(IDENT) || [])) {
    if (!testMap.has(id)) testMap.set(id, new Set());
    testMap.get(id).add(f);
  }
}

rows.forEach((r, i) => {
  r.text = lines.slice(r.startIdx, r.bodyEnd + 1).join('\n');
  const toks = new Set(r.text.match(IDENT) || []);
  r.outIdx = new Set();
  r.outImports = new Set();
  r.letMentions = new Set();
  for (const t of toks) {
    const o = identOwner.get(t);
    if (o !== undefined) {
      if (o !== i) r.outIdx.add(o);
    } else if (imported.has(t)) r.outImports.add(t);
    if (letIdents.has(t)) r.letMentions.add(t);
  }
  if (r.kind === 'let') for (const n of r.names) r.letMentions.add(n);
  r.tests = [...new Set(r.names.flatMap((n) => [...(testMap.get(n) || [])]))].sort();
  r.tags = TAGS.filter((t) => TAG_SIGNALS[t].test(r.text));
});
const inIdx = rows.map(() => new Set());
rows.forEach((r, i) => { for (const o of r.outIdx) inIdx[o].add(i); });

// ---- clustering ----
// Full weighted graph: one-way reference 1, mutual reference 2, shared `let` name +2.
// An edge is strong when weight >= 2 (mutual reference or shared mutable state).
const n = rows.length;
const adj = rows.map(() => new Map());
function addW(a, b, w) {
  adj[a].set(b, (adj[a].get(b) || 0) + w);
  adj[b].set(a, (adj[b].get(a) || 0) + w);
}
for (let a = 0; a < n; a++) {
  for (const b of rows[a].outIdx) {
    const mutual = rows[b].outIdx.has(a);
    if (mutual && a > b) continue; // count the pair once
    addW(a, b, mutual ? 2 : 1);
  }
}
const byLet = new Map();
rows.forEach((r, i) => { for (const l of r.letMentions) { if (!byLet.has(l)) byLet.set(l, []); byLet.get(l).push(i); } });
const sharedLetPairs = new Set();
for (const members of byLet.values()) {
  for (let x = 0; x < members.length; x++) for (let y = x + 1; y < members.length; y++) {
    sharedLetPairs.add(members[x] * n + members[y]);
  }
}
for (const key of [...sharedLetPairs].sort((p, q) => p - q)) addW(Math.floor(key / n), key % n, 2);

const STRONG = 2;
const strongAdj = rows.map(() => new Map());
const edges = [];
for (let a = 0; a < n; a++) {
  for (const [b, w] of [...adj[a].entries()].sort((p, q) => p[0] - q[0])) {
    if (b < a) continue;
    edges.push({ a: rows[a].name, b: rows[b].name, weight: w });
    if (w >= STRONG) { strongAdj[a].set(b, w); strongAdj[b].set(a, w); }
  }
}

// connected components over `pool` (a Set of row indexes) using strong edges
function componentsOf(pool) {
  const seenN = new Set();
  const out = [];
  for (const s of [...pool].sort((a, b) => a - b)) {
    if (seenN.has(s)) continue;
    const comp = [];
    const stack = [s];
    seenN.add(s);
    while (stack.length) {
      const v = stack.pop();
      comp.push(v);
      for (const w of strongAdj[v].keys()) if (pool.has(w) && !seenN.has(w)) { seenN.add(w); stack.push(w); }
    }
    out.push(comp.sort((a, b) => a - b));
  }
  return out;
}
const allComps = componentsOf(new Set(rows.map((_, i) => i)));
const rawClusters = []; // non-loose
const looseRows = new Set(); // rows with no strong edge in their final component (incl. removed hubs)
const splitLog = []; // one entry per split component: size, removals
function splitComp(comp, log) {
  if (comp.length === 1) { looseRows.add(comp[0]); return; }
  if (comp.length <= CLUSTER_MAX) { rawClusters.push(comp); return; }
  const pool = new Set(comp);
  let hub = -1;
  let best = -1;
  for (const v of comp) {
    let d = 0;
    for (const w of strongAdj[v].keys()) if (pool.has(w)) d++;
    if (d > best) { best = d; hub = v; }
  }
  pool.delete(hub);
  looseRows.add(hub);
  log.removals++;
  for (const c of componentsOf(pool)) splitComp(c, log);
}
for (const comp of allComps) {
  if (comp.length === 1) { looseRows.add(comp[0]); continue; }
  const log = { size: comp.length, first: rows[comp[0]].startIdx + 1, removals: 0 };
  splitComp(comp, log);
  if (log.removals) splitLog.push(log);
}
rawClusters.sort((a, b) => a[0] - b[0]);

const leadToken = (name) => {
  const id = name.startsWith('{') || name.startsWith('[') ? (name.match(/[A-Za-z_$][\w$]*/) || [name])[0] : name;
  return id.replace(/^[_$]+/, '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').split('_')[0].toLowerCase();
};
const foreignOf = (members) => {
  const set = new Set(members);
  const foreign = new Map();
  for (const i of members) for (const o of rows[i].outIdx) if (!set.has(o)) foreign.set(o, (foreign.get(o) || 0) + 1);
  return [...foreign.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([o]) => rows[o].name);
};
const spanOf = (members) => ({
  startLine: Math.min(...members.map((i) => rows[i].startIdx + 1)),
  endLine: Math.max(...members.map((i) => rows[i].endIdx + 1)),
});
// label token: most frequent leading token (ties: alphabetical); duplicates get the lowest line appended
const tokens = rawClusters.map((members) => {
  const counts = new Map();
  for (const i of members) for (const nm of rows[i].names) {
    const t = leadToken(nm);
    counts.set(t, (counts.get(t) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
});
const tokenUse = new Map();
for (const t of tokens) tokenUse.set(t, (tokenUse.get(t) || 0) + 1);
const LOOSE_ORDER = [...TAGS, 'none'];
const looseGroups = LOOSE_ORDER.map(() => []);
for (const i of [...looseRows].sort((a, b) => a - b)) {
  const t = TAGS.find((x) => rows[i].tags.includes(x)) || 'none';
  looseGroups[LOOSE_ORDER.indexOf(t)].push(i);
}
const clusters = [];
rawClusters.forEach((members, k) => {
  const span = spanOf(members);
  const label = tokenUse.get(tokens[k]) > 1 ? `${tokens[k]}-*@${span.startLine}` : `${tokens[k]}-*`;
  clusters.push({ label, loose: false, members, ...span });
});
LOOSE_ORDER.forEach((t, k) => {
  if (!looseGroups[k].length) return;
  clusters.push({ label: `loose (${t})`, loose: true, members: looseGroups[k], ...spanOf(looseGroups[k]) });
});
clusters.forEach((c, k) => {
  const id = `cluster-${String(k + 1).padStart(2, '0')}`;
  c.id = id;
  c.label = `${id} (${c.label})`;
  c.memberCount = c.members.length;
  c.foreignRefs = foreignOf(c.members);
  c.members = c.members.map((i) => rows[i].name);
});
const nonLoose = clusters.filter((c) => !c.loose);
const largest = Math.max(...clusters.map((c) => c.memberCount));
const largestNonLoose = nonLoose.length ? Math.max(...nonLoose.map((c) => c.memberCount)) : 0;
const rowsCovered = clusters.reduce((s, c) => s + c.memberCount, 0);

// ---- output rows ----
const outRows = rows.map((r, i) => ({
  name: r.name,
  kind: r.kind,
  scope: r.scope,
  startLine: r.startIdx + 1,
  endLine: r.endIdx + 1,
  loc: r.endIdx - r.startIdx + 1,
  inbound: [...inIdx[i]].map((x) => rows[x].name).sort().slice(0, INBOUND_CAP),
  inboundCount: inIdx[i].size,
  outbound: [...[...r.outIdx].map((x) => rows[x].name), ...r.outImports].sort(),
  tests: r.tests,
  tags: r.tags,
}));

// ---- reconciliation numbers ----
const kindCounts = {};
for (const r of outRows) kindCounts[r.kind] = (kindCounts[r.kind] || 0) + 1;
const FN_EXPR = /^\s*const\s+[\w$]+(?::\s*[^=]+?)?\s*=\s*(?:async\s+)?(?:\([^;]*?\)\s*(?::\s*[^;=]+?)?|[\w$]+)\s*=>/;
const fnExprCount = rows.filter((r) => r.kind === 'const' && FN_EXPR.test(lines.slice(r.startIdx, r.startIdx + 4).join(' '))).length;
let nested = 0;
for (let i = cgIdx + 1; i < cgEnd; i++) if (/^ {4,}(?:const|let)\s/.test(lines[i])) nested++;
const covered = new Set();
for (const r of rows) if (r.scope === 'createGame') for (let j = r.startIdx; j <= r.endIdx; j++) covered.add(j);
let uncovered = 0;
for (let i = cgIdx + 1; i < cgEnd; i++) if (lines[i].trim() !== '' && !covered.has(i)) uncovered++;
const splitText = splitLog.length
  ? `${splitLog.length} of ${allComps.length} strong components exceeded ${CLUSTER_MAX} rows and were split: ${splitLog.map((l) => `one of ${l.size} rows (lowest line ${l.first}) split ${l.removals} times`).join('; ')}.`
  : `None of the ${allComps.length} strong components exceeded ${CLUSTER_MAX} rows, so none were split.`;
const capText = `Result: ${nonLoose.length} non-loose clusters, largest ${largestNonLoose} rows (cap ${CLUSTER_MAX}${largestNonLoose <= CLUSTER_MAX ? ', met' : ', NOT met'}), and ${looseRows.size} rows in loose clusters.`;
// ---- scope (#142): src/systems/*.ts are outside the scan; list them so the doc never silently shrinks ----
const SYSTEMS_DIR = join(ROOT, 'src', 'systems');
const notScanned = (existsSync(SYSTEMS_DIR) ? readdirSync(SYSTEMS_DIR).filter((f) => f.endsWith('.ts')).sort() : []).map((f) => {
  const sl = readFileSync(join(SYSTEMS_DIR, f), 'utf8').split('\n');
  if (sl[sl.length - 1] === '') sl.pop();
  return { file: `src/systems/${f}`, lines: sl.length, declarations: sl.filter((l) => MODULE_DECL.test(l)).length };
});
const meta = {
  source: 'src/game.ts',
  notScanned,
  sourceLines: lines.length,
  importedIdentifiers: imported.size,
  cardClaim: CARD_CLAIM,
  total: rows.length,
  module: rows.filter((r) => r.scope === 'module').length,
  createGame: rows.filter((r) => r.scope === 'createGame').length,
  kinds: Object.fromEntries(Object.entries(kindCounts).sort()),
  mutableLet: kindCounts.let || 0,
  functionExpressionConsts: fnExprCount,
  nestedDeclarationsExcluded: nested,
  createGameStart: cgIdx + 1,
  createGameEnd: cgEnd + 1,
  createGameNonRowLines: uncovered,
  clusterCount: clusters.length,
  nonLooseClusters: nonLoose.length,
  looseClusters: clusters.length - nonLoose.length,
  largestCluster: largest,
  largestNonLooseCluster: largestNonLoose,
  rowsCovered,
  strongComponents: allComps.length,
  splitComponents: splitLog,
};
const jsonText = JSON.stringify({ meta, clusters, edges, rows: outRows }, null, 2) + '\n';

// ---- markdown ----
const bt = (s) => '`' + s.replace(/\|/g, '\\|') + '`';
const lineSpan = (r) => (r.startLine === r.endLine ? `${r.startLine}` : `${r.startLine}-${r.endLine}`);
const truncTo = (cap) => (arr) => (arr.length > cap ? arr.slice(0, cap).map(bt).join(', ') + ` +${arr.length - cap} more` : arr.map(bt).join(', ')) || '-';
const truncNames = truncTo(TRUNC_NAMES);
const truncForeign = truncTo(TRUNC_FOREIGN);
const md = [];
md.push('# game.ts inventory');
md.push('');
md.push('Card #95 (feeds #70), branch `claude/95-sub1-game-inventory`. Regenerate: `node scripts/pk-inventory-game.mjs`. Generated file - edit the script, not this doc. Machine-readable copy: [game-inventory.json](game-inventory.json). Region-level companion: [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md).');
md.push('');
md.push('## Scope');
md.push('');
md.push(`This inventory scans \`src/game.ts\` only; the ${notScanned.length} modules moved out of it into \`src/systems/\` are intentionally not inventoried, and are listed here so the map does not shrink silently.`);
md.push('');
md.push('| Not scanned | Lines | Top-level declarations |');
md.push('|---|---|---|');
for (const m of notScanned) md.push(`| \`${m.file}\` | ${m.lines} | ${m.declarations} |`);
md.push('');
md.push('## Reconciliation');
md.push('');
md.push(`Counting rule: one row per column-0 \`const\`/\`type\`/\`interface\`/\`class\`/\`function\` in \`src/game.ts\`, plus one row per declaration at exactly two-space indent inside \`createGame\` (\`const\`, \`let\`, \`function\`, \`class\`; a destructuring pattern is one row). Declarations at four or more spaces are nested block locals and are not rows. The \`createGame\` function itself is a module row (its references are measured from its signature only).`);
md.push('');
md.push('| Measure | Value |');
md.push('|---|---|');
md.push(`| \`src/game.ts\` lines | ${meta.sourceLines} |`);
md.push(`| \`createGame\` span | ${meta.createGameStart}-${meta.createGameEnd} |`);
md.push(`| **Total rows** | **${meta.total}** |`);
md.push(`| Card's figure | ${CARD_CLAIM} |`);
md.push(`| Difference from card | ${meta.total - CARD_CLAIM >= 0 ? '+' : ''}${meta.total - CARD_CLAIM} |`);
md.push(`| Module-level rows | ${meta.module} |`);
md.push(`| Inside \`createGame\` | ${meta.createGame} |`);
for (const [k, v] of Object.entries(meta.kinds)) md.push(`| Kind \`${k}\` | ${v} |`);
md.push(`| Mutable \`let\` | ${meta.mutableLet} |`);
md.push(`| \`const\` function expressions (approximate regex) | ${meta.functionExpressionConsts} |`);
md.push(`| Nested (4+ space) \`const\`/\`let\` lines, excluded | ${meta.nestedDeclarationsExcluded} |`);
md.push(`| Non-blank \`createGame\` lines outside any row (statements, listeners) | ${meta.createGameNonRowLines} |`);
md.push('');
md.push(meta.total === CARD_CLAIM
  ? `The total matches the card's ${CARD_CLAIM}.`
  : `The total is **${meta.total}, not ${CARD_CLAIM}**. The card's figure does not match this rule; the rule was not bent to hit it. [GAME-DECOMPOSITION.md](GAME-DECOMPOSITION.md) counts at region level with its own rule (it reports 336 declarations and 109 \`let\`); this inventory's \`let\` count is ${meta.mutableLet}. Differences come from the counting rule (two-space only here), not from changed source.`);
md.push('');
md.push('## Derivation');
md.push('');
md.push(`Rows are found by indentation and regex over the source text (no TypeScript AST); a row spans from its declaration line to the last line before the next line at the same indent that does not close a bracket or continue an expression. Outbound references of a row are the identifiers in its span that are the name (or a destructured binding) of another row, plus identifiers it uses that were imported from other \`src/\` modules (${meta.importedIdentifiers} imported names); inbound is the inverse, and matching is by whole identifier token, not scope-aware, so comments, strings and shadowed names also count. Clusters are built from an undirected weighted graph over rows (the full graph is in the JSON as \`edges\`): an edge weighs 1 when one row references the other, 2 when both do (mutual), and +2 more when both mention the same \`let\` name (approximate shared mutable state). Only strong edges (weight >= 2, i.e. mutual reference or shared \`let\`) are used for grouping. Connected components over strong edges are kept as clusters when they have 2 to ${CLUSTER_MAX} rows; a larger component is split by repeatedly removing the single node with the most strong edges inside the current component (ties: lowest line number) and re-running components until every piece is at most ${CLUSTER_MAX} rows. ${splitText} Removed hub rows and rows with no strong edge (including single-row leftovers) are not clustered by structure: they become members of \`loose\` clusters, one per tag in the order save, room, modal, frame (a row with several tags joins its first), and \`loose (none)\` for rows with no tag. ${capText} Non-loose clusters are numbered by lowest line, with loose clusters last, and labelled \`<most frequent leading identifier token of members>-*\` (camelCase/snake split, ties alphabetical), with the lowest line number appended (\`-*@line\`) when another cluster has the same token. Clusters are candidates derived from references only; no seams are decided here.`);
md.push('');
md.push('Tag legend (substring match on the row text, so a tag is a signal and not a classification; a row may carry several): `save` = save, Save, SAVE_KEY, RUN_KEY, EXTRA_KEY, SETTINGS_KEY, localStorage, serialize. `room` = room, Room, enterArea, areaId, transition. `modal` = modal, Modal, sanctuary, shrine, well, panel. `frame` = frame, requestAnimationFrame, tick, step, update, render, sync.');
md.push('');
md.push('## Hard boundaries');
md.push('');
for (const t of TAGS) {
  const sel = outRows.filter((r) => r.tags.includes(t));
  md.push(`### ${t} (${sel.length} rows)`);
  md.push('');
  md.push('| Name | Scope | Lines | LOC |');
  md.push('|---|---|---|---|');
  for (const r of sel) md.push(`| ${bt(r.name)} | ${r.scope} | ${lineSpan(r)} | ${r.loc} |`);
  md.push('');
}
md.push('## Clusters');
md.push('');
md.push(`${clusters.length} clusters (${nonLoose.length} non-loose, ${clusters.length - nonLoose.length} loose); largest cluster ${largest} rows (largest non-loose ${largestNonLoose}); ${rowsCovered} of ${meta.total} rows covered. Member names truncated at ${TRUNC_NAMES}, foreign rows at ${TRUNC_FOREIGN}; the JSON has everything.`);
md.push('');
md.push('| Cluster | Members | Lines | Member names | Foreign rows referenced |');
md.push('|---|---|---|---|---|');
for (const c of clusters) md.push(`| ${c.label} | ${c.memberCount} | ${c.startLine}-${c.endLine} | ${truncNames(c.members)} | ${truncForeign(c.foreignRefs)} |`);
md.push('');
md.push('## Rows');
md.push('');
md.push('Full table; the JSON has the inbound/outbound lists. Tests are `tests/*.test.mjs` files that mention the name as a word. Any merge that adds or edits a test file must regenerate this artifact (`node scripts/pk-inventory-game.mjs`) — see AGENTS.md "Merge when".');
md.push('');
md.push('| Name | Scope | Lines | LOC | Inbound | Tags | Tests |');
md.push('|---|---|---|---|---|---|---|');
for (const r of outRows) md.push(`| ${bt(r.name)} | ${r.scope} | ${lineSpan(r)} | ${r.loc} | ${r.inboundCount} | ${r.tags.join(', ') || '-'} | ${r.tests.join(', ') || '-'} |`);
md.push('');
const mdText = md.join('\n');
if (process.argv.includes('--check')) {
  let bad = false;
  for (const [file, text] of [[OUT_JSON, jsonText], [OUT_MD, mdText]]) {
    if (!existsSync(file)) { console.error(`game-inventory: missing ${file}`); bad = true; }
    else if (readFileSync(file, 'utf8') !== text) { console.error(`game-inventory: ${file} is out of date`); bad = true; }
  }
  if (bad) { console.error('run: node scripts/pk-inventory-game.mjs and commit the regenerated files'); process.exit(1); }
  console.log(`game-inventory: up to date (${meta.total} rows)`);
  process.exit(0);
}
writeFileSync(OUT_JSON, jsonText);
writeFileSync(OUT_MD, mdText);
console.log(`game-inventory: ${meta.total} rows (${meta.module} module, ${meta.createGame} createGame), ${meta.mutableLet} let, ${clusters.length} clusters`);
