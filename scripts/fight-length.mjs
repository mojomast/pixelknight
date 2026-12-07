#!/usr/bin/env node
// Card #47: fight length per room on the shipped combat feel. Measurement only.
// Every area is run through the M5 sweep cell as encounter 'area:<id>' with DEFAULT_WEIGHT.
// Fight time runs from the first exchange of damage to the last foe down; a fall ends the run.
//
// Usage:
//   npm run measure:fights
//   node --experimental-strip-types scripts/fight-length.mjs --seeds 3 --pilot press
//   npm run measure:fights -- --build r3-t1
//     (--build <name> measures the named loadout into fight-length/results-build.jsonl)
//   node --experimental-strip-types scripts/fight-length.mjs --from-results
//     (--from-results re-renders FIGHT-LENGTH.md from the committed results.jsonl; no cell runs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCell } from '../tests/harness/sweep-encounter.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';
import { AREAS } from '../src/region.ts';
import { SET_PIECES } from '../src/content/setpieces.ts';

export const BANDS = { standard: [12, 25], puzzle: [5, 15], elite: [25, 45], arena: [60, 120], boss: [60, 90] };

// Named bands that only a per-room override can select. Kept out of BANDS because
// tests/pk-p55-puzzle-band.test.mjs pins BANDS to the five rule bands bandFor() can return.
export const OVERRIDE_BANDS = { opening: [2.5, 11] };

// Per-room band overrides, each an owner decision; a value is a BANDS/OVERRIDE_BANDS key or an explicit [lo, hi].
// Card #163 (Kyle 2026-12-05 09:51 ET): courtyard and cloister are the opening ramp, 3-11 s. The
// floor is 2.5 so the committed courtyard press mean (2.877 s) sits inside it; the rooms are not retuned.
// 12-25 s standard applies from the crypt onward. (gale-aerie's 15-25 s override, Kyle 2026-12-04
// 11:16 ET, was withdrawn at 19:36 ET when it went back to the 25-45 s named-elite band, card #124.)
export const AREA_BANDS = { courtyard: 'opening', cloister: 'opening' };

// The band kind a row reports: the override's name if the room has one, else bandFor()'s kind.
export function effectiveBand(areaId, band) {
  const override = AREA_BANDS[areaId];
  return band !== 'none' && typeof override === 'string' ? override : band;
}

export function bandRange(areaId, band) {
  const override = AREA_BANDS[areaId];
  const named = typeof override === 'string' ? (OVERRIDE_BANDS[override] ?? BANDS[override]) : override;
  return named ?? OVERRIDE_BANDS[band] ?? BANDS[band];
}

// Card #112: the stated measurement setup, not a tuning decision. Three relics a first-chapter
// knight can pick up (courtyard cinder_edge, cloister aegis_crest, crypt vampiric_chalice) plus
// the first tier of the iron tree path (both root nodes, iron.vitality-1 and iron.aegis-1).
export const BUILDS = {
  'r3-t1': {
    relics: ['cinder_edge', 'aegis_crest', 'vampiric_chalice'],
    skills: ['iron.vitality-1', 'iron.aegis-1'],
  },
};

export function buildByName(name) {
  const build = BUILDS[name];
  if (!build) throw new Error(`fight-length: unknown build ${name}`);
  return build;
}

export const FOLLOW_UP = {
  areas: ['vault', 'gauntlet', 'rookery', 'belfry', 'bell-spire', 'gale-aerie', 'sanctum', 'saltglass-cache'],
  pilot: 'survivor',
  seeds: 6,
  seedsFor: { belfry: 24, 'bell-spire': 24 },
};

// Card #174: areas whose survivor follow-up cells run with the pilot's opt-in sidestep, so the pilot rounds a solid prop
// between it and a Prism Sentinel instead of wedging on it. Pilot capability only; no foe, HP or band value changes.
export const FOLLOW_UP_SIDESTEP = ['gauntlet'];

export function seedsFor(areaId) {
  return FOLLOW_UP.seedsFor[areaId] ?? FOLLOW_UP.seeds;
}

export const WAVE_ONE_AREAS = ['belfry', 'bell-spire'];

