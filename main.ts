// Star Catcher Cat entrypoint (Node 22, standard library only).
//
// What this program does, and nothing else: it reads POST.json from the
// repository root and writes that same JSON document to the output
// directory as /output/POST.json, where the make.fun gate reads it.
// The score comes from the X post itself, never from anything here.
//
// Outside the grader's container, point it elsewhere with env vars:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(repoDir, 'POST.json');
const raw = readFileSync(sourcePath, 'utf8');

// Refuse to hand the gate a document that is not even valid JSON.
const parsed = JSON.parse(raw);
if (typeof parsed !== 'object' || parsed === null || typeof parsed.url !== 'string') {
  console.error(`POST.json in ${repoDir} is not an object with a string "url".`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
const targetPath = join(outputDir, 'POST.json');
writeFileSync(targetPath, JSON.stringify(parsed) + '\n', 'utf8');
console.log(`Wrote ${targetPath} for post ${parsed.url}`);
