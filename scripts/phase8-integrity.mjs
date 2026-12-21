#!/usr/bin/env node
// Phase 8 manifest integrity. Reads the phase-agnostic runtime manifests in
// apps/web/runtime-bridge, computes the SHA-256 of their canonical JSON and
// either verifies integrity.json or writes it with --write (or --prepare).
//
//   node scripts/phase8-integrity.mjs           verify the pinned digests
//   node scripts/phase8-integrity.mjs --write   write integrity.json

import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BRIDGE = join(ROOT, 'apps/web/runtime-bridge');
const FILES = {
  runtimes: join(BRIDGE, 'runtimes.json'),
  games: join(BRIDGE, 'games.json'),
  integrity: join(BRIDGE, 'integrity.json'),
};

function canonical(text, name) {
  try {
    return JSON.stringify(JSON.parse(text));
  } catch (error) {
    throw new Error(`${name} is not valid JSON: ${String((error && error.message) || error)}`);
  }
}

function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

async function main() {
  const write = process.argv.includes('--write') || process.argv.includes('--prepare');
  const runtimesText = await readFile(FILES.runtimes, 'utf8');
  const gamesText = await readFile(FILES.games, 'utf8');
  const digests = {
    runtimes: sha256(canonical(runtimesText, 'runtimes.json')),
    games: sha256(canonical(gamesText, 'games.json')),
  };
  console.log(`runtimes.json  SHA-256 ${digests.runtimes}`);
  console.log(`games.json     SHA-256 ${digests.games}`);
  if (write) {
    const record = {
      schema: 'aigameria.phase8.integrity/1',
      algorithm: 'SHA-256',
      canonical: 'JSON.stringify(JSON.parse(text))',
      runtimes: digests.runtimes,
      games: digests.games,
      run_id: process.env.GITHUB_RUN_ID || '',
      commit: process.env.GITHUB_SHA || '',
      generated_at: new Date().toISOString(),
    };
    await mkdir(dirname(FILES.integrity), { recursive: true });
    await writeFile(FILES.integrity, `${JSON.stringify(record, null, 2)}\n`, 'utf8');
    console.log('integrity.json written with the pinned digests');
    return;
  }
  let pinned = null;
  try {
    pinned = JSON.parse(await readFile(FILES.integrity, 'utf8'));
  } catch (error) {
    console.error('integrity.json is missing or unreadable; the manifests are UNPINNED');
    console.error('run with --write to pin the served manifests');
    process.exitCode = 1;
    return;
  }
  const problems = [];
  if (pinned.runtimes !== digests.runtimes) {
    problems.push(`runtimes.json changed: pinned ${pinned.runtimes}, served ${digests.runtimes}`);
  }
  if (pinned.games !== digests.games) {
    problems.push(`games.json changed: pinned ${pinned.games}, served ${digests.games}`);
  }
  if (problems.length) {
    for (const line of problems) console.error(line);
    console.error('the served manifests do not match the pinned digests; run with --write after the report script regenerates them');
    process.exitCode = 1;
    return;
  }
  console.log('integrity PASS: the served manifests match the pinned SHA-256 digests');
}

main().catch((error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
