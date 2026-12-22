// The Archive integration validator: reads the live AIGAMERIA HTML5 & WASM Game
// Archive (its api/v1 files on main), applies docs/inxanity/ARCHIVE-PAYLOAD.json
// in memory without overwriting an existing game, and runs the Archive's own
// validation and deduplication rules on the merged catalog.
//
// It never pushes, never changes main and never edits the Archive repository: it
// proves the payload is safe to apply and writes the report the Archive PR uses.
//
// Run with: node scripts/inxanity-archive-validate.mjs

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DROP_ALIASES,
  PORT_CONFLICT_DROP,
} from '../apps/web/game-library/inxanity/catalog-core.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ARCHIVE = 'https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/main/api/v1';
const readJson = async (file) => JSON.parse(await readFile(join(root, file), 'utf8'));
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const clone = (value) => JSON.parse(JSON.stringify(value));
const cell = (value) => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');

const VERIFICATION_STATUSES = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'UNVERIFIED',
  'BROKEN',
  'UNAVAILABLE',
];
const LEGAL_STATUSES = ['OPEN_LICENSE', 'PARTIAL_OPEN_LICENSE', 'UNVERIFIED'];
const LAUNCH_METHODS = ['external', 'iframe', 'internal'];
const BROWSER_TRACKS = ['browser_candidate', 'research_only', 'unsupported_research'];
const SHARED_LAUNCHERS = new Map([
  [
    'https://x8bitrain.github.io/webxash',
    'WebXash is a shared GoldSrc browser launcher used by Half-Life and Counter-Strike 1.6.',
  ],
  [
    'https://www.lemon-web.net/applications/lemon-web-games',
    'Lemon Web is a shared browser launcher: each game opens the same page with its own #hash.',
  ],
]);

