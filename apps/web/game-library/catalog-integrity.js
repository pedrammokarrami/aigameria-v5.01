// One catalog, one game.
//
// The server's list can hold the same game under two ids ("dota-2" and "dota2",
// "kingdom-come-deliverance-2" and "-ii", and "-2"): a game repeated is one
// game on every screen. This file finds the game a record stands for once, so
// the stores, the archive rail, the wall search and the coach's room list all
// show one entry for it, whatever id the server used for it.
//
// An edition is not a duplicate: a title that says it is a remake, a remaster,
// a director's cut, a deluxe or a definite edition is another game and stands
// on its own. A bracketed label ("Call of Duty (HQ)") is a label the data
// carried, not an edition, so it is dropped before matching.

import { GAME_PLATFORMS, platformsForGame, knownPlatforms } from './platforms.js';

const EDITION = /\b(remake|remastered?|director'?s cut|deluxe|definitive|complete|enhanced|edition|collection|legacy|goty|game of the year)\b/;

const ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10', xi: '11', xii: '12' };

// The key two records of the same game share: the title without its bracketed
// label, its punctuation and its roman numerals. An edition keeps its own key.
export function identityKey(name) {
  let text = String(name || '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, ' ')
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const words = text.split(' ').map((word) => ROMAN[word] || word);
  text = words.join(' ');
  if (EDITION.test(text)) return `${text} ~edition`;
  return text;
}

// The merged list: the first record of a game is the one kept (its id is the
// one the server already gave first), and every duplicate's id is remembered
// on it, so a link made with either id still finds the game.
export function canonicalGames(games) {
  const list = Array.isArray(games) ? games : [];
  const byKey = new Map();
  const byId = new Map();
  const out = [];
  list.forEach((game) => {
    if (!game) return;
    const id = String(game.game_id || game.id || '').trim();
    if (!id) return;
    const key = identityKey(game.name || game.title || id) || id;
    const already = byKey.get(key);
    if (already) {
      if (!already.aliases.includes(id)) already.aliases.push(id);
      byId.set(id, already);
      return;
    }
    const one = {
      ...game,
      game_id: id,
      id,
      name: String(game.name || game.title || id),
      aliases: [id],
    };
    byKey.set(key, one);
    byId.set(id, one);
    out.push(one);
  });
  return { games: out, byId, byKey };
}

// What is wrong with a list, as sentences a test can fail on. A clean list
// gives none.
export function catalogProblems(games) {
  const problems = [];
  const tokens = new Set(knownPlatforms());
  const list = Array.isArray(games) ? games : [];
  const seenIds = new Set();
  const seenKeys = new Map();

  list.forEach((game) => {
    const id = String((game && (game.game_id || game.id)) || '');
    const name = String((game && (game.name || game.title)) || '');
    if (!id) problems.push('a game has no id');
    if (seenIds.has(id)) problems.push(`${id} is listed twice`);
    seenIds.add(id);

    const key = identityKey(name || id);
    if (seenKeys.has(key)) problems.push(`"${name}" (${id}) repeats ${seenKeys.get(key)}`);
    else seenKeys.set(key, id);

    const platforms = platformsForGame(id, game && game.platforms);
    if (!platforms.length) problems.push(`${id} is on no platform`);
    platforms.forEach((one) => {
      if (!tokens.has(one)) problems.push(`${id} names an unknown platform "${one}"`);
    });
    if (platforms.length === 9 && platforms.every((one) => ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'].includes(one))) {
      problems.push(`${id} is on every platform there is`);
    }
  });

  // The one that was reported by a real visitor: a PlayStation game in the
  // Xbox 360 store.
  const bloodborne = list.find((game) => String(game && (game.game_id || game.id)) === 'bloodborne');
  if (bloodborne && platformsForGame('bloodborne', bloodborne.platforms).includes('xbox360')) {
    problems.push('Bloodborne is in the Xbox 360 store');
  }
  return problems;
}

export { GAME_PLATFORMS };
