// M5 (#35): pure markdown report for the combat lever sweep. Uses the statistics helpers in
// ./stats.mjs and the lever definitions in ./design.mjs. No I/O happens in the exported functions;
// the small CLI at the bottom reads a JSONL result file when this module is run directly.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { summarize, effectCI, rankEffects } from './stats.mjs';
import { LEVERS } from './design.mjs';

const DEFAULT_METRICS = [
  'ttk',
  'duration',
  'hitsTaken',
  'damageTaken',
  'survived',
  'hpLeft',
  'latencyMs',
  'maxHurtChainS',
];

const isNumber = (x) => typeof x === 'number' && Number.isFinite(x);

const absEffect = (x) => (isNumber(x) ? Math.abs(x) : 0);

function metricValue(record, metric) {
  if (!record || !record.result) return null;
  const value = record.result[metric];
  if (value === true) return 1;
  if (value === false) return 0;
  return value ?? null;
}

function firstSeen(values) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    if (seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

function num(value, digits = 2) {
  return isNumber(value) ? value.toFixed(digits) : '—';
}

function ciText(lo, hi, digits = 2) {
  return `[${num(lo, digits)}, ${num(hi, digits)}]`;
}

export function formatSummary(summary, digits = 2) {
  if (summary.n === 0) {
    return summary.nMissing > 0 ? `— (${summary.nMissing} missing)` : '—';
  }
  let text = `${summary.mean.toFixed(digits)} ± ${summary.sd.toFixed(digits)}`;
  if (summary.ci !== null) {
    text += ` [${summary.ci[0].toFixed(digits)}, ${summary.ci[1].toFixed(digits)}]`;
  }
  if (summary.nMissing > 0) text += ` (${summary.nMissing} missing)`;
  return text;
}

export function leverTable(records, lever, { metrics, encounter, pilot } = {}) {
  const metricNames = metrics ?? [];
  const values = LEVERS[lever] ?? [];
  const width = 2 + metricNames.length;
  const lines = [];

  lines.push(`| ${lever} | n | ${metricNames.join(' | ')} |`);
  lines.push(`|${'---|'.repeat(width)}`);

  for (const value of values) {
    const matching = records.filter((record) => {
      if (!record) return false;
      if (encounter !== undefined && record.encounter !== encounter) return false;
      if (pilot !== undefined && record.pilot !== pilot) return false;
      if (value === 1) return record.arm === 'baseline';
      return record.arm === 'oat' && record.lever === lever && record.value === value;
    });
    const n = matching.filter((record) => Boolean(record.result)).length;
    const cells = [String(value), String(n)];
    for (const metric of metricNames) {
      cells.push(
        formatSummary(
          summarize(
            matching.map((record) => {
              const sample = metricValue(record, metric);
              return isNumber(sample) ? Math.round(sample) : sample;
            }),
          ),
        ),
      );
    }
    lines.push(`| ${cells.join(' | ')} |`);
  }

  return lines.join('\n');
}

export function rankLevers(records, metric, { encounter, pilot, iters = 1000, seed = 1 } = {}) {
  const factors = Object.keys(LEVERS);
  const groups = {};

  for (const record of records) {
    if (!record || record.arm !== 'factorial') continue;
    if (encounter !== undefined && record.encounter !== encounter) continue;
    if (pilot !== undefined && record.pilot !== pilot) continue;
    const key = record.seed;
    if (!(key in groups)) groups[key] = [];
    groups[key].push({ levels: record.levels, y: metricValue(record, metric) });
  }

  const ci = effectCI(groups, factors, { iters, seed });
  const ranking = rankEffects(ci.main);
  const interactions = Object.entries(ci.interaction)
    .map(([pair, value]) => ({ pair, ...value }))
    .sort((a, b) => absEffect(b.effect) - absEffect(a.effect));

  return { ranking, interactions };
}

function rankingLines(ranking) {
  const lines = [
    '| rank | lever | effect (B→A) | 95% CI | significant |',
    '|---|---|---|---|---|',
  ];
  ranking.forEach((entry, index) => {
    lines.push(
      `| ${index + 1} | ${entry.factor} | ${num(entry.effect)} | ${ciText(entry.lo, entry.hi)} | ${entry.significant ? 'yes' : 'no'} |`,
    );
  });
  return lines;
}

function interactionLines(interactions) {
  const significant = interactions.filter((entry) => entry.significant);
  if (significant.length === 0) return ['None significant.'];
  const lines = ['| pair | effect | 95% CI |', '|---|---|---|'];
  for (const entry of significant) {
    lines.push(`| ${entry.pair} | ${num(entry.effect)} | ${ciText(entry.lo, entry.hi)} |`);
  }
  return lines;
}

export function renderReport(
  records,
  { metrics = DEFAULT_METRICS, iters = 1000, seed = 1 } = {},
) {
  const encounters = firstSeen(records.map((record) => record.encounter));
  const pilots = firstSeen(records.map((record) => record.pilot));
  const levers = Object.keys(LEVERS);
  const lines = [];
  const push = (...items) => lines.push(...items);

  const cache = new Map();
  const rank = (metric, encounter, pilot) => {
    const key = `${metric}\u0000${encounter}\u0000${pilot}`;
    if (!cache.has(key)) {
      cache.set(key, rankLevers(records, metric, { encounter, pilot, iters, seed }));
    }
    return cache.get(key);
  };

  push('## Lever tables', '');
  for (const lever of levers) {
    push(`### ${lever}`, '');
    for (const encounter of encounters) {
      for (const pilot of pilots) {
        push(`#### ${encounter} · ${pilot}`, '');
        push(leverTable(records, lever, { metrics, encounter, pilot }).trim(), '');
      }
    }
  }

  push('## Lever ranking', '');
  for (const metric of metrics) {
    for (const encounter of encounters) {
      for (const pilot of pilots) {
        push(`#### ${metric} · ${encounter} · ${pilot}`, '');
        push(...rankingLines(rank(metric, encounter, pilot).ranking), '');
      }
    }
  }

  push('## Interactions', '');
  for (const metric of metrics) {
    for (const encounter of encounters) {
      for (const pilot of pilots) {
        push(`#### ${metric} · ${encounter} · ${pilot}`, '');
        push(...interactionLines(rank(metric, encounter, pilot).interactions), '');
      }
    }
  }

  push('## Boss', '');
  const bossEncounters = encounters.filter((encounter) => String(encounter).startsWith('boss-'));
  if (bossEncounters.length === 0) push('None.', '');
  for (const encounter of bossEncounters) {
    push(`### ${encounter}`, '');
    for (const lever of levers) {
      push(`#### ${lever}`, '');
      for (const pilot of pilots) {
        push(`##### ${encounter} · ${pilot}`, '');
        push(leverTable(records, lever, { metrics, encounter, pilot }).trim(), '');
      }
    }
    for (const metric of metrics) {
      for (const pilot of pilots) {
        push(`#### ${metric} · ${encounter} · ${pilot}`, '');
        push(...rankingLines(rank(metric, encounter, pilot).ranking), '');
      }
    }
  }

  push('## No significant effect', '');
  const noEffect = [];
  for (const metric of metrics) {
    for (const encounter of encounters) {
      for (const pilot of pilots) {
        for (const entry of rank(metric, encounter, pilot).ranking) {
          if (entry.significant) continue;
          noEffect.push(
            `- ${entry.factor} · ${metric} · ${encounter} · ${pilot} (effect ${num(entry.effect)}, CI ${ciText(entry.lo, entry.hi)})`,
          );
        }
      }
    }
  }
  if (noEffect.length === 0) noEffect.push('None.');
  push(...noEffect, '');

  push('## Errors', '');
  const errored = records.filter((record) => record && record.result == null);
  if (errored.length === 0) {
    push('None.', '');
  } else {
    for (const record of errored) {
      push(`- ${record.id}: ${record.error ?? 'unknown error'}`);
    }
    push('');
  }

  return lines.join('\n');
}

async function main() {
  const [inFile, outFile] = process.argv.slice(2);
  if (!inFile) {
    console.error('usage: node --experimental-strip-types scripts/sweep/report.mjs <records.jsonl> [out.md]');
    process.exitCode = 1;
    return;
  }
  const byId = new Map();
  for (const line of fs.readFileSync(inFile, 'utf8').split('\n')) {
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
  const markdown = renderReport([...byId.values()]);
  if (outFile) {
    fs.writeFileSync(outFile, markdown);
  } else {
    process.stdout.write(markdown);
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath && invokedPath === fileURLToPath(import.meta.url)) {
  await main();
}
