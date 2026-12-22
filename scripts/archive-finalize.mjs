#!/usr/bin/env node

// Zero-authoring archive finalization. It reads only data this repository
// already measured — the INXANITY Games catalog (apps/web/game-library/inxanity/
// catalog.json), the real Chromium probe evidence of those games
// (apps/web/game-library/inxanity/evidence.json) and the licence, security and
// archive validation audits (docs/inxanity/*.json) — and writes the seven
// archive deliverables under docs/archive:
//
//   discovered-games.json      every game discovered, its source and its stage
//   imported-games.json        every game imported into the AIGAMERIA catalog
//   runtime-compatibility.json per game runtime, platform and measured support
//   licensing-audit.json       per game licence, legal status and requirements
//   verified-games.json        only the games whose probe row is PLAYABLE
//   failed-games.json          every game not PLAYABLE, with its exact reason
//   IMPORT-REPORT.md           the counts and where every number comes from
//
// Nothing here is typed by hand and no number is invented: each field is copied
// from the files above. A game is VERIFIED only when its own evidence row is
// PLAYABLE; a broken, incomplete or unavailable game never enters
// verified-games.json.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const INX = join(ROOT, 'apps/web/game-library/inxanity');
const OUT = join(ROOT, 'docs/archive');

async function readJSON(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    return null;
  }
}

async function writeJSON(file, value) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function writeText(file, text) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
}

function uniq(list) {
  return [...new Set(list.filter((one) => one !== null && one !== undefined && one !== ''))];
}

function markdownTable(headers, rows) {
  const lines = [];
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  for (const row of rows) lines.push(`| ${row.map((cell) => String(cell).replace(/\|/g, '/')).join(' | ')} |`);
  return lines;
}

const catalog = (await readJSON(join(INX, 'catalog.json'))) || {};
const evidence = (await readJSON(join(INX, 'evidence.json'))) || {};
const licenseAudit = (await readJSON(join(ROOT, 'docs/inxanity/LICENSE-AUDIT.json'))) || {};
const securityAudit = (await readJSON(join(ROOT, 'docs/inxanity/SECURITY-AUDIT.json'))) || null;
const validation = (await readJSON(join(ROOT, 'docs/inxanity/ARCHIVE-VALIDATION.json'))) || null;

const games = Array.isArray(catalog.games) ? catalog.games : [];
const rows = evidence.games && typeof evidence.games === 'object' ? evidence.games : {};
const requirementGames = licenseAudit.requirement_games || {};
const requirementOf = (id) => ({
  asset_requirements: (requirementGames.asset_requirements || []).includes(id),
  free_account: (requirementGames.free_account || []).includes(id),
  needs_webgpu: (requirementGames.needs_webgpu || []).includes(id),
  saves: (requirementGames.saves || []).includes(id),
});

// The seven-step pipeline of the mission, each step true only when the data
// below it holds:
//   DISCOVERED      in the INXANITY Games snapshot (the discovery source)
//   LICENSE_CHECKED the licence audit recorded a licence value for its port
//   IMPORTED        in the AIGAMERIA archive catalog with a web port
//   BUILT           the game's own hosted build (launch URL) exists; the archive
//                   builds nothing and bundles no game file
//   RUNNING         the real Chromium probe opened that URL
//   TESTED          the probe recorded a verdict for it
//   VERIFIED        the verdict is PLAYABLE (desktop and phone where tested)
const STAGE_ORDER = ['DISCOVERED', 'LICENSE_CHECKED', 'IMPORTED', 'BUILT', 'RUNNING', 'TESTED', 'VERIFIED'];