function isKebabId(value) {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
function isHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (error) {
    return false;
  }
}
function isDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}
function normalizeUrl(value) {
  if (!value) return value;
  try {
    const url = new URL(value);
    url.hash = '';
    let result = `${url.protocol}//${url.host}${url.pathname.replace(/\/+$/, '') || '/'}`;
    if (url.search) result += url.search;
    return result.toLowerCase();
  } catch (error) {
    return String(value).trim().toLowerCase();
  }
}
function normalizeName(value) {
  return text(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}
function platformSetOf(game) {
  return new Set([
    text(game.original_platform),
    ...array(game.platform_releases).map((release) => text(release && release.platform)),
  ].filter(Boolean));
}

async function fetchJson(file) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(`${ARCHIVE}/${file}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`${file} HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function readArchive() {
  try {
    const [games, platforms, genres, playable] = await Promise.all([
      fetchJson('games.json'),
      fetchJson('platforms.json'),
      fetchJson('genres.json'),
      fetchJson('playable-games.json').catch(() => null),
    ]);
    return { source: `${ARCHIVE}/`, games, platforms, genres, playable, live: true };
  } catch (error) {
    const fixture = async (file) => readJson(`tests/fixtures/archive/${file}`);
    const [games, platforms, genres, playable] = await Promise.all([
      fixture('games.json'),
      fixture('platforms.json'),
      fixture('genres.json'),
      fixture('playable-games.json').catch(() => null),
    ]);
    return {
      source: 'tests/fixtures/archive/',
      games,
      platforms,
      genres,
      playable,
      live: false,
      warning: `the live Archive could not be read (${text(error && error.message)}); the local fixture answered instead`,
    };
  }
}

const catalog = await readJson('apps/web/game-library/inxanity/catalog.json');
const payload = await readJson('docs/inxanity/ARCHIVE-PAYLOAD.json');
const archiveRead = await readArchive();
const baseGames = array(archiveRead.games && archiveRead.games.games).map(clone);
const basePlatforms = array(archiveRead.platforms && archiveRead.platforms.platforms).map(clone);
const baseGenres = array(archiveRead.genres && archiveRead.genres.genres).map(clone);
const errors = [];
const warnings = [];
if (archiveRead.warning) warnings.push(archiveRead.warning);

// The payload must be the same record the console reads, never a stale copy.
if (JSON.stringify(payload.platform_additions) !== JSON.stringify(catalog.platforms)) {
  errors.push('payload platform_additions differs from the console catalog platforms');
}
if (JSON.stringify(payload.genre_additions) !== JSON.stringify(catalog.genres)) {
  errors.push('payload genre_additions differs from the console catalog genres');
}
if (JSON.stringify(payload.game_additions) !== JSON.stringify(catalog.games)) {
  errors.push('payload game_additions differs from the console catalog games');
}
if (JSON.stringify(payload.game_merges) !== JSON.stringify(catalog.merges)) {
  errors.push('payload game_merges differs from the console catalog merges');
}

const games = baseGames.map(clone);
const platforms = basePlatforms.map(clone);
const genres = baseGenres.map(clone);
const gameById = new Map(games.map((game) => [text(game.id), game]));
const platformById = new Map(platforms.map((platform) => [text(platform.id), platform]));
const genreIds = new Set(genres.map((genre) => text(genre.id)));

for (const platform of array(payload.platform_additions)) {
  const id = text(platform && platform.id);
  if (!id) errors.push('a platform addition has no id');
  else if (platformById.has(id)) errors.push(`platform addition ${id} already exists in the Archive`);
  else {
    platforms.push(clone(platform));
    platformById.set(id, clone(platform));
  }
}
for (const genre of array(payload.genre_additions)) {
  const id = text(genre && genre.id);
  if (!id) errors.push('a genre addition has no id');
  else if (genreIds.has(id)) errors.push(`genre addition ${id} already exists in the Archive`);
  else {
    genres.push(clone(genre));
    genreIds.add(id);
  }
}

const mergeReports = [];
for (const merge of array(payload.game_merges)) {
  const id = text(merge && merge.game_id);
  const game = gameById.get(id);
  if (!game) {
    errors.push(`merge ${id} targets a game the Archive does not have`);
    continue;
  }
  const before = clone(game);
  let addedAliases = 0;
  let addedPorts = 0;
  const seenUrls = new Set(
    array(game.web_ports).flatMap((port) => [normalizeUrl(port.launch_url), normalizeUrl(port.source_url)].filter(Boolean))
  );
  for (const alias of array(merge.aliases)) {
    const one = text(alias);
    if (!one) continue;
    const lower = one.toLowerCase();
    if (lower === text(game.title).toLowerCase() || lower === text(game.id).toLowerCase()) continue;
    if (array(game.aliases).some((seen) => text(seen).toLowerCase() === lower)) continue;
    game.aliases = array(game.aliases);
    game.aliases.push(one);
    addedAliases += 1;
  }
  for (const port of array(merge.web_ports)) {
    const urls = [normalizeUrl(port.launch_url), normalizeUrl(port.source_url)].filter(Boolean);
    if (urls.some((url) => seenUrls.has(url))) continue;
    game.web_ports = array(game.web_ports);
    game.web_ports.push(clone(port));
    urls.forEach((url) => seenUrls.add(url));
    addedPorts += 1;
  }
  game.notes = array(game.notes);
  for (const note of array(merge.notes)) {
    const one = text(note);
    if (one && !game.notes.includes(one)) game.notes.push(one);
  }
  for (const key of Object.keys(before)) {
    if (['aliases', 'web_ports', 'notes'].includes(key)) continue;
    if (JSON.stringify(before[key]) !== JSON.stringify(game[key])) {
      errors.push(`merge ${id} overwrote the existing field ${key}`);
    }
  }
  mergeReports.push({ game_id: id, slug: text(merge.slug), added_aliases: addedAliases, added_ports: addedPorts });
}

const newGameIds = [];
for (const game of array(payload.game_additions)) {
  const id = text(game && game.id);
  if (!id) {
    errors.push('a game addition has no id');
    continue;
  }
  if (gameById.has(id)) errors.push(`game addition ${id} already exists in the Archive`);
  else {
    games.push(clone(game));
    gameById.set(id, clone(game));
    newGameIds.push(id);
  }
}

const problems = [];
const validateGame = (game) => {
  const prefix = `game ${game.id ?? '(missing id)'}`;
  if (!isKebabId(game.id)) problems.push(`${prefix}: id is not kebab-case`);
  if (!text(game.title)) problems.push(`${prefix}: title is required`);
  if (!isStringArray(game.aliases)) problems.push(`${prefix}: aliases must be a string array`);
  if (game.developer !== null && typeof game.developer !== 'string') problems.push(`${prefix}: developer must be string or null`);
  if (game.publisher !== null && typeof game.publisher !== 'string') problems.push(`${prefix}: publisher must be string or null`);
  if (
    game.original_release_year !== null &&
    (!Number.isInteger(game.original_release_year) || game.original_release_year < 1950 || game.original_release_year > 2026)
  ) {
    problems.push(`${prefix}: invalid original_release_year`);
  }
  if (!Array.isArray(game.genre) || game.genre.length === 0) problems.push(`${prefix}: genre must be a non-empty array`);
  for (const genre of array(game.genre)) if (!genreIds.has(genre)) problems.push(`${prefix}: unknown genre ${genre}`);
  if (!platformById.has(game.original_platform)) problems.push(`${prefix}: unknown original_platform ${game.original_platform}`);
  if (!Array.isArray(game.platform_releases) || game.platform_releases.length === 0) {
    problems.push(`${prefix}: platform_releases must be a non-empty array`);
  }
  const originals = [];
  for (const release of array(game.platform_releases)) {
    if (!platformById.has(release.platform)) problems.push(`${prefix}: unknown platform release ${release.platform}`);
    if (
      release.release_year !== null &&
      (!Number.isInteger(release.release_year) || release.release_year < 1950 || release.release_year > 2026)
    ) {
      problems.push(`${prefix}: invalid release_year on ${release.platform}`);
    }
    if (typeof release.is_original !== 'boolean') problems.push(`${prefix}: is_original must be boolean`);
    if (release.is_original) originals.push(release.platform);
  }
  if (originals.length !== 1) problems.push(`${prefix}: exactly one platform_release must be is_original (found ${originals.length})`);
  if (originals.length === 1 && originals[0] !== game.original_platform) {
    problems.push(`${prefix}: original_platform does not match the is_original platform_release`);
  }
  if (!LEGAL_STATUSES.includes(game.legal_status)) problems.push(`${prefix}: invalid legal_status ${game.legal_status}`);
  if (!Array.isArray(game.artwork)) problems.push(`${prefix}: artwork must be an array`);
  if (!isStringArray(game.notes)) problems.push(`${prefix}: notes must be a string array`);
  if (!Array.isArray(game.web_ports) || game.web_ports.length === 0) problems.push(`${prefix}: web_ports must be a non-empty array`);
  for (const [index, port] of array(game.web_ports).entries()) {
    const pp = `${prefix} web_ports[${index}]`;
    if (!text(port.name)) problems.push(`${pp}: name is required`);
    if (!isHttpUrl(port.source_url)) problems.push(`${pp}: invalid source_url`);
    if (port.source_repository !== null && port.source_repository !== undefined && !isHttpUrl(port.source_repository)) {
      problems.push(`${pp}: invalid source_repository`);
    }
    if (!Array.isArray(port.technology) || port.technology.length === 0) problems.push(`${pp}: technology must be a non-empty array`);
    if (port.engine !== null && typeof port.engine !== 'string') problems.push(`${pp}: engine must be string or null`);
    if (port.launch_url !== null && port.launch_url !== undefined && !isHttpUrl(port.launch_url)) {
      problems.push(`${pp}: invalid launch_url`);
    }
    if (!LAUNCH_METHODS.includes(port.launch_method)) problems.push(`${pp}: invalid launch_method ${port.launch_method}`);
    if (!isStringArray(port.controller_support)) problems.push(`${pp}: controller_support must be a string array`);
    if (!Array.isArray(port.asset_requirements)) problems.push(`${pp}: asset_requirements must be an array`);
    if (!VERIFICATION_STATUSES.includes(port.verification_status)) {
      problems.push(`${pp}: invalid verification_status ${port.verification_status}`);
    }
    if (!LEGAL_STATUSES.includes(port.legal_status)) problems.push(`${pp}: invalid legal_status ${port.legal_status}`);
    if (!isStringArray(port.known_issues)) problems.push(`${pp}: known_issues must be a string array`);
    if (!isStringArray(port.notes)) problems.push(`${pp}: notes must be a string array`);
    if (port.last_verified !== null && port.last_verified !== undefined && !isDate(port.last_verified)) {
      problems.push(`${pp}: invalid last_verified`);
    }
    if (
      port.web_port_release_year !== null &&
      port.web_port_release_year !== undefined &&
      (!Number.isInteger(port.web_port_release_year) || port.web_port_release_year < 1950 || port.web_port_release_year > 2026)
    ) {
      problems.push(`${pp}: invalid web_port_release_year`);
    }
    if (port.verification_status === 'PLAYABLE' || port.verification_status === 'PARTIALLY_PLAYABLE') {
      if (!port.launch_url) problems.push(`${pp}: ${port.verification_status} needs a launch_url`);
      if (!isDate(port.last_verified)) problems.push(`${pp}: ${port.verification_status} needs last_verified`);
      if (!port.test_report) problems.push(`${pp}: ${port.verification_status} needs a test_report`);
    }
    if (port.verification_status === 'EXTERNAL_ONLY' && (!port.launch_url || port.launch_method !== 'external')) {
      problems.push(`${pp}: EXTERNAL_ONLY must have an external launch_url`);
    }
    if (port.verification_status === 'NEEDS_ASSETS' && array(port.asset_requirements).length === 0) {
      problems.push(`${pp}: NEEDS_ASSETS must list asset_requirements`);
    }
    if (port.verification_status === 'UNAVAILABLE' && !port.last_verified) {
      warnings.push(`${pp}: UNAVAILABLE has no last_verified date`);
    }
  }
};

const seenGameIds = new Set();
for (const platform of platforms) {
  if (!isKebabId(platform.id)) errors.push(`platform id is not kebab-case: ${platform.id}`);
  if (!text(platform.name)) errors.push(`platform ${platform.id} has no name`);
  if (!BROWSER_TRACKS.includes(platform.browser_track)) {
    errors.push(`platform ${platform.id} has invalid browser_track: ${platform.browser_track}`);
  }
  if (
    platform.release_year !== null &&
    (!Number.isInteger(platform.release_year) || platform.release_year < 1900 || platform.release_year > 2026)
  ) {
    errors.push(`platform ${platform.id} has invalid release_year: ${platform.release_year}`);
  }
  if (typeof platform.handheld !== 'boolean') errors.push(`platform ${platform.id} has invalid handheld flag`);
}
for (const genre of genres) {
  if (!isKebabId(genre.id)) errors.push(`genre id is not kebab-case: ${genre.id}`);
}
for (const game of games) {
  if (seenGameIds.has(game.id)) errors.push(`duplicate game id: ${game.id}`);
  seenGameIds.add(game.id);
  validateGame(game);
}
for (const problem of problems) errors.push(problem);

// The Archive deduplicator: the same normalized title/alias on overlapping
// platform sets, or the same launch/source URL on two different games.
const nameOwners = new Map();
for (const game of games) {
  const platformsOfGame = platformSetOf(game);
  for (const name of new Set([game.title, ...array(game.aliases)].map(normalizeName).filter(Boolean))) {
    if (!nameOwners.has(name)) nameOwners.set(name, []);
    nameOwners.get(name).push({ id: game.id, platforms: platformsOfGame });
  }
}
const duplicateGames = [];
for (const [name, owners] of nameOwners) {
  for (let i = 0; i < owners.length; i += 1) {
    for (let j = i + 1; j < owners.length; j += 1) {
      if (owners[i].id === owners[j].id) continue;
      const overlap = [...owners[i].platforms].filter((platform) => owners[j].platforms.has(platform));
      if (overlap.length) {
        duplicateGames.push({
          name,
          games: [owners[i].id, owners[j].id].sort(),
          platforms: overlap.sort(),
        });
      }
    }
  }
}
const urlOwners = new Map();
for (const game of games) {
  for (const [index, port] of array(game.web_ports).entries()) {
    for (const [field, value] of [
      ['launch_url', port.launch_url],
      ['source_url', port.source_url],
    ]) {
      const url = normalizeUrl(value);
      if (!url) continue;
      if (!urlOwners.has(url)) urlOwners.set(url, []);
      urlOwners.get(url).push({ game: game.id, field, index, name: text(port.name) });
    }
  }
}
const duplicateUrls = [];
const sharedLaunchers = [];
for (const [url, entries] of urlOwners) {
  const ids = [...new Set(entries.map((entry) => entry.game))].sort();
  if (ids.length > 1) {
    if (SHARED_LAUNCHERS.has(url)) {
      sharedLaunchers.push({ url, games: ids, entries, exception: SHARED_LAUNCHERS.get(url) });
    } else {
      duplicateUrls.push({ url, games: ids, entries });
    }
  }
}
for (const duplicate of duplicateGames) {
  errors.push(`duplicate game candidate "${duplicate.name}" on ${duplicate.platforms.join('/')}: ${duplicate.games.join(' and ')}`);
}
for (const duplicate of duplicateUrls) {
  errors.push(`the same URL ${duplicate.url} is attached to ${duplicate.games.join(' and ')}`);
}

// Near duplicates are reported only, exactly as the Archive's deduplicator does.
function tokensOf(value) {
  return new Set(normalizeName(value).split(' ').filter(Boolean));
}
function jaccard(a, b) {
  if (!a.size && !b.size) return 1;
  const intersection = [...a].filter((token) => b.has(token)).length;
  return intersection / new Set([...a, ...b]).size;
}
const nearDuplicates = [];
for (let i = 0; i < games.length; i += 1) {
  for (let j = i + 1; j < games.length; j += 1) {
    if (games[i].original_platform !== games[j].original_platform) continue;
    const similarity = jaccard(tokensOf(games[i].title), tokensOf(games[j].title));
    if (similarity >= 0.8) {
      nearDuplicates.push({
        games: [games[i].id, games[j].id],
        titles: [games[i].title, games[j].title],
        platform: games[i].original_platform,
        token_jaccard: Math.round(similarity * 1000) / 1000,
      });
    }
  }
}

const report = {
  checked_at: new Date().toISOString().slice(0, 10),
  checked_at_iso: new Date().toISOString(),
  archive_source: archiveRead.source,
  archive_live: archiveRead.live,
  status: errors.length ? 'FAIL' : 'PASS',
  errors,
  warnings,
  counts: {
    archive_before: { platforms: basePlatforms.length, games: baseGames.length },
    payload: {
      platforms: array(payload.platform_additions).length,
      genres: array(payload.genre_additions).length,
      new_games: array(payload.game_additions).length,
      merges: array(payload.game_merges).length,
    },
    archive_after: {
      platforms: platforms.length,
      genres: genres.length,
      games: games.length,
      web_ports: games.reduce((sum, game) => sum + array(game.web_ports).length, 0),
    },
    merged_existing_games: mergeReports.length,
    new_game_records: newGameIds.length,
  },
  merge_report: mergeReports,
  duplicate_game_candidates: duplicateGames,
  duplicate_url_candidates: duplicateUrls,
  shared_launcher_exceptions: sharedLaunchers,
  near_duplicate_candidates: nearDuplicates.slice(0, 80),
  payload_pruning: {
    dropped_aliases: DROP_ALIASES,
    dropped_duplicate_ports: PORT_CONFLICT_DROP,
    note: 'These two collisions were pruned in the payload so the Archive deduplicator passes without changing an existing game.',
  },
};
await mkdir(join(root, 'docs/inxanity'), { recursive: true });
await writeFile(join(root, 'docs/inxanity/ARCHIVE-VALIDATION.json'), `${JSON.stringify(report, null, 2)}\n`);

const lines = [];
lines.push('# Archive integration validation');
lines.push('');
lines.push(`Archive read from ${archiveRead.source}${archiveRead.live ? ' (live main)' : ' (local fixture fallback)'} on ${report.checked_at}.`);
lines.push('');
lines.push(`**Status: ${report.status}** — ${errors.length} error(s), ${warnings.length} warning(s).`);
lines.push('');
lines.push('## What was checked');
lines.push('');
lines.push('- The Archive catalog was read (games, platforms, genres); the payload was applied in memory only.');
lines.push('- Existing game fields are never overwritten: a merge only appends aliases, web_ports and notes; every other field is compared before and after.');
lines.push('- New game ids, platforms and genres never collide with the Archive.');
lines.push('- Every game passes the Archive\'s own validation rules (id, title, aliases, year, genre vocabulary, original platform, release lines, legal status, arrays, web port fields, PLAYABLE last_verified/test_report, EXTERNAL_ONLY launch URL, NEEDS_ASSETS asset requirements).');
lines.push('- The Archive deduplicator rules run on the merged catalog: same normalized title/alias on overlapping platform sets, and the same launch/source URL on two different games (its WebXash shared launcher exception is allowed).');
lines.push('- The payload is byte-for-byte the same data as the console manifest (`apps/web/game-library/inxanity/catalog.json`).');
lines.push('');
lines.push('## Counts');
lines.push('');
lines.push('| metric | count |');
lines.push('|---|---:|');
lines.push(`| Archive platforms before | ${basePlatforms.length} |`);
lines.push(`| Archive games before | ${baseGames.length} |`);
lines.push(`| Platform additions | ${report.counts.payload.platforms} |`);
lines.push(`| Genre additions | ${report.counts.payload.genres} |`);
lines.push(`| New game records | ${report.counts.payload.new_games} |`);
lines.push(`| Merged existing games | ${report.counts.payload.merges} |`);
lines.push(`| Archive platforms after | ${report.counts.archive_after.platforms} |`);
lines.push(`| Archive genres after | ${report.counts.archive_after.genres} |`);
lines.push(`| Archive games after | ${report.counts.archive_after.games} |`);
lines.push(`| Archive web ports after | ${report.counts.archive_after.web_ports} |`);
lines.push('');
lines.push('## Duplicate checks');
lines.push('');
lines.push(`- Duplicate game candidates: **${duplicateGames.length}**`);
lines.push(`- Duplicate launch/source URL candidates: **${duplicateUrls.length}**`);
lines.push(`- Shared launcher exceptions: **${sharedLaunchers.length}** (${sharedLaunchers.map((one) => `${one.url}: ${one.games.join(' + ')}`).join('; ') || 'none'})`);
lines.push(`- Near-duplicate title candidates reported (not failing): **${nearDuplicates.length}**`);
lines.push('');
if (duplicateGames.length) {
  lines.push('| duplicate name | games | platforms |');
  lines.push('|---|---|---|');
  for (const duplicate of duplicateGames) {
    lines.push(`| ${cell(duplicate.name)} | ${duplicate.games.join(', ')} | ${duplicate.platforms.join(', ')} |`);
  }
  lines.push('');
}
if (duplicateUrls.length) {
  lines.push('| shared URL | games |');
  lines.push('|---|---|');
  for (const duplicate of duplicateUrls) {
    lines.push(`| ${cell(duplicate.url)} | ${duplicate.games.join(', ')} |`);
  }
  lines.push('');
}
if (sharedLaunchers.length) {
  lines.push('| shared launcher URL | games | exception |');
  lines.push('|---|---|---|');
  for (const shared of sharedLaunchers) {
    lines.push(`| ${cell(shared.url)} | ${shared.games.join(', ')} | ${cell(shared.exception)} |`);
  }
  lines.push('');
}
lines.push('## Collisions pruned in the payload');
lines.push('');
for (const [id, aliases] of Object.entries(DROP_ALIASES)) {
  lines.push(`- \`${id}\`: dropped aliases ${aliases.map((one) => `"${one}"`).join(', ')} (they normalize into Metal Gear Solid: Portable Ops aliases on the same PSP platform).`);
}
for (const [id, urls] of Object.entries(PORT_CONFLICT_DROP)) {
  lines.push(`- \`${id}\`: dropped duplicate port ${urls.map((one) => `"${one}"`).join(', ')} (Halo: Combat Evolved owns exenu; the mobile game keeps hcemobile.com).`);
}
lines.push('');
lines.push('## Merge report (existing archive games kept, only ports/aliases added)');
lines.push('');
lines.push('| archive game | INXANITY entry | added aliases | added ports |');
lines.push('|---|---|---:|---:|');
for (const merge of mergeReports) {
  lines.push(`| ${merge.game_id} | ${merge.slug} | ${merge.added_aliases} | ${merge.added_ports} |`);
}
lines.push('');
lines.push('## Errors and warnings');
lines.push('');
if (!errors.length) lines.push('Errors: none.');
else errors.forEach((error) => lines.push(`- ERROR: ${cell(error)}`));
if (!warnings.length) lines.push('');
else warnings.slice(0, 40).forEach((warning) => lines.push(`- warning: ${cell(warning)}`));
lines.push('');
lines.push('## Archive pull request');
lines.push('');
lines.push('Apply `docs/inxanity/ARCHIVE-PAYLOAD.json` to the Archive repository in an independent branch (never on main) and run its own `npm run validate`, `npm run build:catalog` and Playwright workflows. The device clone prompt for the Archive repository was not answered in this session, so this payload and validation report are the ready branch content for that PR.');
lines.push('');

await writeFile(join(root, 'docs/inxanity/ARCHIVE-VALIDATION.md'), `${lines.join('\n')}\n`);
console.log(
  JSON.stringify(
    {
      status: report.status,
      errors: errors.length,
      warnings: warnings.length,
      duplicate_games: duplicateGames.length,
      duplicate_urls: duplicateUrls.length,
      shared_launchers: sharedLaunchers.length,
      archive_games_before: baseGames.length,
      archive_games_after: games.length,
      new_games: newGameIds.length,
      merges: mergeReports.length,
    },
    null,
    2
  )
);
if (errors.length) {
  for (const error of errors.slice(0, 40)) console.error(`ERROR: ${error}`);
  process.exitCode = 1;
}
