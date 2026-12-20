// The console and games catalog: every rule the walls, the stores, the search
// and the details rely on, checked against the live server's own answer (the
// fixture downloaded from /api/v1/games) and the 53 consoles of the wall.
//
// Run with: node --test tests/console-catalog.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_IDS,
  CONSOLE_PLATFORMS,
  GAME_PLATFORMS,
  MOBILE_GROUP,
  SWITCH2_NATIVE,
  canonicalId,
  consolesForGame,
  isMobileOnly,
  knownPlatforms,
  platformsForGame,
  platformsOf,
} from '../apps/web/game-library/platforms.js';
import { canonicalGames, catalogProblems, gamesOnConsole, identityKey } from '../apps/web/game-library/catalog-integrity.js';
import { genreLabel } from '../apps/web/game-library/genres.js';
import { brandTitleFor, storeKindFor, storeNameFor } from '../apps/web/game-library/store-adapter.js';
import { MAKERS, makerOfConsole, makersFor } from '../apps/web/console-catalog/makers.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const web = join(root, 'apps/web');
const catalog = JSON.parse(readFileSync(join(web, 'console-catalog/catalog.json'), 'utf8'));
// A console entry as the wall reads it: its family gives it its brand, side
// and accent (console-catalog/catalog.js does the same join).
const familyById = new Map(catalog.families.map((family) => [family.id, family]));
catalog.consoles = catalog.consoles.map((entry) => {
  const family = familyById.get(entry.family) || {};
  return { ...entry, brand: family.brand || 'other', accent: family.accent || '#8fdcff', side: family.side || 'right' };
});
const live = JSON.parse(readFileSync(join(root, 'tests/fixtures/games-api.json'), 'utf8'));
const serverGames = live.data.games;
const merged = canonicalGames(serverGames).games;
const byId = new Map(merged.map((game) => [game.game_id, game]));

// A game's platforms through the one table, as every store filters.
function platformsOfGame(game) {
  return platformsForGame(game.game_id, game.platforms);
}

// Every console's store list, from the merged server catalog.
const storeOf = new Map(
  catalog.consoles.map((entry) => [entry.id, gamesOnConsole(merged, entry.id, platformsOf(entry))])
);

test('every console store is reported, with its count and why it is empty', (t) => {
  const service = [];
  for (const entry of catalog.consoles) {
    const games = storeOf.get(entry.id) || [];
    const reason = games.length ? '' : `no ${entry.name} games are on the AIGAMERIA server yet`;
    service.push({ id: entry.id, name: entry.name, store: storeNameFor(entry), games: games.length, reason });
    t.diagnostic(`${entry.id.padEnd(14)} ${String(games.length).padStart(3)}  ${storeNameFor(entry)}${reason ? ` — ${reason}` : ''}`);
  }
  assert.equal(service.length, 53);
  const empty = service.filter((one) => one.games === 0);
  t.diagnostic(`consoles with games: ${53 - empty.length}, empty: ${empty.length}`);
  for (const one of service) {
    if (one.games > 0) assert.equal(one.reason, '');
    else assert.ok(one.reason.includes('server'));
  }
});

test('the wall holds 53 consoles and each one has its own platform tokens', () => {
  assert.equal(catalog.consoles.length, 53);
  const ids = catalog.consoles.map((entry) => entry.id).sort();
  assert.deepEqual(Object.keys(CONSOLE_PLATFORMS).sort(), ids, 'every console has its own tokens and no other');
  for (const entry of catalog.consoles) {
    const tokens = CONSOLE_PLATFORMS[entry.id];
    assert.ok(Array.isArray(tokens) && tokens.length > 0, `${entry.id} has tokens`);
    tokens.forEach((token) => assert.ok(knownPlatforms().includes(token), `${entry.id} names a real token`));
  }
  assert.deepEqual(CONSOLE_PLATFORMS.xbox, ['xbox']);
  assert.deepEqual(CONSOLE_PLATFORMS.xbox360, ['xbox360']);
  assert.deepEqual(CONSOLE_PLATFORMS.xboxone, ['xboxone']);
  assert.deepEqual(CONSOLE_PLATFORMS.xboxseries, ['xboxseries']);
  assert.deepEqual(CONSOLE_PLATFORMS.switch, ['switch']);
  assert.deepEqual(CONSOLE_PLATFORMS.switch2, ['switch2']);
  assert.deepEqual(platformsOf(MOBILE_GROUP), ['ios', 'android']);
});

