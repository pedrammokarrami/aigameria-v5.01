/**
 * Games for the Game Sub step, read from the Aigameria server.
 *
 * The list is the Aigameria site's own archive (`GET /api/v1/games`, the same
 * list the hub and the console stores read), so no game title is kept here. A
 * server that does not answer is reported as an error, never filled in from a
 * list hard-coded in this file.
 */
const GAMES_URL = '/api/v1/games';

export const slug = (title) =>
  String(title ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** One game of the archive as the Game step lists it: its id and its title. */
function row(game) {
  const title = String(game?.name ?? game?.title ?? '').trim();
  const id = String(game?.game_id ?? game?.id ?? slug(title)).trim();
  if (!id || !title) return null;
  return { id, title };
}

/**
 * Reads every game the Aigameria server keeps. Returns `{ ok, games, total,
 * error }`: with no server answer the error says so and the list stays empty.
 */
export async function loadGames(fetchImpl = fetch) {
  try {
    const answer = await fetchImpl(GAMES_URL, { headers: { accept: 'application/json' } });
    if (!answer.ok) return { ok: false, games: [], total: 0, error: 'status' };
    const body = await answer.json();
    const rows = (body && body.data && body.data.games) || (body && body.games) || null;
    if (!Array.isArray(rows)) return { ok: false, games: [], total: 0, error: 'shape' };
    const games = rows.map(row).filter(Boolean);
    const total = Number(body?.data?.count ?? body?.count ?? games.length) || games.length;
    return { ok: true, games, total, error: null };
  } catch (error) {
    return { ok: false, games: [], total: 0, error: 'network' };
  }
}