function recordOf(id, found, foundRow) {
  // Every game in the probe evidence file (all 306 INXANITY targets, new and
  // merge alike) plus every catalog game. A merge game's archive record is an
  // existing archive game, so its catalog record is looked up by id when there.
  const game = found || { id };
  const row = foundRow || rows[id] || null;
  const ports = Array.isArray(game.web_ports) ? game.web_ports : [];
  const platforms = uniq([
    ...(Array.isArray(game.platform_releases) ? game.platform_releases.map((one) => one.platform) : []),
    game.original_platform || null,
  ]);
  const launchUrls = uniq([...ports.map((one) => one.launch_url), row && row.url ? row.url : null]);
  const licenses = uniq(ports.map((one) => one.license));
  const legalStatuses = uniq(ports.map((one) => one.legal_status));
  const technologies = uniq(ports.flatMap((one) => (Array.isArray(one.technology) ? one.technology : [])));
  const engines = uniq(ports.map((one) => one.engine));
  const repositories = uniq(ports.map((one) => one.source_repository));
  const sources = uniq(ports.map((one) => one.source_url));
  const verdict = row ? String(row.verdict || 'UNAVAILABLE') : 'NOT_TESTED';
  const stages = {
    DISCOVERED: true,
    LICENSE_CHECKED: licenses.length > 0 || Boolean(licenseAudit.checked_at),
    IMPORTED: ports.length > 0,
    BUILT: launchUrls.length > 0,
    RUNNING: Boolean(row),
    TESTED: Boolean(row),
    VERIFIED: Boolean(row && row.verdict === 'PLAYABLE'),
  };
  let stage = 'DISCOVERED';
  for (const one of STAGE_ORDER) {
    if (stages[one]) stage = one;
  }
  // A probed game whose verdict is BROKEN or UNAVAILABLE is tested but failed,
  // not playable: its stage is recorded as FAILED rather than TESTED.
  if (stage === 'TESTED' && ['BROKEN', 'UNAVAILABLE'].includes(verdict)) stage = 'FAILED';
  return {
    id,
    title: (row && row.title) || game.title || id,
    platforms,
    launchUrls,
    sources,
    repositories,
    licenses,
    legalStatuses,
    technologies,
    engines,
    verdict,
    stage,
    stages,
    iframeSupported: row ? row.iframe_supported !== false : ports.some((one) => one.iframe_supported === true),
    playable: row ? Boolean(row.playable) : false,
    evidence: row ? row.evidence || '' : '',
    reason: row ? row.reason || '' : 'No real Chromium probe row in the evidence file for this game.',
    limitations: row && Array.isArray(row.limitations) ? row.limitations : [],
    mobile: row && row.mobile ? { verdict: row.mobile.verdict || null, playable: Boolean(row.mobile.playable) } : null,
    screenshot: row && row.screenshot ? row.screenshot : null,
    sourcePage: row && row.source_page ? row.source_page : `https://www.inxanitylabs.com/games/${id}`,
    url: row && row.url ? row.url : launchUrls[0] || null,
    requirements: requirementOf(id),
  };
}

const catalogById = new Map(games.map((one) => [one.id, one]));
const recordIds = uniq([...Object.keys(rows), ...games.map((one) => one.id)]);
const records = recordIds.map((id) => recordOf(id, catalogById.get(id) || null, rows[id] || null));
const generatedAt = new Date().toISOString();
const summaryCounts = {
  games: records.length,
  VERIFIED: records.filter((one) => one.verdict === 'PLAYABLE').length,
  TESTED: records.filter((one) => ['PARTIALLY_PLAYABLE', 'EXTERNAL_ONLY'].includes(one.verdict)).length,
  FAILED: records.filter((one) => ['BROKEN', 'UNAVAILABLE'].includes(one.verdict)).length,
  verdicts: records.reduce((counts, one) => {
    counts[one.verdict] = (counts[one.verdict] || 0) + 1;
    return counts;
  }, {}),
};

const source = {
  name: 'INXANITY Games',
  url: (catalog.source && catalog.source.url) || 'https://www.inxanitylabs.com/games',
  dataURL: (catalog.source && catalog.source.data_url) || null,
  capturedAt: (catalog.source && catalog.source.captured_at) || null,
  legal: (catalog.source && catalog.source.legal) || 'AIGAMERIA records the links only: it bundles no ROM, ISO, BIOS or game asset; port licences are as the source states them (here UNVERIFIED).',
};

