/** A monotonic millisecond clock. Rules read time through this, never from the host. */
export type Clock = { now(): number };

/** Deterministic clock for tests and replay: time moves only when told to. */
export function fixedClock(start = 0): Clock & { advance(ms: number): void } {
  let t = start;
  return {
    now: () => t,
    advance(ms: number) {
      t += ms;
    },
  };
}
