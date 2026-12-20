// The archive catalog's own rules, checked against the archive's answer and
// used by the screens that merge it: a game is one game even when the archive
// lists it under two ids, a console's store shows only the games the archive
// says shipped on that console's platform, and a playable claim is only made
// for a port the archive probed (PLAYABLE / PARTIALLY_PLAYABLE) with a launch
// URL. Nothing here holds a list of games or platforms of its own.

import { gamePlatforms } from './archive-source.js';
import { archivePlatformsOf } from './platforms.js';

const STATUSES = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'UNVERIFIED',
  'BROKEN',
  'UNAVAILABLE',
];

export function identityKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// One record per game: the archive's first record of a title is kept and every
// id the archive gave it stays an alias, so a link made with either id finds
// the game. A record with no title falls back to its id.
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
    const one = { ...game, game_id: id, id, aliases: [id] };
    byKey.set(key, one);
    byId.set(id, one);
    out.push(one);
  });
  return { games: out, byId, byKey };
}

// The games of one console, from the archive's own release lines: a game on
// another console never enters this console's list, and a game on several
// consoles is listed once in each of them.
export function gamesOnConsole(games, entry) {
  const wanted = archivePlatformsOf(entry);
  if (!wanted.length) return [];
  return (Array.isArray(games) ? games : []).filter((game) =>
    gamePlatforms(game).some((id) => wanted.includes(id))
  );
}

// What is wrong with the archive's answer, as sentences a test can fail on. A
// clean catalog gives none.
export function catalogProblems(archive) {
  const problems = [];
  if (!archive || archive.error) {
    problems.push(`the archive could not be read: ${archive && archive.error}`);
    return problems;
  }
  const platforms = new Set(archive.platforms.map((one) => one.id));
  if (!platforms.size) problems.push('the archive names no platforms');
  const seen = new Set();
  archive.games.forEach((game) => {
    const id = String(game.id || '');
    if (!id) problems.push('a game has no id');
    if (seen.has(id)) problems.push(`${id} is listed twice`);
    seen.add(id);
    if (!String(game.title || '').trim()) problems.push(`${id} has no title`);
    if (!game.genre.length) problems.push(`${id} has no genre`);
    const on = gamePlatforms(game);
    if (!on.length) problems.push(`${id} names no platform`);
    on.forEach((platform) => {
      if (!platforms.has(platform)) problems.push(`${id} names platform ${platform}, which the archive does not list`);
    });
    if (!String(game.original_platform || '').trim()) problems.push(`${id} has no original platform`);
    (game.web_ports || []).forEach((port) => {
      const status = String(port.verification_status || '').toUpperCase();
      if (!STATUSES.includes(status)) problems.push(`${id} has a port with status ${status || '(none)'}`);
      if ((status === 'PLAYABLE' || status === 'PARTIALLY_PLAYABLE') && !String(port.launch_url || '').trim()) {
        problems.push(`${id} claims ${status} with no launch URL`);
      }
      if (status === 'PLAYABLE' && !String(port.last_verified || '').trim()) {
        problems.push(`${id} claims PLAYABLE with no verification date`);
      }
      if (status === 'PLAYABLE' && !String(port.test_report || '').trim()) {
        problems.push(`${id} claims PLAYABLE with no test report`);
      }
      if (status === 'EXTERNAL_ONLY' && !String(port.launch_url || '').trim()) {
        problems.push(`${id} is EXTERNAL_ONLY with no launch URL`);
      }
      if (status === 'NEEDS_ASSETS' && !(port.asset_requirements || []).length) {
        problems.push(`${id} is NEEDS_ASSETS with no asset requirement listed`);
      }
    });
  });
  return problems;
}
