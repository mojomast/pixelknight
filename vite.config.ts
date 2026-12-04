import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';

/** Short SHA of the checked-out tree, or 'unknown' when git is unavailable (tarball build). */
function git(args: string): string {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || 'unknown';
  } catch {
    return 'unknown';
  }
}

export default defineConfig(({ command }) => {
  const sha = command === 'build' ? git('rev-parse --short HEAD') : 'dev';
  const built = new Date().toISOString();
  return {
    // Relative base so the build works on GitHub Pages (served from /<repo>/) and itch.io alike.
    base: './',
    // Top-level await is not required (startup is an async function), but r187's
    // WebGPU + TSL examples are authored for an esnext bundle target.
    build: { target: 'esnext' },
    server: { open: true },
    // A JSON string; the app parses and validates it (src/adapters/dom/buildstamp.ts).
    define: { __PK_BUILD__: JSON.stringify(JSON.stringify({ sha, built })) },
  };
});
