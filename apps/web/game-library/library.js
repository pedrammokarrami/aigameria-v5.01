// The local game library: games per platform, search and recently played.
// The data is game-library/games.json, imported as a module, so nothing
// here reaches the network.

import gameData from './games.json' with { type: 'json' };

const RECENT_PREFIX = 'aigameria.console.recent.';
const PLAYED_PREFIX = 'aigameria.console.played.';

let cached = null;

export async function loadGames() {
  if (cached) return cached;
  cached = gameData.platforms || {};
  return cached;
}

// Games belong to exactly one platform; a library never mixes platforms.
export async function gamesFor(platform) {
  const platforms = await loadGames();
  const list = platforms[platform];
  return Array.isArray(list) ? list.slice() : [];
}

export async function gameById(platform, gameId) {
  const games = await gamesFor(platform);
  return games.find((game) => game.id === gameId) || null;
}

export function searchGames(games, query) {
  const needle = String(query || '').trim().toLowerCase();
  if (!needle) return games.slice();
  return games.filter((game) =>
    [game.title, game.genre, game.developer, game.publisher]
      .join(' ')
      .toLowerCase()
      .includes(needle)
  );
}

export function recentIds(platform) {
  try {
    const raw = localStorage.getItem(RECENT_PREFIX + platform);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

export function rememberPlayed(platform, gameId) {
  const next = [gameId, ...recentIds(platform).filter((id) => id !== gameId)].slice(0, 8);
  try {
    localStorage.setItem(RECENT_PREFIX + platform, JSON.stringify(next));
  } catch (error) {
    /* private mode: the recent shelf simply stays empty */
  }
  try {
    const raw = localStorage.getItem(PLAYED_PREFIX + platform);
    const parsed = raw ? JSON.parse(raw) : {};
    const times = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    times[gameId] = Date.now();
    localStorage.setItem(PLAYED_PREFIX + platform, JSON.stringify(times));
  } catch (error) {
    /* private mode: the play date is simply not remembered */
  }
  return next;
}

export function playedAt(platform, gameId) {
  try {
    const raw = localStorage.getItem(PLAYED_PREFIX + platform);
    const parsed = raw ? JSON.parse(raw) : null;
    const value = parsed && typeof parsed === 'object' ? parsed[gameId] : null;
    return typeof value === 'number' && value > 0 ? value : 0;
  } catch (error) {
    return 0;
  }
}

export function recentGames(platform, games) {
  return recentIds(platform)
    .map((id) => games.find((game) => game.id === id))
    .filter(Boolean);
}
