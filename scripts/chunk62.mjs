// usage: node chunk.mjs <file> <index> -> prints one base64 chunk (11500 bytes) with header + sha8
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [file, idx] = [process.argv[2], Number(process.argv[3])]; const SZ = 11000;
if (!existsSync(file)) { console.log(`CHUNK ${file} ${idx} MISSING`); process.exit(0); }
const b = readFileSync(file); const part = b.subarray(idx * SZ, (idx + 1) * SZ);
if (!part.length) { console.log(`CHUNK ${file} ${idx} EMPTY total=${b.length}`); process.exit(0); }
console.log(`CHUNK ${file.split('/').pop()} ${idx} ${Math.ceil(b.length / SZ)} ${createHash('sha256').update(part).digest('hex').slice(0, 12)}`);
console.log(part.toString('base64').match(/.{1,24}/g).join('\n'));
