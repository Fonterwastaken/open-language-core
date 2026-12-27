#!/usr/bin/env node
// Compare the shared `packages/` sources of this repository (open-language-core)
// with the sibling public repository (open-language-oss).
//
// Normalization: CRLF -> LF and trailing whitespace at end-of-file is ignored.
// Everything else must match byte-for-byte, so a non-zero exit means real drift.
//
// Usage:
//   node scripts/compare-public-repos.mjs [path-to-other-repo] [--json]
// Default other-repo resolution: $OL_OTHER_REPO, ../open-language-oss, /tmp/ol-oss
// Exit codes: 0 = no content drift, 1 = content drift found, 2 = usage / IO error.
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';

const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
const positional = args.filter(a => a !== '--json');
if (positional.length > 1) {
  console.error('Usage: node scripts/compare-public-repos.mjs [path-to-other-repo] [--json]');
  process.exit(2);
}

const here = resolve(import.meta.dirname, '..');
const candidates = [
  positional[0],
  process.env.OL_OTHER_REPO,
  resolve(here, '..', 'open-language-oss'),
  '/tmp/ol-oss',
].filter(Boolean);
const other = candidates.find(p => existsSync(join(p, 'packages')));
if (!other) {
  console.error('Could not find the other public repository. Pass its path explicitly.');
  process.exit(2);
}

function listFiles(root) {
  const out = [];
  const walk = dir => {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.push(relative(root, full));
    }
  };
  walk(join(root, 'packages'));
  return out.sort();
}

const normalize = text => text.replace(/\r\n/g, '\n').replace(/\s+$/u, '');

const coreFiles = listFiles(here);
const otherFiles = listFiles(other);
const otherSet = new Set(otherFiles);

const result = {identicalBytes: [], identicalNormalized: [], contentDiffers: [], coreOnly: [], otherOnly: []};
for (const file of coreFiles) {
  if (!otherSet.has(file)) { result.coreOnly.push(file); continue; }
  const a = readFileSync(join(here, file));
  const b = readFileSync(join(other, file));
  if (a.equals(b)) result.identicalBytes.push(file);
  else if (normalize(a.toString('utf8')) === normalize(b.toString('utf8'))) result.identicalNormalized.push(file);
  else result.contentDiffers.push(file);
}
const coreSet = new Set(coreFiles);
result.otherOnly = otherFiles.filter(f => !coreSet.has(f));

const byPackage = files => {
  const counts = {};
  for (const f of files) {
    const pkg = f.split('/')[1] ?? '(root)';
    counts[pkg] = (counts[pkg] ?? 0) + 1;
  }
  return counts;
};

const summary = {
  otherRepo: other,
  identicalBytes: result.identicalBytes.length,
  identicalAfterNormalization: result.identicalNormalized.length,
  contentDiffers: result.contentDiffers,
  coreOnlyByPackage: byPackage(result.coreOnly),
  otherOnlyByPackage: byPackage(result.otherOnly),
  coreOnly: result.coreOnly,
  otherOnly: result.otherOnly,
};

if (jsonMode) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`Comparing ${here} against ${other}`);
  console.log(`  identical bytes:              ${summary.identicalBytes}`);
  console.log(`  identical after normalization:${String(summary.identicalAfterNormalization).padStart(4)} (EOF whitespace only)`);
  console.log(`  core-only:  ${result.coreOnly.length}  ${JSON.stringify(summary.coreOnlyByPackage)}`);
  console.log(`  other-only: ${result.otherOnly.length}  ${JSON.stringify(summary.otherOnlyByPackage)}`);
  if (result.contentDiffers.length) {
    console.log(`\nCONTENT DRIFT (${result.contentDiffers.length} file(s)):`);
    for (const f of result.contentDiffers) console.log(`  ${f}`);
  } else {
    console.log('\nNo content drift in shared files.');
  }
}
process.exit(result.contentDiffers.length ? 1 : 0);