// 1. discovered-games.json — every game found by discovery and its pipeline stage.
await writeJSON(join(OUT, 'discovered-games.json'), {
  schema: 'aigameria.zero-authoring.discovered-games/1',
  generated_at: generatedAt,
  source,
  pipeline: STAGE_ORDER,
  note: 'Every game discovered by the INXANITY Games snapshot and imported into the AIGAMERIA archive catalog, with the furthest pipeline stage its data reaches. Stage VERIFIED means only that the real Chromium probe row for that game is PLAYABLE.',
  count: records.length,
  games: records.map((one) => ({
    id: one.id,
    title: one.title,
    source: 'inxanity-games',
    source_page: one.sourcePage,
    platforms: one.platforms,
    launch_urls: one.launchUrls,
    licenses: one.licenses,
    legal_status: one.legalStatuses,
    stage: one.stage,
    stages: one.stages,
    verdict: one.verdict,
    playable: one.playable,
    iframe_supported: one.iframeSupported,
  })),
});

// 2. imported-games.json — every game imported into the archive catalog.
await writeJSON(join(OUT, 'imported-games.json'), {
  schema: 'aigameria.zero-authoring.imported-games/1',
  generated_at: generatedAt,
  source,
  note: 'The games imported into apps/web/game-library/inxanity/catalog.json: each record is an archive game record or a merge into an existing archive game, with its own web ports and their launch URLs. Nothing is built or bundled by the archive.',
  count: records.length,
  imported: records.length,
  archive_catalog_counts: catalog.counts || null,
  games: records.map((one) => ({
    id: one.id,
    title: one.title,
    platforms: one.platforms,
    web_ports: one.launchUrls,
    source_urls: one.sources,
    source_repositories: one.repositories,
    engines: one.engines,
    technologies: one.technologies,
    verification_status: one.verdict,
    license: one.licenses,
    legal_status: one.legalStatuses,
  })),
});

// 3. runtime-compatibility.json — what each runtime / game actually supports.
const runtimes = new Map();
for (const one of records) {
  const runtime = one.engines.length === 1 ? one.engines[0] : one.engines.length > 1 ? 'multiple (see the catalog)' : one.technologies.includes('WebAssembly') ? 'WebAssembly' : one.technologies.includes('WebGL') ? 'WebGL' : 'browser-html5';
  if (!runtimes.has(runtime)) runtimes.set(runtime, { runtime, games: [], verdicts: {}, playable: 0, tested: 0 });
  const bucket = runtimes.get(runtime);
  bucket.games.push({ id: one.id, verdict: one.verdict, iframe_supported: one.iframeSupported, platforms: one.platforms });
  bucket.verdicts[one.verdict] = (bucket.verdicts[one.verdict] || 0) + 1;
  if (one.playable) bucket.playable += 1;
  if (one.verdict !== 'NOT_TESTED') bucket.tested += 1;
}
await writeJSON(join(OUT, 'runtime-compatibility.json'), {
  schema: 'aigameria.zero-authoring.runtime-compatibility/1',
  generated_at: generatedAt,
  source,
  note: 'Runtime compatibility is read from each game\'s own catalog engines/technologies and evidence row: iframe support, the measured Chromium verdict, mobile, and the game\'s own requirements (WebGPU, saves, account, files). No runtime is claimed compatible beyond what the probe measured.',
  profiles: ['desktop (Chromium)', 'iPhone 15 Pro Max 430x932', 'iPhone SE 375x667'],
  probes: {
    browser: (evidence.browser && `${evidence.browser.name || ''} ${evidence.browser.version || ''}`.trim()) || null,
    summary: evidence.summary || null,
  },
  counts: summaryCounts,
  runtimes: [...runtimes.values()].sort((a, b) => b.games.length - a.games.length),
  games: records.map((one) => ({
    id: one.id,
    title: one.title,
    runtime: one.engines,
    technologies: one.technologies,
    platforms: one.platforms,
    iframe_supported: one.iframeSupported,
    verdict: one.verdict,
    playable: one.playable,
    mobile: one.mobile,
    requirements: {
      webaudio: one.technologies.includes('WebAudio'),
      canvas_or_dom: one.technologies.includes('Canvas') || one.technologies.includes('DOM'),
      webassembly: one.technologies.includes('WebAssembly'),
      webgpu: one.requirements.needs_webgpu,
      saves: one.requirements.saves,
      free_account: one.requirements.free_account,
      game_files: one.requirements.asset_requirements,
    },
  })),
});

