// The game catalog adapter: the one place the platform stores read their
// games from. It answers a console's games with the fields a store shows,
// picks the platform's store and its name, and replaces the local catalog
// with a server provider later without touching any store's own layout.

import { gamesFor } from './library.js';
import { coverFor } from './cover-art.js';

const STORE_BY_BRAND = {
  sony: 'playstation',
  xbox: 'xbox',
  nintendo: 'nintendo',
  steam: 'steam',
  pc: 'steam',
  sega: 'sega',
  atari: 'sega',
  other: 'sega',
};

const STORE_NAMES = {
  playstation: 'PlayStation Store',
  xbox: 'Xbox Store',
  nintendo: 'Nintendo eShop',
  steam: 'Steam Store',
  sega: 'SEGA Legacy Catalog',
};

export function storeKindFor(entry) {
  return STORE_BY_BRAND[entry && entry.brand] || 'sega';
}

export function storeNameFor(entry) {
  return STORE_NAMES[storeKindFor(entry)];
}

// A console's catalog as its store reads it. An explicit games array is
// used as it is (an empty one is an honest empty store); with none given
// the platform's games are read from the local catalog.
export async function loadStore(entry, provider = {}) {
  const given = Array.isArray(provider.games);
  let games = given ? provider.games.slice() : [];
  if (!given) {
    try {
      games = await gamesFor(entry.id);
    } catch (error) {
      games = [];
    }
  }
  const covers = provider.covers instanceof Map
    ? provider.covers
    : new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const categories = [];
  games.forEach((game) => {
    if (game.genre && !categories.includes(game.genre)) categories.push(game.genre);
  });
  const featured = games
    .slice()
    .sort((a, b) => (b.year || 0) - (a.year || 0))
    .slice(0, 4);
  return {
    entry,
    kind: storeKindFor(entry),
    name: storeNameFor(entry),
    games,
    covers,
    categories,
    featured,
    empty: games.length === 0,
  };
}
