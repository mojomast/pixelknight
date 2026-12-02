// Test-only: no image decoding in Node. Every sprite and tile is a real, empty three.js Texture.
import { Texture } from 'three/webgpu';
const FLAT = new Set(['slash', 'dust', 'impact', 'spark', 'flame', 'smoke', 'bolt', 'ice', 'heal']);
export async function loadBank() {
  const cache = new Map();
  return new Proxy({}, {
    get(_t, key) {
      if (typeof key !== 'string' || key === 'then') return undefined;
      if (key.endsWith('Cols') || key.endsWith('Rows')) return 4;
      if (!cache.has(key)) cache.set(key, FLAT.has(key) ? new Texture() : { map: new Texture(), normal: new Texture() });
      return cache.get(key);
    },
  });
}
