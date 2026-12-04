import type { KeyValueStore } from './ports/storage.ts';

export type StoreInspect =
  | { status: 'none' }
  | { status: 'ok' }
  | { status: 'future'; version: number }
  | { status: 'corrupt' };

export function inspectVersioned(raw: string | null, current: number, missingVersion?: number): StoreInspect {
  if (raw === null || raw.length === 0) return { status: 'none' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'corrupt' };
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return { status: 'corrupt' };
  const record = parsed as Record<string, unknown>;
  let version: unknown = record.v;
  if (version === undefined) {
    if (missingVersion === undefined) return { status: 'corrupt' };
    version = missingVersion;
  }
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return { status: 'corrupt' };
  if (version > current) return { status: 'future', version };
  return { status: 'ok' };
}

export function unreadableKey(key: string): string {
  return `${key}-unreadable`;
}

export function stashIfUnreadable(
  store: KeyValueStore,
  key: string,
  backupKey: string,
  current: number,
  missingVersion?: number,
): StoreInspect['status'] {
  const raw = store.getItem(key);
  const found = inspectVersioned(raw, current, missingVersion);
  if (raw !== null && (found.status === 'future' || found.status === 'corrupt')) {
    try {
      store.setItem(backupKey, raw);
    } catch {
    }
  }
  return found.status;
}

export function storeProblemText(label: string, found: StoreInspect): string | null {
  if (found.status === 'future') return `Your ${label} was saved by a newer version of the game, so a copy was kept.`;
  if (found.status === 'corrupt') return `Your ${label} could not be read. A copy was kept.`;
  return null;
}
