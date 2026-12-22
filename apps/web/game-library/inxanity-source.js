// The INXANITY Games source for Console TV: the saved catalog of the INXANITY
// acquisition (apps/web/game-library/inxanity/catalog.json) merged into the
// AIGAMERIA HTML5 Game Archive answer at runtime.
//
// The archive stays the one source of truth (archive-source.js): the existing
// 48 archive games and 38 platforms are kept, the 22 matched games only gain
// the INXANITY source ports and aliases, and the 284 new games become new
// archive records. Nothing here invents a game, a platform or a playable
// claim: a port is PLAYABLE here only when the evidence file records a real
// Chromium probe that passed for that exact URL.
//
// Every console screen reads through archive-source.js's loadArchive(), so the
// wall, the stores, search, the details card, History and Favourites all see
// the same merged answer.

import catalog from './inxanity/catalog.json' with { type: 'json' };
import evidence from './inxanity/evidence.json' with { type: 'json' };
import { MANIFEST_SCHEMA, applyEvidenceToPort, evidenceFor } from './inxanity/catalog-core.js';

export const INXANITY_MANIFEST = catalog;
export const INXANITY_EVIDENCE = evidence;
export const INXANITY_COUNTS = catalog.counts;
export const INXANITY_SOURCE_URL = catalog.source ? catalog.source.url : '';

let mergedCache = null;
const PLAYABLE_STATUSES = ['PLAYABLE', 'PARTIALLY_PLAYABLE'];

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}
function array(value) {
  return Array.isArray(value) ? value : [];
}
function unique(values) {
  return Array.from(new Set(values.filter(Boolean)));
}
function portKey(port) {
  return [text(port && port.launch_url), text(port && port.source_url), text(port && port.name)]
    .filter(Boolean)
    .join('|');
}
function portUrls(port) {
  return [text(port && port.launch_url), text(port && port.source_url)].filter(Boolean);
}
function copyPort(port, gameId, evidenceFile, at) {
  return applyEvidenceToPort({ ...port }, gameId, evidenceFile, at);
}
function mergePorts(existing, incoming, gameId, evidenceFile, at) {
  const out = array(existing).map((port) => ({ ...port }));
  const seen = new Set(out.map(portKey));
  const seenUrls = new Set(out.flatMap(portUrls));
  for (const port of array(incoming)) {
    const key = portKey(port);
    const urls = portUrls(port);
    if (seen.has(key) || (urls.length && urls.every((url) => seenUrls.has(url)))) continue;
    const copy = copyPort(port, gameId, evidenceFile, at);
    out.push(copy);
    seen.add(key);
    urls.forEach((url) => seenUrls.add(url));
  }
  return out;
}
function mergeAliases(existing, incoming) {
  const out = array(existing).slice();
  const seen = new Set(out.map((one) => text(one).toLowerCase()));
  for (const alias of array(incoming)) {
    const one = text(alias);
    if (!one || seen.has(one.toLowerCase())) continue;
    out.push(one);
    seen.add(one.toLowerCase());
  }
  return out;
}
function hasEvidence(evidenceFile, gameId) {
  return Boolean(evidenceFor(evidenceFile, gameId));
}
function withEvidenceOnGame(game, evidenceFile, at) {
  if (!hasEvidence(evidenceFile, game.id)) return game;
  const webPorts = array(game.web_ports).map((port) =>
    applyEvidenceToPort({ ...port }, game.id, evidenceFile, at)
  );
  return { ...game, web_ports: webPorts };
}
function platformStats(platform, games) {
  const onPlatform = games.filter((game) => {
    const releases = array(game.platform_releases).map((one) => text(one && one.platform));
    if (releases.includes(platform.id)) return true;
    return text(game.original_platform) === platform.id;
  });
  const ports = onPlatform.flatMap((game) => array(game.web_ports));
  const stats = {
    ...(platform.stats || {}),
    id: platform.id,
    name: platform.name,
    family: platform.family,
    release_year: platform.release_year,
    browser_track: platform.browser_track,
    game_count: onPlatform.length,
    web_port_count: ports.length,
    browser_playable_games: onPlatform.filter((game) =>
      array(game.web_ports).some((port) => port.verification_status === 'PLAYABLE')
    ).length,
    browser_playable_web_ports: ports.filter((port) => port.verification_status === 'PLAYABLE').length,
    browser_partial_games: onPlatform.filter((game) =>
      array(game.web_ports).some((port) => port.verification_status === 'PARTIALLY_PLAYABLE')
    ).length,
    browser_partial_web_ports: ports.filter((port) => port.verification_status === 'PARTIALLY_PLAYABLE')
      .length,
  };
  return { ...platform, stats };
}

