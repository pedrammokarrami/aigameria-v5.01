// Console TV's one data source: the AIGAMERIA HTML5 Game Archive. Every rule
// the wall, the stores, the search, the details card and Play rely on is
// checked here against the archive's own answer (the api/v1 files downloaded
// from the archive repository into tests/fixtures/archive) and the consoles of
// the wall. Nothing in this suite reads the network.
//
// Run with: node --test tests/console-catalog.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARCHIVE_REPO,
  archiveEmptyNote,
  archiveOnlyConsoles,
  bestPort,
  buildArchive,
  fromArchive,
  gamePlatforms,
} from '../apps/web/game-library/archive-source.js';
import { ARCHIVE_PLATFORM_OF_CONSOLE, archivePlatformsOf } from '../apps/web/game-library/platforms.js';
import { canonicalGames, catalogProblems, gamesOnConsole } from '../apps/web/game-library/catalog-integrity.js';
import { brandTitleFor, storeKindFor, storeNameFor } from '../apps/web/game-library/store-adapter.js';
import { buildInxanityCatalog } from '../apps/web/game-library/inxanity/catalog-core.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const web = join(root, 'apps/web');
const fixture = (file) => JSON.parse(readFileSync(join(root, 'tests/fixtures/archive', file), 'utf8'));

const archive = buildArchive({
  platforms: fixture('platforms.json'),
  games: fixture('games.json'),
  playable: fixture('playable-games.json'),
  genres: fixture('genres.json'),
});

// The two platforms the INXANITY Games acquisition adds for its GameCube and
// Wii ports: the wall's own handbook consoles map to them, so they are real
// archive platforms the TV can reach.
const inxSource = (file) =>
  readFileSync(join(web, 'game-library/inxanity/source', file), 'utf8');
const inxCatalog = buildInxanityCatalog({
  snapshot: JSON.parse(inxSource('games.snapshot.json')),
  categories: {
    pc: inxSource('categories/pc.html'),
    ps2: inxSource('categories/ps2.html'),
    psp: inxSource('categories/psp.html'),
    phone: inxSource('categories/phone.html'),
    multiplayer: inxSource('categories/multiplayer.html'),
  },
  archive: {
    platforms: fixture('platforms.json').platforms,
    games: fixture('games.json').games,
    genres: fixture('genres.json').genres,
  },
}).catalog;
const inxPlatformIds = new Set(inxCatalog.platforms.map((platform) => platform.id));

const catalogData = JSON.parse(readFileSync(join(web, 'console-catalog/catalog.json'), 'utf8'));
const familyById = new Map(catalogData.families.map((family) => [family.id, family]));
const wallConsoles = catalogData.consoles.map((entry) => {
  const family = familyById.get(entry.family) || {};
  return {
    ...entry,
    brand: family.brand || 'other',
    accent: family.accent || '#8fdcff',
    side: family.side || 'right',
  };
});
const archiveConsoles = archiveOnlyConsoles(archive, wallConsoles);
const everyConsole = [...wallConsoles, ...archiveConsoles];

test('the archive is read whole, with its own platforms and games', (t) => {
  assert.equal(archive.error, '');
  t.diagnostic(`archive platforms: ${archive.platforms.length}`);
  t.diagnostic(`archive games: ${archive.games.length}`);
  t.diagnostic(`archive web ports: ${archive.totalPorts}`);
  assert.ok(archive.platforms.length >= 30, 'the archive lists its platforms');
  assert.ok(archive.games.length >= 40, 'the archive lists its games');
  const ids = archive.games.map((game) => game.id);
  assert.equal(new Set(ids).size, ids.length, 'no game id is listed twice');
  assert.ok(ARCHIVE_REPO.includes('AIGAMERIA-HTML5-Game-Archive'));
});

test('the archive catalog holds no problems of its own', () => {
  assert.deepEqual(catalogProblems(archive), []);
});

test('the wall still holds its 53 consoles and every one maps to real archive platforms', (t) => {
  assert.equal(wallConsoles.length, 53);
  const known = new Set([
    ...archive.platforms.map((platform) => platform.id),
    ...inxPlatformIds,
  ]);
  for (const entry of wallConsoles) {
    for (const platform of archivePlatformsOf(entry)) {
      assert.ok(known.has(platform), `${entry.id} names ${platform}, which the archive lists`);
    }
  }
  const mapped = new Set(Object.values(ARCHIVE_PLATFORM_OF_CONSOLE).flat());
  t.diagnostic(`archive platforms named by the wall's consoles: ${mapped.size}`);
  const unmapped = archive.platforms.filter((platform) => !mapped.has(platform.id)).map((one) => one.id);
  assert.deepEqual(
    unmapped.sort(),
    archiveConsoles.map((entry) => entry.id).sort(),
    'every archive platform the wall does not name is given its own console card'
  );
  for (const entry of archiveConsoles) {
    assert.equal(archivePlatformsOf(entry)[0], entry.id, `${entry.id} is its own archive platform`);
    const source = archive.platformsById.get(entry.id);
    assert.equal(entry.name, source.name, `${entry.id} takes its name from the archive`);
  }
});

test('every archive game is reachable from at least one console, and only from its own', (t) => {
  let reachable = 0;
  const onConsole = new Map();
  for (const entry of everyConsole) {
    const games = gamesOnConsole(archive.games, entry);
    onConsole.set(entry.id, games);
    games.forEach((game) => {
      const allowed = archivePlatformsOf(entry);
      const on = gamePlatforms(game);
      assert.ok(
        on.some((platform) => allowed.includes(platform)),
        `${game.id} is only on ${allowed.join('/')} consoles`
      );
    });
  }
  for (const game of archive.games) {
    const consoles = everyConsole.filter((entry) => onConsole.get(entry.id).some((one) => one.id === game.id));
    assert.ok(consoles.length >= 1, `${game.id} is reachable from a console of the TV`);
    reachable += 1;
  }
  assert.equal(reachable, archive.games.length);
  t.diagnostic(`games reachable from a console: ${reachable} of ${archive.games.length}`);
});

