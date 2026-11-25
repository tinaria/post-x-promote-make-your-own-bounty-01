// post-x-promote-make-your-own-bounty-01 — entry program (Node 22, standard library only).
//
// The entry itself is a post on X: one post of our own quoting make.fun's
// make-your-own-bounty post (https://x.com/makefunai/status/2124915864336236646),
// with a photo of its own attached and make.fun / @makefunai plus our play code
// in its text. This program does the only job the repository has: it carries
// POST.json, which names that post, from the repository root into the output
// directory, where the gate reads it. The house reads the post's replies,
// reposts and quotes straight from X — nothing this program writes about the
// post is scored.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Afterwards out/POST.json is byte for byte this directory's POST.json.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(botDir, 'POST.json');
const targetPath = join(outDir, 'POST.json');

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

let bytes: Buffer;
try {
  bytes = readFileSync(sourcePath);
} catch (err) {
  fail(`could not read ${sourcePath}: ${(err as Error).message}`);
}

// The gate only accepts a JSON object, so refuse anything else here instead
// of handing the house a file it cannot read.
let parsed: unknown;
try {
  parsed = JSON.parse(bytes.toString('utf8'));
} catch (err) {
  fail(`POST.json is not valid JSON: ${(err as Error).message}`);
}
if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('POST.json must be a JSON object with a url field');
}
if (typeof (parsed as { url?: unknown }).url !== 'string') {
  fail('POST.json must carry a url string naming the post on X');
}

// The gate refuses a POST.json over 16384 bytes, so refuse it here too
// instead of handing the house a file it will not read.
if (bytes.length > 16384) {
  fail(`POST.json is ${bytes.length} bytes, over the gate's 16384-byte cap`);
}

try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(targetPath, bytes);
} catch (err) {
  fail(`could not write ${targetPath}: ${(err as Error).message}`);
}

console.log(`main.ts: wrote ${targetPath} (${bytes.length} bytes)`);
