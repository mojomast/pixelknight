#!/usr/bin/env node
// Ask a packet yes/no against the M2 acceptance bar and name the field behind
// every failure. Usage:
//   node scripts/check-packet.mjs <packet.json | packetDir> [--against <dir>]
// --against defaults to public/px under the repo root. Exit codes: 0 the packet
// passes, 1 it fails the bar, 2 bad usage.
import { existsSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkPacket, REVIEWER_QUESTIONS } from './packet/check.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function flag(args, name, dflt) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
}

async function foeKinds() {
  try {
    const { BESTIARY } = await import(pathToFileURL(join(REPO, 'src/content/foes.ts')).href);
    return BESTIARY.map((b) => b.kind);
  } catch {
    // Plain `node` cannot import the .ts BESTIARY (no type stripper); fall back
    // to undefined foe kinds. The tests run with --experimental-strip-types.
    return undefined;
  }
}

function printChecks(res) {
  for (const c of res.checks) {
    const line = `${c.pass ? 'PASS' : 'FAIL'} ${c.id} field=${c.field}${c.slot ? ` [${c.slot}]` : ''} ${c.question}${!c.pass && c.detail ? ` -> ${c.detail}` : ''}`;
    console.log(line);
  }
  console.log(`\n${res.checks.filter((c) => c.pass).length}/${res.checks.length} automatic checks pass`);
  console.log('\nReviewer questions (answer by looking; none needs taste):');
  for (const [id, q] of REVIEWER_QUESTIONS) console.log(`  ${id} ${q}`);
}

async function main() {
  const args = process.argv.slice(2);
  const target = args[0];
  if (!target || target.startsWith('--')) {
    console.error('usage: node scripts/check-packet.mjs <packet.json | packetDir> [--against <dir>]');
    process.exit(2);
  }
  const path = resolve(target);
  if (!existsSync(path)) {
    console.error(`usage: no such packet: ${target}`);
    process.exit(2);
  }
  const dir = statSync(path).isDirectory() || basename(path) !== 'packet.json' ? path : dirname(path);
  const against = resolve(flag(args, '--against', join(REPO, 'public/px')));
  const res = checkPacket({ dir, against, foeKinds: await foeKinds() });
  printChecks(res);
  process.exit(res.ok ? 0 : 1);
}

await main();
