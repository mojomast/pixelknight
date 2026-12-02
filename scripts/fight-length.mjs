#!/usr/bin/env node
// Card #47: fight length per room on the shipped combat feel. Measurement only.
// Every area is run through the M5 sweep cell as encounter 'area:<id>' with DEFAULT_WEIGHT.
// Fight time runs from the first exchange of damage to the last foe down; a fall ends the run.
//
// Usage:
//   npm run measure:fights
//   node --experimental-strip-types scripts/fight-length.mjs --seeds 3 --pilot press
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCell } from '../tests/harness/sweep-encounter.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';
import { AREAS } from '../src/region.ts';

export const BANDS = { standard: [15, 30], elite: [60, 120], boss: [120, 180] };

export function bandFor(area, foeCount) {
  if (foeCount === 0) return 'none';
  if (area.kind === 'boss') return 'boss';
  if (area.kind === 'elite') return 'elite';
  return 'standard';
}

const round1 = (v) => Math.round(v * 10) / 10;

function mean(values) {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function spread(values) {
  if (values.length === 0) return null;
  const m = mean(values);
  const variance = values.reduce((a, b) => a + (b - m) * (b - m), 0) / values.length;
  return Math.sqrt(variance);
}

export function summarize(cells, areas) {
  return areas.map((area) => {
    const areaCells = cells.filter((cell) => cell.area === area.id);
    const cleared = areaCells.filter((cell) => cell.fightS !== null && cell.fightS !== undefined);
    const fightTimes = cleared.map((cell) => cell.fightS);
    const foes = areaCells.length ? Math.max(...areaCells.map((cell) => cell.foeCount ?? 0)) : 0;
    const band = bandFor(area, foes);
    const meanFight = fightTimes.length ? round1(mean(fightTimes)) : null;
    let outside = 0;
    if (band !== 'none' && meanFight !== null) {
      const [lo, hi] = BANDS[band];
      if (meanFight > hi) outside = round1(meanFight - hi);
      else if (meanFight < lo) outside = round1(meanFight - lo);
    }
    return {
      area: area.id,
      kind: area.kind,
      band,
      foes,
      runs: areaCells.length,
      mean: meanFight,
      spread: fightTimes.length ? round1(spread(fightTimes)) : null,
      min: fightTimes.length ? Math.min(...fightTimes) : null,
      max: fightTimes.length ? Math.max(...fightTimes) : null,
      hits: areaCells.length ? round1(mean(areaCells.map((cell) => cell.hitsTaken))) : null,
      falls: areaCells.filter((cell) => cell.survived === false).length,
      capped: areaCells.filter((cell) => cell.capped === true).length,
      outside,
    };
  });
}

function num(value) {
  return value === null || value === undefined ? '-' : String(value);
}

function range(row) {
  return row.min === null || row.max === null ? '-' : `${row.min}-${row.max}`;
}

function signed(value) {
  if (value === null || value === undefined) return '-';
  if (value === 0) return '0';
  return (value > 0 ? '+' : '') + value;
}

function outsideCell(row) {
  return row.band === 'none' || row.mean === null ? '-' : signed(row.outside);
}

export function renderTable(rows) {
  const lines = [
    '| area | kind | band | foes | runs | mean s | spread s | min-max s | hits | falls | outside |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.area} | ${row.kind} | ${row.band} | ${row.foes} | ${row.runs} | ${num(row.mean)} | ${num(row.spread)} | ${range(row)} | ${num(row.hits)} | ${row.falls} | ${outsideCell(row)} |`,
    );
  }
  lines.push('', 'Outside the band:');
  const outside = rows.filter((row) => row.outside !== 0 && row.outside !== null);
  if (outside.length === 0) lines.push('- none');
  else for (const row of outside) lines.push(`- ${row.area}: ${signed(row.outside)} s`);
  return lines.join('\n');
}

function parseFlags(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) continue;
    const eq = arg.indexOf('=');
    if (eq !== -1) flags[arg.slice(2, eq)] = arg.slice(eq + 1);
    else {
      flags[arg.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return flags;
}

function replaceTable(md, table) {
  const start = '<!-- table:start -->';
  const end = '<!-- table:end -->';
  const a = md.indexOf(start);
  const b = md.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error('FIGHT-LENGTH.md: table markers not found');
  return md.slice(0, a + start.length) + '\n' + table + '\n' + md.slice(b);
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  const seeds = Math.max(1, Number(flags.seeds ?? 3) || 3);
  const pilot = flags.pilot ?? 'press';

  const docPath = fileURLToPath(new URL('../docs/pixel-knight/FIGHT-LENGTH.md', import.meta.url));
  const resultsPath = fileURLToPath(new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url));

  const cells = [];
  for (const area of AREAS) {
    for (let i = 1; i <= seeds; i++) {
      const seed = 'FL-' + i;
      const cell = await runCell({ encounter: 'area:' + area.id, seed, weight: DEFAULT_WEIGHT, pilot });
      cells.push(cell);
      console.log(
        `fight-length: ${area.id} seed ${seed} foes ${cell.foeCount} fight ${cell.fightS === null ? '-' : cell.fightS + 's'} (${cells.length}/${AREAS.length * seeds})`,
      );
    }
  }

  fs.mkdirSync(path.dirname(resultsPath), { recursive: true });
  fs.writeFileSync(resultsPath, cells.map((cell) => JSON.stringify(cell)).join('\n') + '\n');

  const table = renderTable(summarize(cells, AREAS));
  const md = fs.readFileSync(docPath, 'utf8');
  fs.writeFileSync(docPath, replaceTable(md, table));

  console.log(`fight-length: wrote ${cells.length} cells and the table`);
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath && invokedPath === fileURLToPath(import.meta.url)) {
  await main();
}
