export type BuildInfo = { sha: string; built: string };

/** Parse the build-time JSON string. Returns null on anything malformed. */
export function readBuildInfo(raw: unknown): BuildInfo | null {
  if (typeof raw !== 'string') return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null) return null;
  const { sha, built } = parsed as Record<string, unknown>;
  if (typeof sha !== 'string' || typeof built !== 'string') return null;
  if (sha.trim() === '' || built.trim() === '') return null;
  return { sha: sha.trim(), built: built.trim() };
}

/**
 * Two lines, because the corner is one line tall on a 1280x720 screen: the stamp has to clear
 * both the control legend along the bottom edge and the title/pause card's right border.
 * The element uses `white-space: pre-line`, so the newline is the layout.
 */
export function formatBuildLabel(info: BuildInfo | null): string {
  if (!info) return 'BUILD unknown';
  const t = new Date(info.built);
  const stamp = Number.isNaN(t.getTime()) ? null : t.toISOString().slice(0, 16).replace('T', ' ');
  const head = info.sha === 'dev' ? 'DEV BUILD' : `BUILD ${info.sha}`;
  return stamp ? `${head}\n${stamp} UTC` : head;
}

/** Write the label once, at boot. No-op when the page has no #build-stamp element. */
export function mountBuildStamp(doc: Document, raw: unknown): void {
  const el = doc.getElementById('build-stamp');
  if (!el) return;
  el.textContent = formatBuildLabel(readBuildInfo(raw));
}
