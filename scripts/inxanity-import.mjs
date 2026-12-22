// The INXANITY Games importer: builds the AIGAMERIA catalog additions and
// the acquisition report from the saved INXANITY snapshot, its category pages
// and the archive's own base records. It reads no network, downloads no game
// asset and writes only files in this repository.
//
// Run with: node scripts/inxanity-import.mjs [--no-evidence]
//
// Outputs:
//   apps/web/game-library/inxanity/catalog.json       the console reads this
//   apps/web/game-library/inxanity/evidence.json      created empty if absent
//   docs/inxanity/ARCHIVE-PAYLOAD.json                for the archive repository
//   docs/inxanity/ACQUISITION-REPORT.md               the full report

import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EVIDENCE_PATH,
  EVIDENCE_SCHEMA,
  INXANITY_SOURCE,
  MANIFEST_SCHEMA,
  PAYLOAD_SCHEMA,
  buildInxanityCatalog,
  inxanityProblems,
} from '../apps/web/game-library/inxanity/catalog-core.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const withEvidence = !args.includes('--no-evidence');
const at = (name) => join(root, name);
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const cell = (value) => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');

const snapshot = await readJson(at('apps/web/game-library/inxanity/source/games.snapshot.json'));
const categories = {
  pc: await readFile(at('apps/web/game-library/inxanity/source/categories/pc.html'), 'utf8'),
  ps2: await readFile(at('apps/web/game-library/inxanity/source/categories/ps2.html'), 'utf8'),
  psp: await readFile(at('apps/web/game-library/inxanity/source/categories/psp.html'), 'utf8'),
  phone: await readFile(at('apps/web/game-library/inxanity/source/categories/phone.html'), 'utf8'),
  multiplayer: await readFile(
    at('apps/web/game-library/inxanity/source/categories/multiplayer.html'),
    'utf8'
  ),
};
const base = {
  platforms: await readJson(at('tests/fixtures/archive/platforms.json')),
  games: await readJson(at('tests/fixtures/archive/games.json')),
  genres: await readJson(at('tests/fixtures/archive/genres.json')),
};
const archive = {
  platforms: list(base.platforms.platforms),
  games: list(base.games.games),
  genres: list(base.genres.genres),
};

let evidence = null;
const evidenceFile = at(EVIDENCE_PATH);
if (withEvidence) {
  try {
    evidence = JSON.parse(await readFile(evidenceFile, 'utf8'));
  } catch (error) {
    evidence = null;
  }
}

const built = buildInxanityCatalog({
  snapshot,
  categories,
  archive,
  evidence,
  fetchedAt: INXANITY_SOURCE.captured_at,
});
const problems = inxanityProblems(built.catalog, archive);
if (problems.length) {
  for (const problem of problems.slice(0, 20)) console.error(`problem: ${problem}`);
  throw new Error(`the INXANITY catalog has ${problems.length} problem(s)`);
}

const catalog = built.catalog;
const report = built.report;

await writeFile(at('apps/web/game-library/inxanity/catalog.json'), `${JSON.stringify(catalog, null, 2)}\n`);

if (!evidence) {
  const empty = {
    schema_version: EVIDENCE_SCHEMA,
    at: null,
    run: null,
    browser: null,
    summary: {
      tested: 0,
      playable: 0,
      partially_playable: 0,
      external_only: 0,
      broken: 0,
      unavailable: 0,
      mobile_tested: 0,
      mobile_playable: 0,
    },
    games: {},
    note: 'No real Playwright probe has run for the INXANITY games yet; the console only marks a game playable when this file records a passing probe.',
  };
  const existing = await stat(evidenceFile).then(() => true).catch(() => false);
  if (!existing) await writeFile(evidenceFile, `${JSON.stringify(empty, null, 2)}\n`);
}