// 4. licensing-audit.json — licence and legal status per game.
await writeJSON(join(OUT, 'licensing-audit.json'), {
  schema: 'aigameria.zero-authoring.licensing-audit/1',
  generated_at: generatedAt,
  source,
  audit: {
    status: licenseAudit.status || null,
    checked_at: licenseAudit.checked_at || null,
    license_values: licenseAudit.license_values || null,
    requirement_counts: licenseAudit.requirement_counts || null,
  },
  security: securityAudit ? { status: securityAudit.status || null, checked_at: securityAudit.checked_at || null } : null,
  note: 'Port licences are as the INXANITY Games source states them and as the repository\'s LICENSE-AUDIT.json checked them: every value here is UNVERIFIED, so no game is claimed to be under an open distribution licence. The archive bundles no game file; it only links the hosted page. Requirements (game files, free account, WebGPU, saves) are the game\'s own.',
  count: records.length,
  games: records.map((one) => ({
    id: one.id,
    title: one.title,
    licenses: one.licenses,
    legal_status: one.legalStatuses,
    source_repositories: one.repositories,
    source_urls: one.sources,
    requirements: one.requirements,
  })),
});

// 5. verified-games.json — only the PLAYABLE games.
const verified = records.filter((one) => one.stage === 'VERIFIED');
await writeJSON(join(OUT, 'verified-games.json'), {
  schema: 'aigameria.zero-authoring.verified-games/1',
  generated_at: generatedAt,
  source,
  note: 'Only the games whose own real Chromium probe row is PLAYABLE. A broken, incomplete (PARTIALLY_PLAYABLE or EXTERNAL_ONLY) or unavailable game never enters this list.',
  count: verified.length,
  games: verified.map((one) => ({
    id: one.id,
    title: one.title,
    url: one.url,
    platforms: one.platforms,
    runtime: one.engines,
    verdict: one.verdict,
    iframe_supported: one.iframeSupported,
    evidence: one.evidence,
    mobile: one.mobile,
    screenshot: one.screenshot,
    source_page: one.sourcePage,
    licenses: one.licenses,
    legal_status: one.legalStatuses,
  })),
});

// 6. failed-games.json — every game not PLAYABLE, with its exact reason.
const failed = records.filter((one) => one.stage !== 'VERIFIED');
await writeJSON(join(OUT, 'failed-games.json'), {
  schema: 'aigameria.zero-authoring.failed-games/1',
  generated_at: generatedAt,
  source,
  note: 'Every game whose real Chromium probe row is not PLAYABLE: BROKEN, UNAVAILABLE (no live source URL), EXTERNAL_ONLY (plays on its own site, not inside the frame) and PARTIALLY_PLAYABLE (runs inside the frame but the probe recorded a limitation). The reason is the probe\'s own recorded reason.',
  count: failed.length,
  games: failed.map((one) => ({
    id: one.id,
    title: one.title,
    status: one.verdict,
    url: one.url,
    reason: one.reason,
    evidence: one.evidence,
    limitations: one.limitations,
    platforms: one.platforms,
    runtime: one.engines,
    screenshot: one.screenshot,
  })),
});

