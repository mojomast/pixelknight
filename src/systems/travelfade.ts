/** Map-travel fade timer. Pure: the caller passes the time and performs the actions. */

export const TRAVEL_ENTER_MS = 240;
export const TRAVEL_HIDE_MS = 260;

export type TravelFade = { until: number; hiding: boolean };
export type TravelFadeAction = 'enter-area' | 'hide-fade';

/** Start a fade at `now`; `delayMs` is the wait before the area change (0 with reduced motion). */
export function startTravelFade(now: number, delayMs: number): TravelFade {
  return { until: now + delayMs, hiding: false };
}

/**
 * Advance the fade. Returns the next state (null once finished) and the actions due now.
 * `enter-area` fires once at `until`; `hide-fade` fires TRAVEL_HIDE_MS after that.
 */
export function stepTravelFade(
  state: TravelFade,
  now: number,
): { state: TravelFade | null; actions: TravelFadeAction[] } {
  if (now < state.until) return { state, actions: [] };
  if (!state.hiding) {
    return { state: { until: now + TRAVEL_HIDE_MS, hiding: true }, actions: ['enter-area'] };
  }
  return { state: null, actions: ['hide-fade'] };
}