test('one game is one game: the live 200 rows merge to 194, with every id kept', () => {
  assert.equal(serverGames.length, 200);
  assert.equal(merged.length, 194);
  const keys = new Set(merged.map((game) => identityKey(game.name)));
  assert.equal(keys.size, merged.length, 'no title is listed twice');
  assert.deepEqual(
    merged.map((game) => game.game_id).sort(),
    merged.map((game) => game.game_id).filter((id, i, all) => all.indexOf(id) === i).sort()
  );
  const dota = byId.get('dota2');
  assert.ok(dota, 'dota2 is the canonical record');
  assert.deepEqual(dota.aliases.sort(), ['dota-2', 'dota2']);
  assert.equal(dota.genre, 'moba', 'Dota 2 keeps its own genre');
  assert.equal(dota.realm, 'strategy', 'Dota 2 keeps its own realm');
  const kcd = byId.get('kingdom-come-deliverance-2');
  assert.ok(kcd.aliases.includes('kingdom-come-2'));
  assert.ok(kcd.aliases.includes('kingdom-come-deliverance-ii'));
});

test('every live game has its own platforms, from the one table', () => {
  for (const game of merged) {
    assert.ok(GAME_PLATFORMS[game.game_id], `${game.game_id} has an entry in the platform table`);
    const tokens = platformsOfGame(game);
    assert.ok(tokens.length > 0, `${game.game_id} is on a platform`);
    tokens.forEach((token) => assert.ok(knownPlatforms().includes(token), `${game.game_id}: unknown token ${token}`));
  }
  // No game claims to be on every modern platform, except the four that
  // really shipped on all nine.
  const everywhere = ['fortnite', 'minecraft', 'nba2k', 'stardew-valley'];
  const MODERN_NINE = ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'];
  merged.forEach((game) => {
    const on = platformsOfGame(game);
    const allNine = on.length === MODERN_NINE.length && MODERN_NINE.every((token) => on.includes(token));
    if (allNine && everywhere.includes(game.game_id) === false) {
      assert.fail(`${game.game_id} claims to be on nine platforms it did not ship on`);
    }
  });
});

test('the catalog reports no integrity problem', () => {
  assert.deepEqual(catalogProblems(merged), []);
});

test('a platform-exclusive game is in its own console and in no other', () => {
  assert.deepEqual(platformsForGame('bloodborne'), ['ps4']);
  assert.deepEqual(consolesForGame('bloodborne'), ['ps4']);
  assert.deepEqual(platformsForGame('gran-turismo-7'), ['ps4', 'ps5']);
  assert.ok(!consolesForGame('gran-turismo-7').some((id) => ['pcdesktop', 'steam', 'xbox', 'xboxone', 'xboxseries'].includes(id)));
  assert.deepEqual(platformsForGame('mario-kart-8'), ['switch']);
  assert.deepEqual(consolesForGame('mario-kart-8'), ['switch']);
  assert.deepEqual(platformsForGame('smash-bros-ultimate'), ['switch']);
  for (const id of ['halo-infinite', 'starfield', 'avowed']) {
    assert.ok(!platformsForGame(id).includes('ps5'), `${id} is not on PS5`);
    assert.ok(platformsForGame(id).includes('xboxseries'), `${id} is on Xbox Series`);
  }
  assert.ok(!platformsForGame('vrchat').includes('ps5'), 'VRChat is not on PS5');
  assert.ok(!platformsForGame('vrchat').includes('xboxseries'), 'VRChat is not on Xbox');
  assert.ok(platformsForGame('black-desert-online').includes('ps5'));
  assert.ok(platformsForGame('black-desert-online').includes('xboxseries'));
  assert.ok(platformsForGame('ghost-of-tsushima').includes('pc'));
  assert.ok(platformsForGame('ghost-of-tsushima').includes('ps5'));
  assert.ok(platformsForGame('vrchat').includes('ios'));
});