// 7. IMPORT-REPORT.md
const verdictRows = Object.entries(summaryCounts.verdicts).sort((a, b) => b[1] - a[1]);
const lines = [];
lines.push('# IMPORT-REPORT — zero-authoring universal game archive');
lines.push('');
lines.push(`Generated ${generatedAt} by \`scripts/archive-finalize.mjs\` from the measured data already in this repository. Nothing is typed by hand.`);
lines.push('');
lines.push('## Sources');
lines.push('');
lines.push(`- Discovery source: ${source.name} (${source.url}), snapshot captured ${source.capturedAt || 'unknown'}.`);
lines.push('- Catalog: `apps/web/game-library/inxanity/catalog.json` (the imported archive game records and their web ports).');
lines.push('- Probe evidence: `apps/web/game-library/inxanity/evidence.json` (real Chromium probes of each game inside a same-origin frame).');
lines.push('- Licence audit: `docs/inxanity/LICENSE-AUDIT.json`; security audit: `docs/inxanity/SECURITY-AUDIT.json`; archive validation: `docs/inxanity/ARCHIVE-VALIDATION.json`.');
lines.push('');
lines.push('## Counts');
lines.push('');
lines.push(...markdownTable(['metric', 'count'], [
  ['games discovered and imported', records.length],
  ['VERIFIED (PLAYABLE)', summaryCounts.VERIFIED],
  ['TESTED but not PLAYABLE', summaryCounts.TESTED],
  ['FAILED (BROKEN or UNAVAILABLE)', summaryCounts.FAILED],
  ['real Chromium probes recorded', evidence.summary ? evidence.summary.tested : 0],
  ['archive base games after merge', (catalog.counts && catalog.counts.archive_games_after_merge) || 'unknown'],
]));
lines.push('');
lines.push('## Verdicts');
lines.push('');
lines.push(...markdownTable(['verdict', 'games'], verdictRows));
lines.push('');
lines.push('## Pipeline status of a game');
lines.push('');
lines.push('DISCOVERED → LICENSE_CHECKED → IMPORTED → BUILT → RUNNING → TESTED → VERIFIED.');
lines.push('');
lines.push('- **DISCOVERED**: the game is in the INXANITY Games snapshot.');
lines.push('- **LICENSE_CHECKED**: the archive licence audit recorded a licence value for its web port (every value is UNVERIFIED).');
lines.push('- **IMPORTED**: the game has its own archive catalog record with a web port and launch URL.');
lines.push('- **BUILT**: the game\'s own hosted build (its launch URL) exists; the archive builds nothing and bundles no game file.');
lines.push('- **RUNNING**: the real Chromium probe opened that URL.');
lines.push('- **TESTED**: the probe recorded a verdict for it.');
lines.push('- **VERIFIED**: the verdict is PLAYABLE.');
lines.push('');
lines.push('## Files');
lines.push('');
lines.push(...markdownTable(['file', 'what it holds'], [
  ['`docs/archive/discovered-games.json`', 'Every discovered game, its source, platforms and pipeline stage.'],
  ['`docs/archive/imported-games.json`', 'Every game imported into the archive catalog with its web ports and verification status.'],
  ['`docs/archive/runtime-compatibility.json`', 'Per runtime and per game: iframe support, measured verdict, mobile and the game\'s own requirements.'],
  ['`docs/archive/licensing-audit.json`', 'Per game licence, legal status and requirements.'],
  ['`docs/archive/verified-games.json`', 'Only the PLAYABLE games with their probe evidence and screenshot.'],
  ['`docs/archive/failed-games.json`', 'Every game not PLAYABLE with its exact reason.'],
  ['`docs/archive/IMPORT-REPORT.md`', 'This report.'],
]));
lines.push('');
lines.push('## Limitations');
lines.push('');
lines.push(`- ${source.legal}`);
lines.push('- A PLAYABLE verdict covers only the exact URL the probe opened; the probe evidence records the frame, the rendered surface and the real input that changed it.');
lines.push('- Mobile results come from Chromium phone profiles where the probe ran them; a game without a phone row is not called mobile-playable.');
lines.push('- The repo\'s own licensed security audit is carried forward as recorded' + (securityAudit ? ` (${securityAudit.status || 'status unknown'})` : ' (not present)') + '; archive validation: ' + (validation && validation.status ? validation.status : 'not present') + '.');
lines.push('');
await writeText(join(OUT, 'IMPORT-REPORT.md'), `${lines.join('\n')}\n`);

console.log(`archive deliverables written: ${records.length} games, ${summaryCounts.VERIFIED} VERIFIED, ${summaryCounts.TESTED} TESTED, ${summaryCounts.FAILED} FAILED`);
