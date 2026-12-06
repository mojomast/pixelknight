// Card #155 LETTERBOX (cinema mode), slice 1: the geometry only. Pure, no DOM, no game state.
// Maps a viewport and an aspect to the gameplay rect and the HUD bands around it.
// Kyle (2026-12-06): cinema mode is a true letterbox, black bars on the TOP and BOTTOM with the picture using the
// full screen width at a wide film aspect. Only a viewport wider than the film aspect gets side bars (pillars).

/** The fixed gameplay aspect in cinema mode: 2.39:1 anamorphic widescreen. One constant for every room. */
export const CINEMA_ASPECT = 2.39;
/**
 * The thinnest band that holds the band HUD, measured in headless Chrome (card #158: 25 px bands at 740x360 clip
 * every band element; 92 px at 1280x720 fit).
 * A band thinner than this cannot hold the HUD: the layout degrades to today's overlay on top of the gameplay rect.
 */
export const CINEMA_MIN_BAND_PX = 92;

/** Same shape as ports/viewport Viewport (content may not import ports). */
export type Viewport = { w: number; h: number };

export type Rect = { x: number; y: number; w: number; h: number };

export type CinemaLayout = {
  /** 'bands': HUD draws in the bands. 'overlay': bands too thin, HUD overlays the rect as today. 'portrait': cinema mode does not apply. */
  mode: 'bands' | 'overlay' | 'portrait';
  rect: Rect;
  topBand: number;
  bottomBand: number;
  /** Width of each empty pillar left and right of the rect (0 unless the viewport is wider than the film aspect). */
  sideBar: number;
};

/**
 * Letterbox rule: the gameplay rect is CINEMA_ASPECT wide, as wide as the viewport allows, centred. A viewport
 * narrower than the film aspect (16:9, 16:10, 4:3, a phone held sideways) gets the full width and black bars top and
 * bottom. A viewport wider than the film aspect keeps the same framing (full height) and gets side pillars.
 * Portrait rule: when the viewport is taller than it is wide (a phone held upright), cinema mode does not apply.
 * The gameplay rect is the whole viewport and the HUD is the normal overlay, so a phone never gets a postage-stamp game.
 */
export function cinemaLayout(v: Viewport, aspect: number = CINEMA_ASPECT): CinemaLayout {
  const w = Math.max(0, Math.floor(v.w));
  const h = Math.max(0, Math.floor(v.h));
  if (w === 0 || h === 0 || h > w) {
    return { mode: 'portrait', rect: { x: 0, y: 0, w, h }, topBand: 0, bottomBand: 0, sideBar: 0 };
  }
  const rw = Math.min(w, Math.floor(h * aspect));
  const rh = Math.min(h, Math.round(rw / aspect));
  const x = Math.floor((w - rw) / 2);
  const y = Math.floor((h - rh) / 2);
  const topBand = y;
  const bottomBand = h - y - rh;
  const mode = Math.min(topBand, bottomBand) >= CINEMA_MIN_BAND_PX ? 'bands' : 'overlay';
  return { mode, rect: { x, y, w: rw, h: rh }, topBand, bottomBand, sideBar: x };
}

/** Maps a pointer position in viewport CSS px into the gameplay rect, or null when it lands in a band or pillar. */
export function pointerToGameplay(px: number, py: number, layout: CinemaLayout): { x: number; y: number } | null {
  const r = layout.rect;
  if (px < r.x || py < r.y || px >= r.x + r.w || py >= r.y + r.h) return null;
  return { x: px - r.x, y: py - r.y };
}

/** Body class for the DOM layer: null when cinema mode is off or does not apply (portrait), else the layout mode. */
export function cinemaBodyClass(enabled: boolean, layout: CinemaLayout): 'cinema-bands' | 'cinema-overlay' | null {
  if (!enabled || layout.mode === 'portrait') return null;
  return layout.mode === 'bands' ? 'cinema-bands' : 'cinema-overlay';
}

/** CSS custom properties the DOM layer sets on <body> so index.html can place the canvas and the bands. */
export function cinemaVars(layout: CinemaLayout): Record<string, string> {
  const r = layout.rect;
  return {
    '--cine-x': `${r.x}px`,
    '--cine-y': `${r.y}px`,
    '--cine-w': `${r.w}px`,
    '--cine-h': `${r.h}px`,
    '--cine-top': `${layout.topBand}px`,
    '--cine-bottom': `${layout.bottomBand}px`,
  };
}