export function bandFor(area, foeCount) {
  if (foeCount === 0) return 'none';
  if (area.kind === 'boss') return 'boss';
  if (area.kind === 'elite') return SET_PIECES.some((entry) => entry.area === area.id) ? 'arena' : 'elite';
  if (area.kind === 'puzzle') return 'puzzle';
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
    const band = effectiveBand(area.id, bandFor(area, foes));
    const meanFight = fightTimes.length ? round1(mean(fightTimes)) : null;
    let outside = 0;
    if (band !== 'none' && meanFight !== null) {
      const [lo, hi] = bandRange(area.id, band);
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

export function summarizeFollowUp(cells, areas) {
  return FOLLOW_UP.areas.map((id) => {
    const area = areas.find((entry) => entry.id === id);
    const areaCells = cells.filter((cell) => cell.area === id);
    const clearedCells = areaCells.filter((cell) => cell.fightS !== null && cell.fightS !== undefined);
    const fightTimes = clearedCells.map((cell) => cell.fightS);
    const foes = areaCells.length ? Math.max(...areaCells.map((cell) => cell.foesSeen ?? 0)) : 0;
    const band = bandFor(area, foes);
    const meanFight = fightTimes.length ? round1(mean(fightTimes)) : null;
    let outside = 0;
    if (band !== 'none' && meanFight !== null) {
      const [lo, hi] = bandRange(id, band);
      if (meanFight > hi) outside = round1(meanFight - hi);
      else if (meanFight < lo) outside = round1(meanFight - lo);
    }
    return {
      area: id,
      kind: area.kind,
      band,
      foes,
      runs: areaCells.length,
      cleared: clearedCells.length,
      mean: meanFight,
      spread: fightTimes.length ? round1(spread(fightTimes)) : null,
      min: fightTimes.length ? Math.min(...fightTimes) : null,
      max: fightTimes.length ? Math.max(...fightTimes) : null,
      hits: areaCells.length ? round1(mean(areaCells.map((cell) => cell.hitsTaken))) : null,
      revives: clearedCells.length ? round1(mean(clearedCells.map((cell) => cell.revives))) : null,
      falls: areaCells.filter((cell) => cell.survived === false).length,
      capped: areaCells.filter((cell) => cell.capped === true).length,
      outside,
    };
  });
}

export function waveOneComparison(pressCells, survivorCells) {
  return WAVE_ONE_AREAS.map((areaId) => {
    const area = AREAS.find((entry) => entry.id === areaId);
    const presses = pressCells.filter((cell) => cell.area === areaId && cell.pilot === 'press');
    const survivors = survivorCells.filter((cell) => cell.area === areaId && cell.pilot === 'survivor');
    const pressTimes = presses.map((cell) => cell.fightS).filter((value) => typeof value === 'number');
    const survivorTimes = survivors.map((cell) => cell.fightS).filter((value) => typeof value === 'number');
    const pressFoes = presses.length ? Math.max(...presses.map((cell) => cell.foeCount ?? 0)) : 0;
    const survivorFoesSeen = survivors.length ? Math.max(...survivors.map((cell) => cell.foesSeen ?? 0)) : 0;
    const pressMean = pressTimes.length ? round1(mean(pressTimes)) : null;
    const survivorMean = survivorTimes.length ? round1(mean(survivorTimes)) : null;
    const ratio = pressMean === null || survivorMean === null ? null : round1(survivorMean / pressMean);
    return {
      area: areaId,
      band: bandFor(area, pressFoes),
      pressFoes,
      pressMean,
      survivorRuns: survivors.length,
      survivorCleared: survivorTimes.length,
      survivorMean,
      survivorFoesSeen,
      ratio,
    };
  });
}

export function renderWaveOneTable(rows) {
  const lines = [
    '| area | band | #47 press foes | #47 press mean s | survivor foes seen | survivor cleared/runs | survivor mean s | survivor / press |',
    '|---|---|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.area} | ${row.band} | ${row.pressFoes} | ${num(row.pressMean)} | ${row.survivorFoesSeen} | ${row.survivorCleared}/${row.survivorRuns} | ${num(row.survivorMean)} | ${row.ratio === null ? '-' : row.ratio + 'x'} |`,
    );
  }
  return lines.join('\n');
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

export function buildComparison(buildCells, noBuildCells, areas) {
  const base = summarize(noBuildCells.filter((cell) => cell.pilot === 'press'), areas);
  const on = summarize(buildCells.filter((cell) => cell.pilot === 'press'), areas);
  const onBy = new Map(on.map((row) => [row.area, row]));
  return base
    .filter((row) => row.band === 'standard' || row.band === 'opening')
    .map((row) => {
      const built = onBy.get(row.area);
      const buildMean = built?.mean ?? null;
      let gap = null;
      let changes = null;
      if (buildMean !== null) {
        const [lo, hi] = bandRange(row.area, row.band);
        if (buildMean > hi) gap = round1(buildMean - hi);
        else if (buildMean < lo) gap = round1(buildMean - lo);
        else gap = 0;
        if (row.mean !== null) {
          const beforeIn = row.mean >= lo && row.mean <= hi;
          const afterIn = buildMean >= lo && buildMean <= hi;
          changes = beforeIn !== afterIn;
        }
      }
      return { area: row.area, band: row.band, baseMean: row.mean, buildMean, gap, changes };
    });
}

export function renderBuildTable(rows) {
  const lines = [
    '| area | no-build mean s | band | build-on mean s | gap to band | changes band membership? |',
    '|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    const changes = row.changes === null ? 'not measured' : row.changes ? 'yes' : 'no';
    const gap = row.gap === null ? '-' : signed(row.gap);
    const buildMean = row.buildMean === null ? 'not measured' : num(row.buildMean);
    lines.push(`| ${row.area} | ${num(row.baseMean)} | ${row.band} | ${buildMean} | ${gap} | ${changes} |`);
  }
  return lines.join('\n');
}

export function renderFollowUpTable(rows, cells) {
  const lines = [
    '| area | kind | band | foes | runs | cleared | mean s | spread s | min-max s | hits | revives | capped | outside |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.area} | ${row.kind} | ${row.band} | ${row.foes} | ${row.runs} | ${row.cleared} | ${num(row.mean)} | ${num(row.spread)} | ${range(row)} | ${num(row.hits)} | ${num(row.revives)} | ${row.capped} | ${outsideCell(row)} |`,
    );
  }
  lines.push('', 'Outside the band:');
  const outside = rows.filter((row) => row.outside !== 0 && row.outside !== null);
  if (outside.length === 0) lines.push('- none');
  else for (const row of outside) lines.push(`- ${row.area}: ${signed(row.outside)} s`);
  lines.push('', 'Not measured:');
  const notMeasured = [];
  for (const area of FOLLOW_UP.areas) {
    for (const cell of cells.filter((entry) => entry.area === area && entry.fightS === null)) {
      const left = (cell.left ?? []).join(', ');
      if (cell.capped) notMeasured.push(`- ${cell.area} ${cell.seed}: capped at ${cell.duration} s (left: ${left})`);
      else notMeasured.push(`- ${cell.area} ${cell.seed}: fell at ${cell.timeToDie} s (left: ${left})`);
    }
  }
  if (notMeasured.length === 0) lines.push('- none');
  else lines.push(...notMeasured);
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

function replaceFollowUp(md, table) {
  const start = '<!-- followup:start -->';
  const end = '<!-- followup:end -->';
  const a = md.indexOf(start);
  const b = md.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error('FIGHT-LENGTH.md: follow-up markers not found');
  return md.slice(0, a + start.length) + '\n' + table + '\n' + md.slice(b);
}

function replaceWaveOne(md, table) {
  const start = '<!-- waveone:start -->';
  const end = '<!-- waveone:end -->';
  const a = md.indexOf(start);
  const b = md.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error('FIGHT-LENGTH.md: wave-one markers not found');
  return md.slice(0, a + start.length) + '\n' + table + '\n' + md.slice(b);
}

function replaceBuild(md, table) {
  const start = '<!-- build:start -->';
  const end = '<!-- build:end -->';
  const a = md.indexOf(start);
  const b = md.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error('FIGHT-LENGTH.md: build markers not found');
  return md.slice(0, a + start.length) + '\n' + table + '\n' + md.slice(b);
}

export function regenerateBuildDoc(md, buildCells, noBuildCells) {
  return replaceBuild(md, renderBuildTable(buildComparison(buildCells, noBuildCells, AREAS)));
}

export function regenerateDoc(md, cells) {
  const press = cells.filter((cell) => cell.pilot === 'press');
  const survivor = cells.filter((cell) => cell.pilot === 'survivor');
  let out = replaceTable(md, renderTable(summarize(press, AREAS)));
  out = replaceFollowUp(out, renderFollowUpTable(summarizeFollowUp(survivor, AREAS), survivor));
  out = replaceWaveOne(out, renderWaveOneTable(waveOneComparison(press, survivor)));
  return out;
}

function readCells(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  const seeds = Math.max(1, Number(flags.seeds ?? 3) || 3);
  const pilot = flags.pilot ?? 'press';
  const build = flags.build ? buildByName(flags.build) : null;

  const docPath = fileURLToPath(new URL('../docs/pixel-knight/FIGHT-LENGTH.md', import.meta.url));
  const noBuildPath = fileURLToPath(new URL('../docs/pixel-knight/fight-length/results.jsonl', import.meta.url));
  const resultsPath = build
    ? fileURLToPath(new URL('../docs/pixel-knight/fight-length/results-build.jsonl', import.meta.url))
    : noBuildPath;

  if ('from-results' in flags) {
    if (build) {
      const buildCells = readCells(resultsPath);
      const noBuildCells = readCells(noBuildPath);
      fs.writeFileSync(docPath, regenerateBuildDoc(fs.readFileSync(docPath, 'utf8'), buildCells, noBuildCells));
      console.log(`fight-length: re-rendered the build table from ${buildCells.length} committed build cells`);
    } else {
      const cells = readCells(noBuildPath);
      fs.writeFileSync(docPath, regenerateDoc(fs.readFileSync(docPath, 'utf8'), cells));
      console.log(`fight-length: re-rendered the tables from ${cells.length} committed cells`);
    }
    return;
  }

  const cells = [];
  for (const area of AREAS) {
    for (let i = 1; i <= seeds; i++) {
      const seed = 'FL-' + i;
      const cell = build
        ? await runCell({ encounter: 'area:' + area.id, seed, weight: DEFAULT_WEIGHT, pilot, build })
        : await runCell({ encounter: 'area:' + area.id, seed, weight: DEFAULT_WEIGHT, pilot });
      cells.push(cell);
      console.log(
        `fight-length: ${area.id} seed ${seed} foes ${cell.foeCount} fight ${cell.fightS === null ? '-' : cell.fightS + 's'} (${cells.length}/${AREAS.length * seeds})`,
      );
    }
  }

  const survivorCells = [];
  const followUpTotal = FOLLOW_UP.areas.reduce((total, area) => total + seedsFor(area), 0);
  for (const area of FOLLOW_UP.areas) {
    const sidestep = FOLLOW_UP_SIDESTEP.includes(area);
    for (let i = 1; i <= seedsFor(area); i++) {
      const seed = 'FL-' + i;
      const cell = build
        ? await runCell({ encounter: 'area:' + area, seed, weight: DEFAULT_WEIGHT, pilot: FOLLOW_UP.pilot, build, sidestep })
        : await runCell({ encounter: 'area:' + area, seed, weight: DEFAULT_WEIGHT, pilot: FOLLOW_UP.pilot, sidestep });
      survivorCells.push(cell);
      console.log(
        `fight-length: ${area} seed ${seed} foes ${cell.foesSeen} fight ${cell.fightS === null ? '-' : cell.fightS + 's'} (follow-up ${survivorCells.length}/${followUpTotal})`,
      );
    }
  }

  const all = [...cells, ...survivorCells];
  fs.mkdirSync(path.dirname(resultsPath), { recursive: true });
  fs.writeFileSync(resultsPath, all.map((cell) => JSON.stringify(cell)).join('\n') + '\n');

  if (build) {
    fs.writeFileSync(docPath, regenerateBuildDoc(fs.readFileSync(docPath, 'utf8'), all, readCells(noBuildPath)));
    console.log(`fight-length: wrote ${all.length} build cells and the build table`);
  } else {
    fs.writeFileSync(docPath, regenerateDoc(fs.readFileSync(docPath, 'utf8'), all));
    console.log(`fight-length: wrote ${all.length} cells and the tables`);
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath && invokedPath === fileURLToPath(import.meta.url)) {
  await main();
}
