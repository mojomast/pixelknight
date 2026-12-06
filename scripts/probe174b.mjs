// scratch probe, not for PR
import { runCell } from '../tests/harness/sweep-encounter.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';
const area = process.argv[2] ?? 'gauntlet';
const n = Number(process.argv[3] ?? 6);
const side = process.argv[4] !== 'off';
let clears = 0;
for (let i = 1; i <= n; i++) {
  const c = await runCell({ encounter: 'area:' + area, seed: 'FL-' + i, weight: DEFAULT_WEIGHT, pilot: 'survivor', sidestep: side });
  if (c.arenaCleared) clears++;
  console.log(`P ${area} FL-${i} cleared=${c.arenaCleared} fightS=${c.fightS} dur=${c.duration} seen=${c.foesSeen} rev=${c.revives} left=${JSON.stringify(c.left)}`);
}
console.log(`CLEARS ${clears}/${n} sidestep=${side}`);
