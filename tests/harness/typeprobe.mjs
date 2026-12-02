// Test-only: compile-time probes. Some port contracts are about types (which members an
// interface declares, whether a class can stand in for a port), so they are checked with
// the TypeScript compiler using the repo's tsconfig, not by matching source text.
//
// typecheck({ replace, extra }) builds a program over src/ where `replace` swaps a src file's
// text for a stand-in (for example: AudioBus declared as exactly the AudioCues port) and
// `extra` adds probe files. It returns the error diagnostics as readable strings.
import ts from 'typescript';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

export function typecheck({ replace = {}, extra = {}, roots = ['src/main.ts'] } = {}) {
  const cfgPath = join(ROOT, 'tsconfig.json');
  const cfg = ts.parseJsonConfigFileContent(ts.readConfigFile(cfgPath, ts.sys.readFile).config, ts.sys, ROOT);
  const options = { ...cfg.options, noEmit: true };
  const virtual = new Map();
  for (const [rel, text] of Object.entries({ ...replace, ...extra })) virtual.set(join(ROOT, rel), text);
  const host = ts.createCompilerHost(options, true);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (file, lang, onError, fresh) => (
    virtual.has(file) ? ts.createSourceFile(file, virtual.get(file), lang, true) : getSourceFile(file, lang, onError, fresh)
  );
  const fileExists = host.fileExists.bind(host);
  host.fileExists = (file) => virtual.has(file) || fileExists(file);
  const readFile = host.readFile.bind(host);
  host.readFile = (file) => (virtual.has(file) ? virtual.get(file) : readFile(file));
  const rootNames = [...roots.map((r) => join(ROOT, r)), ...Object.keys(extra).map((r) => join(ROOT, r))];
  const program = ts.createProgram({ rootNames, options, host });
  return ts.getPreEmitDiagnostics(program)
    .filter((d) => d.category === ts.DiagnosticCategory.Error)
    .map((d) => {
      const where = d.file ? d.file.fileName.replace(ROOT, '') + ':' + (d.file.getLineAndCharacterOfPosition(d.start ?? 0).line + 1) : '';
      return where + ' ' + ts.flattenDiagnosticMessageText(d.messageText, ' ');
    });
}

/**
 * The repo modules a file pulls in, as the compiler resolves them (value and type imports,
 * followed transitively). Paths are relative to src/; packages are listed by name.
 */
export function moduleGraph(rel) {
  const cfg = ts.parseJsonConfigFileContent(ts.readConfigFile(join(ROOT, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, ROOT);
  const options = { ...cfg.options, types: [], noLib: true };
  const program = ts.createProgram({ rootNames: [join(ROOT, rel)], options });
  const files = new Set();
  const packages = new Set();
  for (const sf of program.getSourceFiles()) {
    const f = sf.fileName;
    const pkg = /node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(f);
    if (pkg) packages.add(pkg[1]);
    else if (f.startsWith(join(ROOT, 'src/'))) files.add(f.slice(join(ROOT, 'src/').length));
  }
  return { files: [...files].sort(), packages: [...packages].sort() };
}

/** Exported string-literal union aliases in a file, in declaration order, from the compiler's parse. */
export function unionOrder(rel) {
  const sf = ts.createSourceFile(rel, ts.sys.readFile(join(ROOT, rel)), ts.ScriptTarget.Latest, true);
  const out = {};
  for (const s of sf.statements) {
    if (!ts.isTypeAliasDeclaration(s) || !s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    const t = s.type;
    const parts = ts.isUnionTypeNode(t) ? t.types : [t];
    if (parts.every((p) => ts.isLiteralTypeNode(p) && ts.isStringLiteral(p.literal))) out[s.name.text] = parts.map((p) => p.literal.text);
  }
  return out;
}

export { ROOT, dirname };