// One archive answer with the INXANITY catalog merged in. A failed archive
// read stays a failed read; the archive object it was given is never mutated.
export function mergeInxanity(archive) {
  if (!archive || archive.error) return archive;
  if (!catalog || catalog.schema_version !== MANIFEST_SCHEMA) return archive;
  if (!array(catalog.games).length && !array(catalog.merges).length) return archive;
  if (mergedCache && mergedCache.from === archive) return mergedCache.merged;

  const at = text(catalog.generated_at);
  const evidenceFile = evidence && evidence.games ? evidence : null;
  const platforms = array(archive.platforms).map((platform) => ({ ...platform }));
  const platformIds = new Set(platforms.map((platform) => text(platform.id)));
  for (const platform of array(catalog.platforms)) {
    const id = text(platform && platform.id);
    if (!id || platformIds.has(id)) continue;
    platforms.push({ ...platform });
    platformIds.add(id);
  }

  const games = [];
  const byId = new Map();
  for (const game of array(archive.games)) {
    const copy = withEvidenceOnGame({ ...game }, evidenceFile, at);
    games.push(copy);
    byId.set(text(copy.id), copy);
  }

  // The matched existing archive games keep their own record and gain only
  // the INXANITY source ports and aliases, with the probe evidence applied.
  for (const merge of array(catalog.merges)) {
    const gameId = text(merge && merge.game_id);
    const existing = byId.get(gameId);
    if (!existing) continue;
    const next = {
      ...existing,
      aliases: mergeAliases(existing.aliases, merge.aliases),
      web_ports: mergePorts(existing.web_ports, merge.web_ports, gameId, evidenceFile, at),
      notes: unique([...array(existing.notes), ...array(merge.notes)]),
    };
    const index = games.findIndex((game) => text(game.id) === gameId);
    if (index >= 0) games[index] = next;
    byId.set(gameId, next);
  }

  // The new INXANITY games are new archive records. A game id the archive
  // snapshot already carries (a later archive import) gets the same local
  // merge instead of a duplicate record.
  for (const game of array(catalog.games)) {
    const id = text(game && game.id);
    if (!id) continue;
    const existing = byId.get(id);
    if (existing) {
      const next = {
        ...existing,
        aliases: mergeAliases(existing.aliases, game.aliases),
        web_ports: mergePorts(existing.web_ports, game.web_ports, id, evidenceFile, at),
        notes: unique([...array(existing.notes), ...array(game.notes)]),
      };
      const index = games.findIndex((one) => text(one.id) === id);
      if (index >= 0) games[index] = next;
      byId.set(id, next);
      continue;
    }
    const copy = {
      ...game,
      web_ports: array(game.web_ports).map((port) =>
        copyPort(port, id, evidenceFile, at)
      ),
    };
    games.push(copy);
    byId.set(id, copy);
  }

  const catalogPlatformIds = new Set(array(catalog.platforms).map((platform) => text(platform.id)));
  const withStats = platforms.map((platform) =>
    catalogPlatformIds.has(text(platform.id)) ? platformStats(platform, games) : platform
  );
  const platformsById = new Map(withStats.map((platform) => [text(platform.id), platform]));
  const gamesById = new Map(games.map((game) => [text(game.id), game]));
  const playableIds = new Set(
    games
      .filter((game) =>
        array(game.web_ports).some((port) =>
          PLAYABLE_STATUSES.includes(text(port && port.verification_status).toUpperCase())
        )
      )
      .map((game) => text(game.id))
  );
  const genreSet = new Set(array(archive.genres).map(text).filter(Boolean));
  for (const genre of array(catalog.genres)) {
    if (text(genre && genre.id)) genreSet.add(text(genre.id));
  }
  games.forEach((game) => array(game.genre).forEach((genre) => text(genre) && genreSet.add(text(genre))));

  const merged = {
    ...archive,
    platforms: withStats,
    platformsById,
    games,
    gamesById,
    playableIds,
    genres: Array.from(genreSet).sort(),
    totalGames: games.length,
    totalPorts: games.reduce((sum, game) => sum + array(game.web_ports).length, 0),
    inxanity: {
      schema_version: catalog.schema_version,
      source: catalog.source,
      new_games: array(catalog.games).length,
      merged_games: array(catalog.merges).length,
      platform_additions: array(catalog.platforms).length,
      genre_additions: array(catalog.genres).length,
      evidence_tested: evidence && evidence.summary ? evidence.summary.tested : 0,
      evidence_playable: evidence && evidence.summary
        ? Number(evidence.summary.playable || 0) + Number(evidence.summary.partially_playable || 0)
        : 0,
    },
  };
  mergedCache = { from: archive, merged };
  return merged;
}

export function inxanityManifest() {
  return catalog;
}

export function inxanityEvidence() {
  return evidence;
}
