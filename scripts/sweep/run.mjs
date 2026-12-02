#!/usr/bin/env node
// M5 (card #35): the resumable, parallel battery runner. Every finished cell is appended to a
// JSONL file the moment it lands, so a crash loses at most the cells that were in flight.
// Resuming re-reads that file and only runs cells still missing a non-null result.
//
// Usage:
//   node --experimental-strip-types scripts/sweep/run.mjs --out sweep-results/m5.jsonl --seeds 5
//
// Flags:
//   --out <file>            output JSONL (required)
//   --seeds <n>             number of seeds (default 5)
//   --concurrency <n>       cells in flight (default os.availableParallelism() - 1, at least 1)
//   --encounters <a,b,...>  encounter ids (default: all keys of ENCOUNTERS)
//   --pilots <a,b>          pilots (default press,dodger)
//   --limit <n>             only the first n cells (smoke run)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

/**
 * Read a JSONL result file. Missing file -> []. Unparseable lines are skipped. The last record
 * for an id wins, and records are returned in first-seen id order.
 */
export function readRecords(outFile) {
  if (!fs.existsSync(outFile)) return [];
  const text = fs.readFileSync(outFile, 'utf8');
  const byId = new Map();
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue;
    }
    if (!record || typeof record !== 'object' || Array.isArray(record) || record.id === undefined) continue;
    byId.set(record.id, record);
  }
  return [...byId.values()];
}

const isDone = (record) =>
  Boolean(record) && record.result !== null && record.result !== undefined && record.error == null;

/**
 * Run the cells that are not done yet, at most `concurrency` at a time, appending each finished
 * record to `outFile`. Resolves to one record per input cell, in `cells` order.
 */
export async function runSweep({ cells, runner, concurrency = 4, outFile, onProgress }) {
  const latest = new Map(readRecords(outFile).map((record) => [record.id, record]));
  const pending = cells.filter((cell) => !isDone(latest.get(cell.id)));
  const totalNew = pending.length;
  let doneNew = 0;

  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  let next = 0;
  const worker = async () => {
    while (true) {
      const index = next++;
      if (index >= pending.length) return;
      const cell = pending[index];
      let record;
      try {
        const result = await runner(cell);
        record = { ...cell, result };
      } catch (err) {
        record = { ...cell, result: null, error: String(err?.message ?? err) };
      }
      fs.appendFileSync(outFile, JSON.stringify(record) + '\n');
      latest.set(cell.id, record);
      doneNew += 1;
      onProgress?.(doneNew, totalNew);
    }
  };

  const workers = Math.max(1, Math.min(Number(concurrency) || 1, pending.length));
  await Promise.all(Array.from({ length: workers }, () => worker()));

  return cells.map((cell) => latest.get(cell.id));
}

function parseFlags(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) continue;
    const eq = arg.indexOf('=');
    if (eq !== -1) {
      flags[arg.slice(2, eq)] = arg.slice(eq + 1);
    } else {
      flags[arg.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return flags;
}

const list = (value) =>
  String(value)
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

function makeRunner(harnessPath) {
  const execFileAsync = promisify(execFile);
  return async (cell) => {
    const arg = JSON.stringify({
      weight: cell.weight,
      encounter: cell.encounter,
      seed: String(cell.seed),
      pilot: cell.pilot,
    });
    const { stdout } = await execFileAsync(
      process.execPath,
      ['--experimental-strip-types', '--no-warnings', harnessPath, arg],
      { encoding: 'utf8', maxBuffer: 1 << 24 },
    );
    const line = stdout
      .trim()
      .split('\n')
      .filter((l) => l.startsWith('{"cell":'))
      .at(-1);
    if (!line) throw new Error('sweep cell: no result\n' + stdout.slice(-2000));
    return JSON.parse(line).cell;
  };
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (!flags.out) {
    console.error('sweep: --out <file> is required');
    console.error('usage: node --experimental-strip-types scripts/sweep/run.mjs --out sweep-results/m5.jsonl --seeds 5');
    process.exitCode = 1;
    return;
  }

  const seeds = Number(flags.seeds ?? 5);
  const concurrency = Number(flags.concurrency ?? Math.max(1, os.availableParallelism() - 1));
  const pilots = flags.pilots ? list(flags.pilots) : ['press', 'dodger'];

  const { battery, seedList } = await import('./design.mjs');
  const { ENCOUNTERS } = await import('../../tests/harness/sweep-encounter.mjs');
  const encounters = flags.encounters ? list(flags.encounters) : Object.keys(ENCOUNTERS);

  let cells = battery({ seeds: seedList(seeds), encounters, pilots });
  if (flags.limit !== undefined) cells = cells.slice(0, Math.max(0, Number(flags.limit) || 0));

  const harnessPath = fileURLToPath(new URL('../../tests/harness/sweep-encounter.mjs', import.meta.url));
  const started = Date.now();
  let finished = 0;
  const records = await runSweep({
    cells,
    runner: makeRunner(harnessPath),
    concurrency: Math.max(1, concurrency || 1),
    outFile: flags.out,
    onProgress: (done, total) => {
      finished = done;
      if (done % 50 === 0) console.log(`sweep: ${done}/${total} cells`);
    },
  });

  const errors = records.filter((record) => record?.error != null).length;
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`sweep: done ${finished}/${cells.length} cells this pass, ${errors} errors, ${seconds}s`);
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath && invokedPath === fileURLToPath(import.meta.url)) {
  await main();
}