test('Atari shows only Atari 2600 games and PlayStation only PlayStation games', () => {
  const atari = wallConsoles.find((entry) => entry.id === 'atari2600');
  const playstation = wallConsoles.find((entry) => entry.id === 'ps1');
  const nes = wallConsoles.find((entry) => entry.id === 'nes');
  const atariGames = gamesOnConsole(archive.games, atari).map((game) => game.id);
  const playstationGames = gamesOnConsole(archive.games, playstation).map((game) => game.id);
  const nesGames = gamesOnConsole(archive.games, nes).map((game) => game.id);

  assert.ok(atariGames.length >= 1, 'Atari 2600 has its archive games');
  for (const id of atariGames) {
    const game = archive.gamesById.get(id);
    assert.ok(gamePlatforms(game).includes('atari-2600'), `${id} shipped on the Atari 2600`);
  }
  for (const id of nesGames) assert.ok(!atariGames.includes(id), `${id} is not in the Atari 2600 store`);
  for (const id of playstationGames) {
    const game = archive.gamesById.get(id);
    assert.ok(gamePlatforms(game).includes('playstation'), `${id} shipped on PlayStation`);
    assert.ok(!atariGames.includes(id), `${id} is not in the Atari store`);
  }
  // A console the archive has no games for is honestly empty, never filled in.
  const ps5 = everyConsole.find((entry) => entry.id === 'ps5');
  assert.deepEqual(gamesOnConsole(archive.games, ps5), []);
  assert.ok(archiveEmptyNote(ps5, archive).includes('Game Archive'));
});

test('a playable claim is only made for a probed port with a launch URL', (t) => {
  const probed = archive.games.filter((game) => {
    const port = bestPort(game);
    return port && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(String(port.verification_status).toUpperCase());
  });
  t.diagnostic(`games with a probed browser build: ${probed.length}`);
  for (const id of archive.playableIds) {
    const game = archive.gamesById.get(id);
    if (!game) continue;
    assert.ok(fromArchive(game, null).playable, `${id} is listed as playable by the archive and opens`);
  }
  for (const game of archive.games) {
    const mapped = fromArchive(game, { id: 'ps1', accent: '#3d7dff' });
    if (mapped.playable) {
      assert.ok(mapped.launchUrl, `${game.id} is playable and has a launch URL`);
      assert.ok(mapped.port && mapped.port.lastVerified, `${game.id} playable claim carries its verification date`);
      assert.ok(
        ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(mapped.status),
        `${game.id} playable status is one of the archive's probed statuses`
      );
    } else {
      assert.equal(mapped.playable, false);
    }
  }
  const playableIds = archive.games
    .filter((game) => fromArchive(game, null).playable)
    .map((game) => game.id)
    .sort();
  t.diagnostic(`games the TV can start: ${playableIds.length} (${playableIds.join(', ')})`);
  assert.ok(playableIds.length >= 1, 'at least one game opens its real browser build');
});

test('the archive games are merged once, whatever id they carry', () => {
  const merged = canonicalGames(archive.games);
  assert.equal(merged.games.length, archive.games.length);
  for (const game of merged.games) assert.ok(game.aliases.includes(game.id));
});

test('each console keeps its own store name', () => {
  const sony = wallConsoles.find((entry) => entry.id === 'ps5');
  const xbox = wallConsoles.find((entry) => entry.id === 'xbox360');
  const nintendo = wallConsoles.find((entry) => entry.id === 'nes');
  const atari = wallConsoles.find((entry) => entry.id === 'atari2600');
  assert.equal(storeKindFor(sony), 'playstation');
  assert.equal(storeNameFor(sony), 'PlayStation Store');
  assert.equal(brandTitleFor(sony), 'PlayStation Store');
  assert.equal(storeNameFor(xbox), 'Xbox Store');
  assert.equal(storeNameFor(nintendo), 'Nintendo eShop');
  assert.equal(storeKindFor(atari), 'atari');
  assert.ok(storeNameFor(atari).includes('ATARI'));
});

test('the frontend holds no hardcoded game catalog and reads the archive only', () => {
  const files = [
    'game-library/archive-source.js',
    'game-library/store-adapter.js',
    'game-library/catalog-source.js',
    'game-library/catalog-integrity.js',
    'game-library/platforms.js',
    'console-tv.html',
  ];
  for (const file of files) {
    const source = readFileSync(join(web, file), 'utf8');
    assert.ok(!source.includes('/api/v1/games'), `${file} does not read the old /api/v1/games endpoint`);
    for (const id of archive.games.map((game) => game.id)) {
      const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert.ok(
        !new RegExp(`['"]${escaped}['"]`).test(source),
        `${file} does not hardcode the game id ${id}`
      );
    }
    assert.ok(!/from ['"]\.\/games\.json['"]/.test(source), `${file} carries no mock catalog`);
  }
  const store = readFileSync(join(web, 'game-library/store-adapter.js'), 'utf8');
  assert.ok(store.includes("./archive-source.js"), 'the store adapter reads the archive');
  const tv = readFileSync(join(web, 'console-tv.html'), 'utf8');
  assert.ok(tv.includes('./game-library/archive-source.js'), 'Console TV reads the archive');
  assert.ok(tv.includes('openRuntime'), 'Play opens the real runtime');
});
