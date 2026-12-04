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
  const raw = JSON.stringify({ sha, built });
  return {
    // Relative base so the build works on GitHub Pages (served from /<repo>/) and itch.io alike.
    base: './',
    // Top-level await is not required (startup is an async function), but r187's
    // WebGPU + TSL examples are authored for an esnext bundle target.
    // mechanics.html is the room-mechanics gallery (card #148); index.html stays the game.
    build: { target: 'esnext', rollupOptions: { input: { index: 'index.html', mechanics: 'mechanics.html', showcase: 'showcase.html' } } },
    server: { open: true },
    // A JSON string; the app parses and validates it (src/adapters/dom/buildstamp.ts).
    // `vite:define` skips the client environment in dev (`transform` returns early when
    // consumer === 'client' && !isBuild), so a dev server would leave the identifier
    // undefined; the plugin below hands dev the same value through the page instead.
    define: { __PK_BUILD__: JSON.stringify(raw) },
    plugins: [
      {
        name: 'pk-build-stamp-dev',
        transformIndexHtml(_html, ctx) {
          if (!ctx.server) return;
          return [{ tag: 'script', children: `window.__PK_BUILD__ = ${JSON.stringify(raw)};`, injectTo: 'head-prepend' as const }];
        },
      },
    ],
  };
});
