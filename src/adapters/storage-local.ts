import type { KeyValueStore } from '../ports/storage.ts';

export type StorageHealth = 'ok' | 'blocked' | 'write-failed';

const PROBE_KEY = 'pixel-knight-probe';
let lastProbe: 'ok' | 'blocked' = 'ok';
let writeFailed = false;

export function probeStorage(): StorageHealth {
  try {
    window.localStorage.setItem(PROBE_KEY, '1');
    window.localStorage.removeItem(PROBE_KEY);
    lastProbe = 'ok';
    writeFailed = false;
    return 'ok';
  } catch {
    lastProbe = 'blocked';
    writeFailed = false;
    return 'blocked';
  }
}

export function storageHealth(): StorageHealth {
  if (lastProbe === 'blocked') return 'blocked';
  if (writeFailed) return 'write-failed';
  return 'ok';
}

export const localStore: KeyValueStore = {
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
      writeFailed = false;
    } catch {
      writeFailed = true;
    }
  },
  removeItem(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
    }
  },
};
