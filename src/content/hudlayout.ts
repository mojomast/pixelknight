export const TIER_PHONE_MAX_W = 599;
export const TIER_TABLET_MAX_W = 1023;
export const TEXT_PANEL_MAX_VH = 35;
export const SHOP_MAX_VH_PHONE = 80;
export const MIN_TOUCH_PX = 44;
/** Card #135 round 2: phone-tier coach cap, keeps the hint off the middle of the room. */
export const COACH_MAX_VH_PHONE = 20;

/** Card #160: breathing room between a clamped label and the touch zone it clears. */
export const LABEL_ZONE_GAP_PX = 6;
/** Card #160: touch controls a world-projected label must never sit under. */
export const TOUCH_ZONE_IDS = ['stick', 'touch-pad'] as const;

export type ZoneRect = { x: number; y: number; w: number; h: number };

/**
 * Card #160: keep a centred label box (w x h at cx, cy) out of the touch zones.
 * Only moves up; zero-size zones (hidden touch controls) are ignored.
 */
export function clampCentreOutOfZones(
  cx: number,
  cy: number,
  w: number,
  h: number,
  zones: readonly ZoneRect[],
  gap = LABEL_ZONE_GAP_PX,
): { x: number; y: number } {
  let y = cy;
  const passes = zones.length + 1;
  for (let pass = 0; pass < passes; pass++) {
    const ax = cx - w / 2;
    const ay = y - h / 2;
    const hit = zones.find((z) => z.w > 0 && z.h > 0
      && ax < z.x + z.w && z.x < ax + w && ay < z.y + z.h && z.y < ay + h);
    if (!hit) break;
    y = hit.y - gap - h / 2;
  }
  return { x: cx, y };
}

/**
 * The axis-aligned box a w x h element covers once rotated by `angle` radians about its centre.
 * Exit markers are rotated arrows, so their clamp has to use this box, not the unrotated one
 * (card #162 rework: a 360x640 fight run reported "stick overlaps exit-marker by 44 px²").
 */
export function rotatedBox(w: number, h: number, angle: number): { w: number; h: number } {
  const c = Math.abs(Math.cos(angle));
  const s = Math.abs(Math.sin(angle));
  return { w: w * c + h * s, h: w * s + h * c };
}

/**
 * Transient world-projected damage numbers (src/qolui.ts DamageLayer spans). They float over the
 * fight for a moment, so the live check treats them like the room markers (Kyle 2026-12-06: the
 * check flaked on "objective overlaps pk-qol-dmg").
 */
export const DAMAGE_POPUP_IDS = ['pk-qol-dmg'] as const;

/**
 * Card #160: which HUD overlaps the live check should count. World-projected markers (and the
 * damage popups) skip the HUD and each other, except a clamped label (door-tag / exit-marker)
 * over the touch stick or pad.
 */
export function hudOverlapCounts(a: string, b: string): boolean {
  const isMarker = (id: string) => /marker|door-tag/.test(id) || (DAMAGE_POPUP_IDS as readonly string[]).includes(id);
  const am = isMarker(a);
  const bm = isMarker(b);
  if (!am && !bm) return true;
  if (am && bm) return false;
  // Only the labels src/hud.ts clamps (door-tag, exit-marker); quest and threat markers stay skipped.
  const label = am ? a : b;
  const other = am ? b : a;
  return (label === 'door-tag' || label === 'exit-marker') && (TOUCH_ZONE_IDS as readonly string[]).includes(other);
}
