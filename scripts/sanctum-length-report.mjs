#!/usr/bin/env node
// Card #131 slice 1: measure the sanctum boss room, no tuning.
// Runs the M5 survivor cell for seeds FL-1..FL-6 on the shipped DEFAULT_WEIGHT and reports,
// per seed, the outcome, duration, the first boss hit, hits taken, damage frames, boss HP at
// the end, foes seen, and whether the boss was engaged at all.
//
// Usage:
//   node --experimental-strip-types scripts/sanctum-length-report.mjs
//
// The harness records one first-exchange timestamp (first foe HP drop or knight HP drop). The
// sanctum boss is the only live foe before its half-health add wave, so that timestamp is the
// first boss hit in either direction. Hits taken and damage frames are reported alongside it
// because runCell does not timestamp the two directions separately.
import { fileURLToPath } from 'node:url';
import { runCell } from '../tests/harness/sweep-encounter.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';

export const ENCOUNTER = 'area:sanctum';
export const PILOT = 'survivor';
export const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];

const round1 = (value) => Math.round(value * 10) / 10;

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function spread(values) {
  if (values.length === 0) return null;
  const m = mean(values);
  const variance = values.reduce((sum, value) => sum + (value - m) * (value - m), 0) / values.length;
  return Math.sqrt(variance);
}

/** Read the boss out of a cell's `left` list; a boss that is absent from `left` is dead (0 HP). */
function bossStatus(cell) {
  const present = Array.isArray(cell.foes) && cell.foes.includes('boss');
  if (!present) return { present: false, hp: null, max: null };
  const entry = (cell.left ?? []).find((text) => text.startsWith('boss:'));
  if (!entry) return { present: true, hp: 0, max: null };
  const match = entry.match(/^boss:[^:]+:(\d+)\/(\d+)@/);
  if (!match) return { present: true, hp: null, max: null };
  return { present: true, hp: Number(match[1]), max: Number(match[2]) };
}

function outcomeOf(cell) {
  if (cell.survived === false) return 'died';
  if (cell.ttk !== null && cell.ttk !== undefined) return 'cleared';
  return 'capped';
}

/**
 * Turn raw cells into one row per seed. `bossMax` is the largest boss max HP seen across the
 * cells (the dead runs have no boss in `left`), so a dead boss can still be printed as 0/max.
 */
export function buildRows(cells) {
  const maxes = cells.map(bossStatus).map((status) => status.max).filter((value) => value !== null);
  const bossMax = maxes.length ? Math.max(...maxes) : null;
  return cells.map((cell) => {
    const boss = bossStatus(cell);
    const bossHp = boss.present ? (boss.hp ?? 0) : null;
    const engaged = boss.present && bossHp !== null && (bossHp === 0 || (bossMax !== null && bossHp < bossMax));
    return {
      seed: cell.seed,
      outcome: outcomeOf(cell),
      duration: cell.duration,
      firstHit: cell.engageS === undefined ? null : cell.engageS,
      fightS: cell.fightS === undefined ? null : cell.fightS,
      hitsTaken: cell.hitsTaken,
      damageFrames: cell.damageFrames,
      bossHp,
      bossMax,
      foesSeen: cell.foesSeen,
      classification: engaged ? 'engaged' : 'not engaged',
    };
  });
}

/** The card's summary: how many seeds clear and the mean/spread of the cleared fight times. */
export function summarizeRows(rows) {
  const cleared = rows.filter((row) => row.outcome === 'cleared');
  const fights = cleared.map((row) => row.fightS).filter((value) => typeof value === 'number');
  const engaged = rows.filter((row) => row.classification === 'engaged').length;
  return {
    runs: rows.length,
    cleared: cleared.length,
    engaged,
    notEngaged: rows.length - engaged,
    meanFight: fights.length ? round1(mean(fights)) : null,
    spreadFight: fights.length ? round1(spread(fights)) : null,
  };
}

export function renderReport(rows, summary) {
  const lines = [
    '<!-- sanctum-len:start -->',
    '| seed | outcome | duration s | first boss hit s | hits taken | damage frames | boss HP at end | foes seen | classification |',
    '|---|---|---|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    const firstHit = row.firstHit === null ? '-' : String(row.firstHit);
    const bossHp = row.bossHp === null ? '-' : String(row.bossHp);
    const bossMax = row.bossMax === null ? '-' : String(row.bossMax);
    lines.push(
      `| ${row.seed} | ${row.outcome} | ${row.duration} | ${firstHit} | ${row.hitsTaken} | ${row.damageFrames} | ${bossHp}/${bossMax} | ${row.foesSeen} | ${row.classification} |`,
    );
  }
  const meanText = summary.meanFight === null ? '-' : `${summary.meanFight} s`;
  const spreadText = summary.spreadFight === null ? '-' : `${summary.spreadFight} s`;
  lines.push('');
  lines.push(
    `Cleared: ${summary.cleared}/${summary.runs}. Mean fight time (first boss hit to clear): ${meanText}, spread ${spreadText}. Engaged: ${summary.engaged}/${summary.runs}; not engaged: ${summary.notEngaged}/${summary.runs}.`,
  );
  lines.push('<!-- sanctum-len:end -->');
  return lines.join('\n');
}

/** Run the six cells in fresh processes (runCell spawns one process per cell). */
export async function collectCells() {
  const cells = [];
  for (const seed of SEEDS) {
    cells.push(await runCell({ encounter: ENCOUNTER, seed, weight: DEFAULT_WEIGHT, pilot: PILOT }));
  }
  return cells;
}

export async function collectReport() {
  const cells = await collectCells();
  const rows = buildRows(cells);
  return { cells, rows, summary: summarizeRows(rows) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const report = await collectReport();
  process.stdout.write(renderReport(report.rows, report.summary) + '\n');
}
