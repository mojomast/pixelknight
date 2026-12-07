// Card #177: a node:test reporter that records, per test file, how long it took, and every test it ran.
// It prints nothing itself (the spec reporter does that); scripts/run-tests.mjs adds it next to `spec` and reads
// the JSON-lines file named by PK_TEST_TIMING. With PK_TEST_TIMING unset it does nothing.
//   {"t":"file","file":"tests/x.test.mjs","ms":123.4}      one per test file (load + run)
//   {"t":"test","file":"tests/x.test.mjs","n":1,"name":"A::b","s":"pass|fail|skip"}
//   {"t":"summary","counts":{...}}                        the run total, written once at the end
import { appendFileSync } from 'node:fs';
import { basename, relative } from 'node:path';

const rel = (f) => (f ? relative(process.cwd(), f).split('\\').join('/') : '');

export default async function* testReport(source) {
  const out = process.env.PK_TEST_TIMING;
  const put = (o) => { if (out) appendFileSync(out, JSON.stringify(o) + '\n'); };
  const topLevelMs = new Map();
  const fileMs = new Map();
  const summaries = [];
  const written = new Set();
  for await (const ev of source) {
    const d = ev.data;
    if (ev.type === 'test:complete' && d.nesting === 0 && d.file && d.name === basename(d.file)) {
      // The file as a whole (module load + all of its tests): Node 24 and later. (A test() named like its file would
      // confuse this; none is.) Node 22 has no such event and falls back to the per-file summary below.
      const f = rel(d.file);
      fileMs.set(f, d.details?.duration_ms ?? 0);
      written.add(f);
      put({ t: 'file', file: f, ms: Math.round((d.details?.duration_ms ?? 0) * 10) / 10 }); // at once, so a killed run still has it
    } else if (ev.type === 'test:pass' || ev.type === 'test:fail') {
      const f = rel(d.file);
      if (d.details?.type === 'suite') continue;
      const skipped = ev.type === 'test:pass' && (d.skip !== undefined || d.todo !== undefined);
      put({ t: 'test', file: f, n: d.nesting, name: d.name, s: ev.type === 'test:fail' ? 'fail' : skipped ? 'skip' : 'pass' });
      if (d.nesting === 0) topLevelMs.set(f, (topLevelMs.get(f) ?? 0) + (d.details?.duration_ms ?? 0));
    } else if (ev.type === 'test:summary') {
      if (d.file) summaries.push({ file: rel(d.file), ms: d.duration_ms }); else put({ t: 'summary', counts: d.counts, ms: d.duration_ms });
    }
  }
  // Older Node has no file-level event: fall back to the per-file summary, then to the sum of top-level tests.
  const files = new Set([...fileMs.keys(), ...summaries.map((s) => s.file), ...topLevelMs.keys()]);
  for (const f of files) {
    if (written.has(f)) continue;
    const sm = summaries.find((s) => s.file === f)?.ms;
    put({ t: 'file', file: f, ms: Math.round((fileMs.get(f) ?? sm ?? topLevelMs.get(f) ?? 0) * 10) / 10 });
  }
}
