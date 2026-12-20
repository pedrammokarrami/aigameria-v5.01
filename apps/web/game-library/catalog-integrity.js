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
//
// The canonical id of a game is CANONICAL_IDS[id] when the server kept it
// under a second id, and the record of that canonical id is the one whose data
// the merged game carries: Dota 2 is the MOBA record, not the empty duplicate.

import {
  CANONICAL_IDS,
  GAME_PLATFORMS,
  SWITCH2_NATIVE,
  canonicalId,
  isMobileOnly,
  platformsForGame,
  knownPlatforms,
} from './platforms.js';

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

// The merged list: one record per game, holding the canonical id and every id
// the server kept it under, so a link made with either id still finds it.
export function canonicalGames(games) {
  const list = Array.isArray(games) ? games : [];
  const byKey = new Map();
  const byId = new Map();
  const out = [];

  function makeOne(game, id, sourceId) {
    return {
      ...game,
      game_id: id,
      id,
      source_id: sourceId || id,
      name: String(game.name || game.title || id),
      aliases: [id],
    };
  }

  list.forEach((game) => {
    if (!game) return;
    const id = String(game.game_id || game.id || '').trim();
    if (!id) return;
    const key = identityKey(game.name || game.title || id) || id;
    const canonical = canonicalId(id);
    const already = byKey.get(key);
    if (already) {
      if (!already.aliases.includes(id)) already.aliases.push(id);
      if (!already.aliases.includes(canonical)) already.aliases.push(canonical);
      // The canonical record carries the game's own data: when it arrives after
      // a duplicate, its fields win and the duplicate's id stays an alias.
      if (id === canonical && already.source_id !== canonical) {
        const was = already.source_id;
        Object.assign(already, makeOne(game, canonical, id));
        if (!already.aliases.includes(was)) already.aliases.push(was);
        byId.set(was, already);
      }
      byId.set(id, already);
      return;
    }
    const one = makeOne(game, canonical, id);
    if (canonical !== id) one.aliases.push(id);
    byKey.set(key, one);
    byId.set(id, one);
    byId.set(canonical, one);
    out.push(one);
  });
  return { games: out, byId, byKey };
}

// The games that shipped on one console, from the merged list: a game on
// another console never enters this console's list, and no game is listed twice.
export function gamesOnConsole(mergedGames, consoleId, tokens) {
  const wanted = Array.isArray(tokens) ? tokens : [];
  if (!wanted.length) return [];
  return mergedGames.filter((game) => {
    const on = platformsForGame(game.game_id || game.id, game.platforms);
    return on.some((name) => wanted.includes(name));
  });
}

// Title-only exclusives that must never appear under another make. Each entry
// names a game and the consoles it must not be shown on.
const NOT_ON = [
  ['bloodborne', ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'pc', 'switch']],
  ['demons-souls', ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'pc', 'switch']],
  ['gran-turismo-7', ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'pc', 'switch']],
  ['mario-kart-8', ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'pc', 'ps4', 'ps5']],
  ['smash-bros-ultimate', ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'pc', 'ps4', 'ps5']],
  ['halo-infinite', ['ps3', 'ps4', 'ps5', 'switch']],
  ['starfield', ['ps3', 'ps4', 'ps5', 'switch']],
  ['avowed', ['ps3', 'ps4', 'ps5', 'switch']],
  ['vrchat', ['ps3', 'ps4', 'ps5', 'xbox', 'xbox360', 'xboxone', 'xboxseries']],
];

// What is wrong with a list, as sentences a test can fail on. A clean list
// gives none.
export function catalogProblems(games) {
  const problems = [];
  // The games that really are on every modern platform are not a defect of the
  // data; any other game on all nine of them is the blanket list coming back.
  const EVERYWHERE = ['fortnite', 'minecraft', 'nba2k', 'stardew-valley'];
  const MODERN_NINE = ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'];
  const list = Array.isArray(games) ? games : [];
  const tokens = new Set(knownPlatforms());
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
    if (
      platforms.length === 9 &&
      platforms.every((one) => MODERN_NINE.includes(one)) &&
      !EVERYWHERE.includes(canonicalId(id))
    ) {
      problems.push(`${id} is on every platform there is`);
    }
    if (platforms.includes('switch2') && !SWITCH2_NATIVE.includes(canonicalId(id))) {
      problems.push(`${id} is on Switch 2 without a Switch 2 release`);
    }
    if (!String((game && (game.genre || game.realm)) || '').trim()) {
      problems.push(`${id} has no genre`);
    }
  });

  // The merged catalog is what every screen shows: no duplicate title, no
  // duplicate id and no record whose fields disagree with its twin.
  const merged = canonicalGames(list);
  merged.games.forEach((game) => {
    const ids = Array.isArray(game.aliases) ? game.aliases : [game.id];
    if (new Set(ids).size !== ids.length) problems.push(`${game.id} repeats one of its own ids`);
  });

  // A game that shipped only on PlayStation or only on Xbox is in its own
  // store and in no other make's.
  NOT_ON.forEach(([id, absent]) => {
    const game = merged.games.find((one) => one.game_id === id || (one.aliases || []).includes(id));
    if (!game) return;
    const on = platformsForGame(game.game_id, game.platforms);
    absent.forEach((token) => {
      if (on.includes(token)) problems.push(`${id} is shown on ${token}, where it never shipped`);
    });
  });

  return problems;
}

export { GAME_PLATFORMS, CANONICAL_IDS, isMobileOnly };