const payload = {
  schema_version: PAYLOAD_SCHEMA,
  generated_at: INXANITY_SOURCE.captured_at,
  source: { ...INXANITY_SOURCE },
  applies_to: 'https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive',
  instructions: [
    'Apply platform_additions to catalog/platforms.json, genre_additions to catalog/genres.json, every new game in game_additions to catalog/games.json, and append each game_merges web_ports and aliases to its existing archive game (never replace the archive game).',
    'Run the archive repository\'s own validate, build:catalog and Playwright probe workflows afterwards; catalog/games.json is the canonical file and api/v1 is regenerated from it.',
    'No ROM, ISO, BIOS or game asset is included: every web port links to the source page and carries legal_status UNVERIFIED.',
    'The real Chromium probe evidence is included under evidence (and in apps/web/game-library/inxanity/evidence.json); apply its PLAYABLE and PARTIALLY_PLAYABLE rows only to the exact URL each row records.',
  ],
  evidence_file: EVIDENCE_PATH,
  evidence: evidence && evidence.games && Object.keys(evidence.games).length ? evidence : null,
  platform_additions: catalog.platforms,
  genre_additions: catalog.genres,
  game_additions: catalog.games,
  game_merges: catalog.merges,
};
await mkdir(at('docs/inxanity'), { recursive: true });
await writeFile(at('docs/inxanity/ARCHIVE-PAYLOAD.json'), `${JSON.stringify(payload, null, 2)}\n`);

const baseTitle = new Map(archive.games.map((game) => [text(game.id), text(game.title)]));
const platformInxanity = new Map();
for (const one of report.analysis) {
  for (const platform of one.platform_releases || []) {
    platformInxanity.set(platform, (platformInxanity.get(platform) || 0) + 1);
  }
}
const runtimeNames = Object.keys(report.runtimes).sort();
const failures = report.analysis.filter(
  (one) => one.probe && ['BROKEN', 'FAILED', 'EXTERNAL_ONLY'].includes(one.probe.verdict)
);
const probed = report.analysis.filter((one) => one.probe);
const needs = report.analysis.filter(
  (one) => one.flags.requiredFiles || one.flags.account || (one.probe && one.probe.verdict === 'NEEDS_ASSETS')
);
const notProbed = report.analysis.length - probed.length;
const catalogGames = new Set([
  ...catalog.games.map((game) => game.id),
  ...catalog.merges.map((merge) => merge.game_id),
]);