test('no game is in the Xbox 360, Xbox One or Xbox Series store unless it shipped there', () => {
  for (const consoleId of ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'ps5', 'ps4', 'switch', 'switch2']) {
    const token = CONSOLE_PLATFORMS[consoleId][0];
    (storeOf.get(consoleId) || []).forEach((game) => {
      assert.ok(platformsOfGame(game).includes(token), `${game.game_id} is in the ${consoleId} store without ${token}`);
    });
  }
  const xbox360 = new Set((storeOf.get('xbox360') || []).map((game) => game.game_id));
  assert.ok(!xbox360.has('bloodborne'), 'Bloodborne is not in the Xbox 360 store');
  assert.ok(xbox360.has('left-4-dead-2'));
  assert.ok(xbox360.has('gta-v'));
  assert.ok(!xbox360.has('halo-infinite'), 'Halo Infinite never shipped on the Xbox 360');
  const ps5 = new Set((storeOf.get('ps5') || []).map((game) => game.game_id));
  assert.ok(!ps5.has('halo-infinite'));
  assert.ok(!ps5.has('starfield'));
  assert.ok(ps5.has('bloodborne') === false);
  assert.ok(ps5.has('gran-turismo-7'));
  const ps4 = new Set((storeOf.get('ps4') || []).map((game) => game.game_id));
  assert.ok(ps4.has('bloodborne'), 'Bloodborne is in the PS4 store');
  const steam = new Set((storeOf.get('steam') || []).map((game) => game.game_id));
  assert.ok(steam.has('ghost-of-tsushima'));
  assert.ok(steam.has('black-desert-online'));
  assert.ok(!steam.has('bloodborne'));
  assert.ok(!steam.has('gran-turismo-7'));
});

test('no console store lists one game twice', () => {
  for (const [id, games] of storeOf) {
    const ids = games.map((game) => game.game_id);
    assert.equal(new Set(ids).size, ids.length, `${id} lists a game twice`);
    const names = games.map((game) => identityKey(game.name));
    assert.equal(new Set(names).size, names.length, `${id} lists a title twice`);
  }
});

test('Switch 2 holds only the games released for Switch 2', () => {
  (storeOf.get('switch2') || []).forEach((game) => {
    assert.ok(SWITCH2_NATIVE.includes(canonicalId(game.game_id)), `${game.game_id} on Switch 2 without its release`);
  });
  merged.forEach((game) => {
    const on = platformsOfGame(game);
    if (on.includes('switch2')) assert.ok(SWITCH2_NATIVE.includes(game.game_id), `${game.game_id} Switch 2 rule`);
  });
});

test('the mobile-only games are in no console store and are named as mobile', () => {
  const mobile = merged.filter((game) => isMobileOnly(platformsOfGame(game)));
  assert.equal(mobile.length, 12);
  assert.deepEqual(
    mobile.map((game) => game.game_id).sort(),
    ['brawl-stars', 'clash-of-clans', 'clash-royale', 'cod-mobile', 'free-fire', 'honor-of-kings', 'mlbb', 'pubg-mobile', 'standoff-2', 'valorant-mobile', 'wild-rift', 'wz-mobile']
  );
  for (const game of mobile) {
    assert.deepEqual(consolesForGame(game.game_id), [], `${game.game_id} is in no console`);
    for (const [id, games] of storeOf) {
      assert.ok(!games.some((one) => one.game_id === game.game_id), `${game.game_id} must not be in ${id}`);
    }
  }
});

test('each store carries its own brand, never another company', () => {
  const entry = (id) => catalog.consoles.find((one) => one.id === id);
  assert.equal(brandTitleFor(entry('atari2600')), 'ATARI');
  assert.equal(brandTitleFor(entry('c64')), 'Commodore');
  assert.equal(brandTitleFor(entry('nes')), 'Nintendo eShop');
  assert.equal(brandTitleFor(entry('ps5')), 'PlayStation Store');
  assert.equal(brandTitleFor(entry('xbox360')), 'Xbox Store');
  assert.equal(brandTitleFor(entry('steam')), 'Steam Store');
  assert.equal(brandTitleFor(entry('sg1000')), 'SEGA');
  assert.equal(brandTitleFor(entry('pcengine')), 'NEC');
  for (const one of catalog.consoles) {
    if (one.family === 'atari' || one.family === 'other') {
      assert.ok(!storeNameFor(one).includes('SEGA'), `${one.id} store is not a SEGA store`);
    }
  }
  assert.equal(storeKindFor(entry('atari2600')), 'atari');
});

