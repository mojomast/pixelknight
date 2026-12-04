// Test-only module hooks (node:module register). Registered by tests/harness/game.mjs.
// 1. Extensionless relative imports inside src/ resolve to .ts, as Vite resolves them.
// 2. import.meta.env is replaced with Vite's build-time values (BASE_URL '/').
// 3. Imports made by src/game.ts are redirected:
//    - 'three/webgpu', './assets', './post', './audio' go to the fakes in tests/harness/fakes/;
//    - every other relative module goes through a generated spy wrapper that re-exports the
//      real module and records calls (functions, constructors and instance methods).
// 4. A few other modules get the same spy wrapper on chosen imports (SPIED_BY), so a test
//    can see which core rules a render-side manager calls.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HARNESS = new URL('./', import.meta.url);
const SRC = new URL('../../src/', import.meta.url).href;
const GAME = SRC + 'game.ts';
const FAKES = { 'three/webgpu': 'fakes/three-webgpu.mjs', assets: 'fakes/assets.mjs', post: 'fakes/post.mjs', audio: 'fakes/audio.mjs' };
const SPIED_BY = {
  [SRC + 'projectiles.ts']: [SRC + 'core/projectilesim.ts'],
  [SRC + 'rooms.ts']: [SRC + 'propkit.ts', SRC + 'scatter.ts', SRC + 'roomsize.ts'],
  // #110: the map/travel panel moved out of game.ts, so `pk-hook4` sees canTravel only through here.
  [SRC + 'systems/map-travel.ts']: [SRC + 'travel.ts'],
};
let ts = null;

export async function resolve(specifier, context, next) {
  const parent = context.parentURL ?? '';
  if (parent.startsWith(SRC) && !parent.includes('?harness-spy')) {
    if (parent === GAME) {
      const key = specifier === 'three/webgpu' ? specifier : specifier.replace(/^\.\//, '').replace(/\.ts$/, '');
      if (FAKES[key] && (specifier === 'three/webgpu' || specifier.startsWith('./'))) {
        return { url: new URL(FAKES[key], HARNESS).href, shortCircuit: true };
      }
    }
    if (specifier.startsWith('.')) {
      let url = new URL(specifier, parent).href;
      if (!/\.[cm]?[jt]s$/.test(url) && existsSync(fileURLToPath(url + '.ts'))) url += '.ts';
      const spied = (parent === GAME && url.startsWith(SRC) && url.endsWith('.ts')) || SPIED_BY[parent]?.includes(url);
      if (spied) return { url: url + '?harness-spy', shortCircuit: true };
      return next(url, context);
    }
  }
  return next(specifier, context);
}

const VITE_ENV = '({ BASE_URL: "/", MODE: "test", DEV: false, PROD: true, SSR: false })';

export async function load(url, context, next) {
  if (!url.endsWith('?harness-spy')) {
    const out = await next(url, context);
    // Vite replaces import.meta.env at build time; do the same for src/ modules.
    if (url.startsWith(SRC) && out.source) {
      const text = String(out.source);
      if (text.includes('import.meta.env')) return { ...out, source: text.replaceAll('import.meta.env', VITE_ENV) };
    }
    return out;
  }
  const real = url.slice(0, -'?harness-spy'.length);
  ts ??= (await import('typescript')).default;
  const { readFileSync } = await import('node:fs');
  const sf = ts.createSourceFile('m.ts', readFileSync(fileURLToPath(real), 'utf8'), ts.ScriptTarget.Latest, false);
  const names = new Set();
  let star = [];
  const exported = (n) => n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  for (const s of sf.statements) {
    if (ts.isFunctionDeclaration(s) && exported(s) && s.name && s.body) names.add(s.name.text);
    else if (ts.isClassDeclaration(s) && exported(s) && s.name) names.add(s.name.text);
    else if (ts.isVariableStatement(s) && exported(s)) for (const d of s.declarationList.declarations) { if (ts.isIdentifier(d.name)) names.add(d.name.text); }
    else if (ts.isEnumDeclaration(s) && exported(s)) names.add(s.name.text);
    else if (ts.isExportDeclaration(s) && !s.isTypeOnly) {
      if (!s.exportClause) { star.push(s.moduleSpecifier.text); continue; }
      if (ts.isNamedExports(s.exportClause)) for (const e of s.exportClause.elements) if (!e.isTypeOnly) names.add(e.name.text);
    }
  }
  const mod = real.slice(SRC.length).replace(/\.ts$/, '');
  const lines = [
    `import * as R from ${JSON.stringify(real)};`,
    `import { spy } from ${JSON.stringify(new URL('spy.mjs', HARNESS).href)};`,
    `export * from ${JSON.stringify(real)};`,
    ...[...names].map((n) => `export const ${n} = spy(${JSON.stringify(mod)}, ${JSON.stringify(n)}, R[${JSON.stringify(n)}]);`),
  ];
  return { format: 'module', source: lines.join('\n'), shortCircuit: true };
}