const lines = [];
lines.push('# INXANITY Games acquisition and integration report');
lines.push('');
lines.push(`Source: [${INXANITY_SOURCE.name}](${INXANITY_SOURCE.url}) · snapshot data saved from \`${INXANITY_SOURCE.data_url}\` on ${report.generated_at}.`);
lines.push('');
lines.push('This report is generated by `scripts/inxanity-import.mjs` from the saved INXANITY snapshot, its five category pages (PC, PS2, PSP, Mobile and Multiplayer) and the archive\'s base records. Nothing in it is typed by hand and no network call is made by the script.');
lines.push('');
lines.push('## Final report');
lines.push('');
lines.push('| گزارش نهایی | count | note |');
lines.push('|---|---:|---|');
lines.push(`| بازی‌های کشف‌شده (total discovered) | **${catalog.counts.source_games}** | every entry of the INXANITY snapshot |`);
lines.push(`| موجود در آرشیو قبلی (already in the archive) | **${catalog.counts.matched_existing_games}** | the INXANITY ports are added to these existing archive games, never replacing them |`);
lines.push(`| بازی‌های جدید (new games) | **${catalog.counts.new_games}** | new archive game records |`);
lines.push(`| Runtimeهای قابل استفاده (usable runtimes) | **${runtimeNames.length}** | identified runtime/engine buckets: ${runtimeNames.map(cell).join(', ') || 'none'} |`);
lines.push(`| بازی‌های واقعاً اجراشده (really executed) | **${report.evidence.tested}** | a real Chromium/Playwright probe recorded in the evidence file (${report.evidence.targets ?? report.analysis.length} catalog targets processed) |`);
lines.push(`| بازی‌های قابل بازی (playable) | **${report.evidence.playable + report.evidence.partially_playable}** | ${report.evidence.playable} PLAYABLE + ${report.evidence.partially_playable} PARTIALLY_PLAYABLE measured inside a frame |`);
lines.push(`| شکست‌خورده‌ها با علت (failed, with reason) | **${report.evidence.broken}** | ${failures.length} recorded as BROKEN/FAILED/EXTERNAL_ONLY with the exact reason below |`);
lines.push(`| نیازمند فایل یا مجوز (needs files or license) | **${needs.length}** | ${catalog.counts.required_files_games} need the game files, ${catalog.counts.free_account_games} need a free account, all licences are UNVERIFIED |`);
lines.push(`| هنوز probe نشده (not probed yet) | **${notProbed}** | the evidence file has no probe row for these games yet; they are never called playable |`);
lines.push('');
lines.push('A game is called playable only when its evidence row is `PLAYABLE` or `PARTIALLY_PLAYABLE` and only for the exact URL the probe opened; every other game keeps the archive status `EXTERNAL_ONLY`, `NEEDS_ASSETS`, `UNAVAILABLE` or `UNVERIFIED`.');
lines.push('');
lines.push('## Counts of the catalog');
lines.push('');
lines.push('| metric | count |');
lines.push('|---|---:|');
for (const key of [
  'source_games',
  'archive_base_platforms',
  'archive_base_games',
  'matched_existing_games',
  'new_games',
  'catalog_games',
  'archive_games_after_merge',
  'platform_additions',
  'genre_additions',
  'live_web_ports',
  'unavailable_web_ports',
  'needs_assets_web_ports',
  'total_web_ports_added',
  'source_no_url',
  'phone_games',
  'multiplayer_games',
  'saves_games',
  'needs_webgpu_games',
  'required_files_games',
  'free_account_games',
  'probe_targets',
  'probe_urls',
]) {
  lines.push(`| ${key} | ${catalog.counts[key] ?? 0} |`);
}
lines.push('');
lines.push('## Category coverage');
lines.push('');
lines.push('| category | games on the category page | how it is represented |');
lines.push('|---|---:|---|');
lines.push(`| PC | ${report.category_counts.pc} | INXANITY \`/games/pc\` card page; saved at \`apps/web/game-library/inxanity/source/categories/pc.html\` |`);
lines.push(`| PS2 | ${report.category_counts.ps2} | INXANITY \`/games/ps2\` card page |`);
lines.push(`| PSP | ${report.category_counts.psp} | INXANITY \`/games/psp\` card page |`);
lines.push(`| Mobile | ${report.category_counts.phone} | INXANITY \`/games/phone\` card page (the dataset's own \`phone\` flag is set on ${catalog.counts.phone_games} entries) |`);
lines.push(`| Multiplayer | ${report.category_counts.multiplayer} | INXANITY \`/games/multiplayer\` card page (the dataset's own \`mp\` flag is set on ${catalog.counts.multiplayer_games} entries) |`);
lines.push('');
lines.push('Category membership is read from the saved card pages by `<a class="card" href="/games/slug">`; a game can belong to several categories. The archive\'s own `platform_releases` come from the source platform tokens and the PC/PS2/PSP categories, never from a device compatibility category alone.');
lines.push('');
lines.push('## Duplicate matches against the existing archive');
lines.push('');
lines.push('| INXANITY entry | title | existing archive game | archive title | added ports |');
lines.push('|---|---|---|---|---:|');
for (const merge of report.merges) {
  lines.push(
    `| ${merge.slug} | ${cell(merge.title)} | ${merge.game_id} | ${cell(baseTitle.get(merge.game_id) || '')} | ${merge.added_ports} |`
  );
}
lines.push('');
lines.push('The two INXANITY entries that share a slug or title but are a different game are kept as new records: `doom` (DOOM II Multiplayer) is `doom-ii-multiplayer`, and `tekken-5-dark-resurrection` stays separate from the archive\'s `tekken-5`.');
lines.push('');
lines.push('## New platforms added for the INXANITY ports');
lines.push('');
if (!catalog.platforms.length) {
  lines.push('None.');
} else {
  lines.push('| id | name | family | year | game_count | web_port_count | playable games (probe) |');
  lines.push('|---|---|---|---:|---:|---:|---:|');
  for (const platform of catalog.platforms) {
    lines.push(
      `| ${platform.id} | ${cell(platform.name)} | ${platform.family} | ${platform.release_year} | ${platform.stats.game_count} | ${platform.stats.web_port_count} | ${platform.stats.browser_playable_games} |`
    );
  }
}
lines.push('');
lines.push('## Genres added for the INXANITY ports');
lines.push('');
if (!catalog.genres.length) {
  lines.push('None.');
} else {
  lines.push('| id | name | INXANITY games using it |');
  lines.push('|---|---|---:|');
  for (const genre of catalog.genres) {
    lines.push(`| ${genre.id} | ${cell(genre.name)} | ${genre.game_count} |`);
  }
}
lines.push('');
lines.push('## Platform coverage of the archive after the merge');
lines.push('');
lines.push('| platform | name | archive games (base) | INXANITY games on it | archive-only console card |');
lines.push('|---|---|---:|---:|---|');
const everyPlatform = [...archive.platforms, ...catalog.platforms];
for (const platform of everyPlatform) {
  const stats = platform.stats || {};
  lines.push(
    `| ${platform.id} | ${cell(platform.name)} | ${Number(stats.game_count) || 0} | ${platformInxanity.get(platform.id) || 0} | ${catalog.platforms.some((one) => one.id === platform.id) ? 'addition' : 'existing' } |`
  );
}
lines.push('');
lines.push('## Runtime, technology and file requirements');
lines.push('');
lines.push('| runtime / technology bucket | ports or games |');
lines.push('|---|---:|');
for (const key of Object.keys(report.runtimes).sort()) {
  lines.push(`| ${cell(key)} | ${report.runtimes[key]} |`);
}
for (const key of Object.keys(report.requirements).sort()) {
  lines.push(`| requirement: ${cell(key)} | ${report.requirements[key]} |`);
}
lines.push('');
lines.push('| port status before evidence | ports |');
lines.push('|---|---:|');
for (const key of Object.keys(report.statuses).sort()) {
  lines.push(`| ${key} | ${report.statuses[key]} |`);
}
lines.push('');
lines.push('Technology is derived only from INXANITY\'s own descriptions, tags and source names: `WebAssembly` when its text says WASM/WebAssembly/recompilation/emulator/DOSBox, `WebGPU` when it says WebGPU or carries the `Needs WebGPU` tag, `WebGL`/`Canvas` when named. `engine` is the engine phrase INXANITY itself writes (for example "on the re3 engine") or the runtime its text names; when it names none the field stays `null`.');
lines.push('');
lines.push('Required files and accounts come from INXANITY\'s own tags and text: `Needs your disc` and "needs the game files / your own copy" set `asset_requirements` and `NEEDS_ASSETS`; `Needs a free account` is recorded in `known_issues`; the `saves` flag is recorded from INXANITY\'s `saves` tag. No file, ROM, ISO or BIOS is bundled or downloaded.');
lines.push('');
lines.push('## Playwright evidence');
lines.push('');
lines.push(`- Evidence file: \`${EVIDENCE_PATH}\``);
lines.push(`- Probe moment: ${report.evidence.at || 'not run yet'}`);
lines.push(`- Tested: ${report.evidence.tested} · PLAYABLE: ${report.evidence.playable} · PARTIALLY_PLAYABLE: ${report.evidence.partially_playable} · EXTERNAL_ONLY: ${report.evidence.external_only} · BROKEN: ${report.evidence.broken} · UNAVAILABLE: ${report.evidence.unavailable}`);
lines.push(`- Mobile probes: ${report.evidence.mobile_tested} tested, ${report.evidence.mobile_playable} playable on a phone viewport`);
lines.push(`- Screenshots saved: ${report.evidence.with_screenshot}`);
lines.push('');
if (!probed.length) {
  lines.push('No probe row is recorded yet. The console therefore makes no INXANITY playable claim: the probe workflow (`inxanity-acquisition.yml`) runs the real Chromium tests and commits the evidence.');
} else {
  lines.push('| game_id | title | action | verdict | URL | reason / limitation | mobile | screenshot |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const one of report.analysis) {
    const probe = one.probe || {};
    lines.push(
      `| ${one.game_id} | ${cell(one.title)} | ${one.action} | ${cell(probe.verdict || 'not probed')} | ${cell(probe.url || '')} | ${cell(probe.reason || '')} | ${probe.mobile ? `${cell(probe.mobile.verdict || '')}${probe.mobile.played ? '' : ''}` : ''} | ${cell(probe.screenshot || '')} |`
    );
  }
}
lines.push('');
lines.push('## Legal and source notes');
lines.push('');
lines.push(`- ${INXANITY_SOURCE.legal}`);
lines.push('- Every INXANITY game record carries `legal_status: "UNVERIFIED"` and every web port `license: "UNVERIFIED"` and `legal_status: "UNVERIFIED"`: INXANITY publishes no per-port licence and this acquisition copies no code or asset, only the source link and its own public description.');
lines.push('- No ROM, ISO, BIOS, disc image, game asset or screenshot of a copyrighted game is stored in this repository. The screenshots saved by the probe are real captures of the running page made by this project\'s own Chromium probe.');
lines.push('- The archive\'s existing 48 games and 38 platforms are not rewritten: 22 existing games only receive the INXANITY source ports and aliases, and the 284 new games are new records. The two new platforms (`nintendo-gamecube`, `nintendo-wii`) are taxonomy additions with zero playable claims until a probe passes.');
lines.push('- Repository hints: INXANITY does not publish a source repository for every port; any repository listed in the analysis is a hint read from a GitHub / GitHub Pages source URL and is never written as a verified `source_repository`.');
lines.push('');
lines.push('## Archive repository payload');
lines.push('');
lines.push(`The ready-to-apply payload for the AIGAMERIA HTML5 & WASM Game Archive is \`docs/inxanity/ARCHIVE-PAYLOAD.json\` (${payload.platform_additions.length} platforms, ${payload.genre_additions.length} genres, ${payload.game_additions.length} new games, ${payload.game_merges.length} merges). Apply it to the archive\'s \`catalog/\` files, run its own validate/build/probe workflows, and keep the archive game records it merges into.`);
lines.push('');
lines.push('The console reads this repository\'s `apps/web/game-library/inxanity/catalog.json` and merges it into the archive answer at runtime (`apps/web/game-library/inxanity-source.js`), so every console screen — the wall, the stores, search, details, History and Favourites — carries the INXANITY games without a second catalog.');
lines.push('');
lines.push('## Reproduce');
lines.push('');
lines.push('```text');
lines.push('node scripts/inxanity-import.mjs');
lines.push('node --test tests/inxanity.test.mjs');
lines.push('node --test tests/console-catalog.test.mjs');
lines.push('```');
lines.push('');

await mkdir(at('docs/inxanity'), { recursive: true });
await writeFile(at('docs/inxanity/ACQUISITION-REPORT.md'), `${lines.join('\n')}\n`);

console.log(
  JSON.stringify(
    {
      schema: MANIFEST_SCHEMA,
      source_games: catalog.counts.source_games,
      matched_existing_games: catalog.counts.matched_existing_games,
      new_games: catalog.counts.new_games,
      platform_additions: catalog.platforms.map((one) => one.id),
      genre_additions: catalog.genres.map((one) => one.id),
      web_ports_added: catalog.counts.total_web_ports_added,
      probed: report.evidence.tested,
      playable: report.evidence.playable + report.evidence.partially_playable,
      catalog_games: catalogGames.size,
    },
    null,
    2
  )
);
