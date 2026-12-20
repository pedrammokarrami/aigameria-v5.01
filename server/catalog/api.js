// The unified catalog API handler: the Console TV catalog (snapshot) and the
// coaching layer (unified identities with their topics) from one place.
//
// Routes:
//   GET /api/catalog/archive   the validated archive snapshot (ETag / 304,
//                              503 when no snapshot exists yet)
//   GET /api/catalog/health    snapshot age, staleness and last sync error
//   GET /api/coach/games       the games that carry coaching topics
//   GET /api/game/:id          one game joined by unified identity: a legacy
//                              id, an alias, an archive id or an identity id
//
// A non-playable archive game is never answered as playable: playable is true
// only for a probed PLAYABLE / PARTIALLY_PLAYABLE port with a launch URL.

import { archivePlayable, coachingGames, unifiedGame } from './identity.js';

function jsonHeaders(extra = {}) {
  return {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    ...extra,
  };
}

function json(status, body, extra = {}) {
  return {
    status,
    headers: jsonHeaders({ 'cache-control': 'no-store', ...extra }),
    body,
  };
}

export function createCatalogApi(options = {}) {
  const store = options.store;
  const identities = options.identities;
  if (!store) throw new Error('createCatalogApi needs a snapshot store');
  if (!identities) throw new Error('createCatalogApi needs identities');
  const games = Array.isArray(options.archiveGames) ? options.archiveGames : [];
  const archiveById = new Map(games.map((game) => [String((game && game.id) || ''), game]));

  async function handle(request = {}) {
    const method = String(request.method || 'GET').toUpperCase();
    const url = new URL(String(request.url || '/'), 'http://localhost');
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const headers = {};
    for (const [key, value] of Object.entries(request.headers || {})) {
      headers[String(key).toLowerCase()] = value;
    }
    if (method !== 'GET' && method !== 'HEAD') {
      return json(405, { success: false, error: 'method not allowed' }, { allow: 'GET, HEAD' });
    }

    if (path === '/api/catalog/archive') {
      return store.archiveResponse({ ifNoneMatch: headers['if-none-match'] });
    }

    if (path === '/api/catalog/health') {
      const health = await store.health();
      const counts = identities.report.counts;
      const body = {
        schema: 'aigameria.catalog-health/1',
        ok: health.ok,
        status: health.status,
        snapshot: health.snapshot,
        lastSyncAt: health.lastSyncAt,
        lastAttemptAt: health.lastAttemptAt,
        lastError: health.lastError,
        rejected: health.rejected,
        kept: health.kept,
        identities: {
          count: identities.list.length,
          archive: counts.archive_identities,
          legacy: counts.legacy_identities,
          coaching_games: counts.coaching_games,
          archive_links: counts.archive_links,
          conflicts: identities.report.conflicts.length,
          topic_rows: counts.topic_rows,
          combo_rows: counts.combo_rows,
        },
        now: health.now,
      };
      return {
        status: health.ok ? 200 : 503,
        headers: jsonHeaders({ 'cache-control': 'no-store' }),
        body,
      };
    }

    if (path === '/api/coach/games') {
      const list = coachingGames(identities).map((game) => ({
        ...game,
        in_archive: Boolean(game.archive_game_id),
      }));
      return json(200, {
        schema: 'aigameria.coach-games/1',
        success: true,
        count: list.length,
        games: list,
      });
    }

    if (path.startsWith('/api/game/')) {
      let id = '';
      try {
        id = decodeURIComponent(path.slice('/api/game/'.length));
      } catch {
        id = '';
      }
      id = id.trim();
      if (!id) return json(400, { success: false, error: 'a game id is required' });
      const one = unifiedGame(identities, id);
      if (!one) return json(404, { success: false, error: `no game matches ${id}` });
      const game = one.identity.archive_game_id
        ? archiveById.get(one.identity.archive_game_id) || null
        : null;
      return json(200, {
        schema: one.schema,
        success: true,
        ...one,
        archive: game,
        playable: archivePlayable(game),
      });
    }

    return json(404, { success: false, error: 'not found' });
  }

  return { handle };
}
