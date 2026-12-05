// Card #155 LETTERBOX (cinema mode), slice 1: the geometry only. Pure, no DOM, no game state.
// Maps a viewport and an aspect to the gameplay rect and the HUD bands around it.

/** The fixed gameplay aspect in cinema mode. One constant for every room. */
export const CINEMA_ASPECT = 16 / 9;
/** On a viewport wider than CINEMA_ASPECT, each of the top and bottom HUD bands is reserved up to this fraction of the viewport height. */
export const CINEMA_BAND_FRAC = 0.1;
/** The reserved bands ramp linearly from zero at CINEMA_ASPECT to full size at this aspect (21:9) and stay full beyond it. */
export const CINEMA_BAND_FULL_ASPECT = 21 / 9;
/** A band thinner than this cannot hold the HUD: the layout degrades to today's overlay on top of the gameplay rect. */
export const CINEMA_MIN_BAND_PX = 24;

/** Same shape as ports/viewport Viewport (content may not import ports). */
export type Viewport = { w: number; h: number };

export type Rect = { x: number; y: number; w: number; h: number };

export type CinemaLayout = {
  /** 'bands': HUD draws in the bands. 'overlay': bands too thin, HUD overlays the rect as today. 'portrait': cinema mode does not apply. */
  mode: 'bands' | 'overlay' | 'portrait';
  rect: Rect;
  topBand: number;
  bottomBand: number;
  /** Width of each empty pillar left and right of the rect. */
  sideBar: number;
};

/**
 * Portrait rule: when the viewport is taller than it is wide (a phone held upright), cinema mode does not apply.
 * The gameplay rect is the whole viewport and the HUD is the normal overlay, so a phone never gets a postage-stamp game.
 */
export function cinemaLayout(v: Viewport, aspect: number = CINEMA_ASPECT): CinemaLayout {
  const w = Math.max(0, Math.floor(v.w));
  const h = Math.max(0, Math.floor(v.h));
  if (w === 0 || h === 0 || h > w) {
    return { mode: 'portrait', rect: { x: 0, y: 0, w, h }, topBand: 0, bottomBand: 0, sideBar: 0 };
  }
  const va = w / h;
  const ramp = va <= aspect ? 0 : Math.min(1, (va - aspect) / (CINEMA_BAND_FULL_ASPECT - aspect));
  const reserve = CINEMA_BAND_FRAC * h * ramp;
  const availH = h - 2 * reserve;
  const rw = Math.min(w, Math.floor(availH * aspect));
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
