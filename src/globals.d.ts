/** Injected by vite `define` (vite.config.ts): a JSON string `{ sha, built }`. Undefined outside vite. */
declare const __PK_BUILD__: string | undefined;

/**
 * tsconfig pins `types: ["vite/client"]`, so Node typings are not loaded, yet vite.config.ts
 * (part of the typecheck) shells out to git. Minimal shim for just what it uses.
 */
declare module 'node:child_process' {
  export function execSync(command: string, options?: { stdio?: unknown }): { toString(): string };
}
