/**
 * How each kind of texture is sampled. Pure data, so the policy is testable without a GPU.
 *
 * Sprites are atlases seen face-on and enlarged: nearest filtering, no mipmaps (mipmaps
 * would bleed one frame into the next).
 *
 * Tiles (floors, walls) repeat many times across a surface that recedes from a tilted camera.
 * With nearest minification and no mipmaps, far tiles skip texels and crawl as the camera
 * moves (moiré). They keep nearest magnification, so near tiles stay crisp pixel art, and
 * get trilinear mipmaps plus anisotropy for the far rows.
 *
 * WebGPU only accepts anisotropy when every filter is linear, so three.js drops it there
 * and the mipmaps alone do the work. WebGL2 uses both.
 */
export type TexKind = 'sprite' | 'tile';

export type Sampling = {
  mag: 'nearest';
  min: 'nearest' | 'trilinear';
  mipmaps: boolean;
  anisotropy: number;
};

/** Placeholder: 8 is the usual quality/cost point; three.js clamps it to what the GPU allows. */
export const TILE_ANISOTROPY = 8;

export function samplingFor(kind: TexKind): Sampling {
  if (kind === 'tile') return { mag: 'nearest', min: 'trilinear', mipmaps: true, anisotropy: TILE_ANISOTROPY };
  return { mag: 'nearest', min: 'nearest', mipmaps: false, anisotropy: 1 };
}

/**
 * Tile variation, applied in the tiled material's shader (materials.ts `tiledStandard`).
 * A floor is one small texture repeated a few hundred times, so the grid of repeats is easy
 * to see. Two cheap breaks hide it:
 * - perTile: each repeat gets its own brightness, from a hash of its index (±perTile / 2);
 * - macro: a slow interference pattern over several repeats (±macro / 2), so large floors
 *   read as worn in places rather than printed.
 * Placeholder strengths: small enough that the pixel art and the palette tint stay in charge.
 */
export const TILE_VARIATION = { perTile: 0.14, macro: 0.18, macroScale: 0.41 } as const;

/** The per-repeat brightness factor the shader computes, in plain maths (for tests). */
export function tileBrightness(cellX: number, cellY: number, perTile = TILE_VARIATION.perTile): number {
  const s = Math.sin(cellX * 12.9898 + cellY * 78.233) * 43758.5453;
  const h = s - Math.floor(s);
  return 1 - perTile / 2 + h * perTile;
}