test('each console belongs to one maker and only one, and no maker claims another company\'s hardware', () => {
  const seen = new Map();
  MAKERS.forEach((maker) => {
    maker.consoles.forEach((id) => {
      assert.ok(!seen.has(id), `${id} is under ${seen.get(id)} and ${maker.id}`);
      seen.set(id, maker.id);
    });
  });
  catalog.consoles.forEach((entry) => {
    assert.ok(seen.has(entry.id), `${entry.id} has a maker`);
  });
  assert.equal(makersFor(catalog).reduce((sum, maker) => sum + maker.consoles.length, 0), 53);
  assert.deepEqual(makerOfConsole('msx').consoles, ['msx']);
  assert.deepEqual(makerOfConsole('3do').consoles, ['3do']);
  assert.deepEqual(makerOfConsole('wonderswan').consoles, ['wonderswan']);
  assert.deepEqual(makerOfConsole('gog').consoles, ['gog']);
  assert.deepEqual(makerOfConsole('epicgames').consoles, ['epicgames']);
  assert.ok(!makerOfConsole('gog').consoles.includes('steam'));
  assert.ok(!makerOfConsole('msx').consoles.includes('c64'));
  assert.equal(makerOfConsole('msx').id, 'ascii');
  assert.equal(makerOfConsole('3do').id, 'panasonic');
  assert.equal(makerOfConsole('wonderswan').id, 'bandai');
  assert.equal(makerOfConsole('gog').id, 'cdprojekt');
  assert.equal(makerOfConsole('epicgames').id, 'epic');
  assert.equal(makerOfConsole('pcdesktop').id, 'pc');
  assert.deepEqual(makerOfConsole('steamdeck').consoles, ['steam', 'steambigpicture', 'steamdeck']);
});

test('genres are their own words, never the realm, and never a machine key', () => {
  assert.equal(genreLabel('sports_football_us'), 'Sports Football (US)');
  assert.equal(genreLabel('survival_mmo'), 'Survival MMO');
  assert.equal(genreLabel('open_world_arpg'), 'Open World ARPG');
  assert.equal(genreLabel('mobile_moba'), 'Mobile MOBA');
  assert.equal(genreLabel('action_rpg'), 'Action RPG');
  assert.equal(genreLabel('rpg'), 'RPG');
  assert.equal(genreLabel('racing_sim'), 'Racing Sim');
  assert.equal(genreLabel('battle_royale'), 'Battle Royale');
  assert.equal(genreLabel(''), '');
  merged.forEach((game) => {
    const label = genreLabel(game.genre);
    assert.ok(label.length > 0, `${game.game_id} has a genre label`);
    assert.ok(!label.includes('_'), `${game.game_id} genre label is a word, not a key: ${label}`);
    assert.equal(label, label.trim());
  });
});

test('one source of truth: the wall screens read the catalog source, not a second list', () => {
  const files = {
    'console-themes/app.js': readFileSync(join(web, 'console-themes/app.js'), 'utf8'),
    'console-themes/wall-search.js': readFileSync(join(web, 'console-themes/wall-search.js'), 'utf8'),
    'console-themes/wall-history.js': readFileSync(join(web, 'console-themes/wall-history.js'), 'utf8'),
    'console-themes/wall-favourites.js': readFileSync(join(web, 'console-themes/wall-favourites.js'), 'utf8'),
    'console-themes/wall.js': readFileSync(join(web, 'console-themes/wall.js'), 'utf8'),
    'console-tv.html': readFileSync(join(web, 'console-tv.html'), 'utf8'),
  };
  for (const [name, text] of Object.entries(files)) {
    assert.ok(text.includes('catalog-source'), `${name} reads the catalog source`);
  }
  assert.ok(!files['console-themes/app.js'].includes('gamesFor('), 'app.js mounts the server catalog, not fixtures');
  assert.ok(!files['console-themes/wall-search.js'].includes('loadGames'), 'search reads the server catalog');
  assert.ok(!files['console-themes/wall-history.js'].includes('gameById('), 'history reads the server catalog');
  assert.ok(!files['console-themes/wall-favourites.js'].includes('gameById('), 'favourites read the server catalog');
  assert.ok(!files['console-themes/wall.js'].includes('gameById('), 'continue reads the server catalog');
});
