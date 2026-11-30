// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (Node 22, standard library only).
//
// The entry itself is the four X posts named in POSTS.json at this
// repository's root. All this program has to do is hand that list to the
// grader: it copies POSTS.json into the output directory and exits 0.
// Nothing it writes is scored — the house reads the posts from X.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail fast, before writing anything, if POSTS.json is not the shape the
// grader expects: an object whose "posts" array holds 1 to 4 X status URLs.
// A malformed file copied through would only be refused later, by the site.
const source = join(botDir, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POSTS.json is not readable JSON: ${(err as Error).message}`);
  process.exit(1);
}
const posts = (parsed as { posts?: unknown }).posts;
if (
  !Array.isArray(posts) ||
  posts.length < 1 ||
  posts.length > 4 ||
  posts.some((p) => typeof p !== 'string' || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(p))
) {
  console.error('POSTS.json must hold a "posts" array of 1 to 4 X status URLs');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(source, join(outputDir, 'POSTS.json'));
} catch (err) {
  console.error(`could not copy POSTS.json from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
