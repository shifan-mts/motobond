#!/usr/bin/env node
// Fails if the restricted company name (PRD section 6.1) appears anywhere in the repository.
// The word is stored base64-encoded so this file does not itself contain it.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';

const WORD = Buffer.from('c29mdHJhdGU=', 'base64').toString('utf8');
// Matches the word with optional single separators between its letters, but not inside a
// longer word (so unrelated text such as "microsoft rate" is not a false positive).
const pattern = new RegExp(
  '(?<![a-z0-9])' + [...WORD].map((c) => c).join('[\\s._-]?') + '(?![a-z])',
  'i',
);

const SKIP_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.woff', '.woff2', '.ttf', '.otf', '.zip', '.gz',
]);
const MAX_BYTES = 8 * 1024 * 1024;

let files;
try {
  files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);
} catch {
  process.stderr.write('brand-check must run inside the git repository.\n');
  process.exit(2);
}

const hits = [];
for (const file of files) {
  if (pattern.test(file)) hits.push(`${file} (file name)`);
  if (SKIP_EXT.has(extname(file).toLowerCase())) continue;
  let stat;
  try {
    stat = statSync(file);
  } catch {
    continue; // deleted but still listed
  }
  if (!stat.isFile() || stat.size > MAX_BYTES) continue;
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (pattern.test(line)) hits.push(`${file}:${i + 1}`);
  });
}

if (hits.length > 0) {
  process.stderr.write('brand-check FAILED. Restricted company name found in:\n');
  for (const h of hits) process.stderr.write(`  ${h}\n`);
  process.exit(1);
}
process.stdout.write(`brand-check passed (${files.length} files scanned).\n`);
