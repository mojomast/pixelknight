// Reproducible spawn-count table per area, from the pure room plan (no three.js).
// Run: node --experimental-strip-types scripts/room-spawn-report.mjs
import { AREAS } from '../src/content/areas.ts';
import { spawnPlan, miteCount, ROOM_SPAWNS } from '../src/roomplan.ts';
import { SeededRng } from '../src/rng.ts';

const foes = (area, index) => {
  const rng = new SeededRng('room-spawn-report:' + area.id);
  let n = 0;
  for (const e of spawnPlan(area.kind, index)) n += 'pack' in e ? miteCount(rng) : 1;
  return n;
};
const gated = (kind) => (ROOM_SPAWNS[kind] ?? []).filter((e) => e.whenIndex !== undefined)
  .map((e) => `${e.kind}@${e.whenIndex}`).join(', ') || '-';

console.log('| area id | kind | foes at index 0 | foes at index 2 | gated extra |');
console.log('|---|---|---|---|---|');
let t0 = 0, t2 = 0;
for (const area of AREAS) {
  const a = foes(area, 0), b = foes(area, 2);
  t0 += a; t2 += b;
  console.log(`| ${area.id} | ${area.kind} | ${a} | ${b} | ${gated(area.kind)} |`);
}
console.log(`\nTotal over ${AREAS.length} areas: index 0 = ${t0}, index 2 = ${t2}`);
