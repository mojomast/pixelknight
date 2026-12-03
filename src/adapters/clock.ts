import type { Clock } from '../ports/clock';

/** Browser clock. The only `performance.now` read in src/. */
export const performanceClock: Clock = { now: () => performance.now() };
