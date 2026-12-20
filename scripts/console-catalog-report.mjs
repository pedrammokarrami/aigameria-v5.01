// The report of every console's store against the AIGAMERIA HTML5 Game
// Archive: how many games each console holds, under which store name, and —
// for an empty one — why it is empty. Reads the archive files the tests keep
// in tests/fixtures/archive (the archive's own api/v1 answer).
//
// Run with: node scripts/console-catalog-report.mjs

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import catalogData from '../apps/web/console-catalog/catalog.json' with { type: 'json' };
import { archivePlatformsOf } from '../apps/web/game-library/platforms.js';
import { buildArchive, archiveOnlyConsoles, gamePlatforms } from '../apps/web/game-library/archive-source.js';
import { gamesOnConsole } from '../apps/web/game-library/catalog-integrity.js';
import { storeNameFor } from '../apps/web/game-library/store-adapter.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = (file) => JSON.parse(readFileSync(join(root, 'tests/fixtures/archive', file), 'utf8'));
const archive = buildArchive({
  platforms: fixture('platforms.json'),
  games: fixture('games.json'),
  playable: fixture('playable-games.json'),
  genres: fixture('genres.json'),
});

const family = new Map(catalogData.families.map((one) => [one.id, one]));
const consoles = catalogData.consoles.map((entry) => ({
  ...entry,
  brand: (family.get(entry.family) || {}).brand || 'other',
}));
const extra = archiveOnlyConsoles(archive, consoles);
const every = [...consoles, ...extra];

const lines = every.map((entry) => {
  const games = gamesOnConsole(archive.games, entry);
  return { id: entry.id, name: entry.name, store: storeNameFor(entry), games: games.length };
});

const playable = archive.games.filter((game) => {
  const port = (game.web_ports || []).find((one) =>
    ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(String(one.verification_status).toUpperCase())
  );
  return Boolean(port && port.launch_url);
});

console.log(`ARCHIVE: ${archive.platforms.length} platforms, ${archive.games.length} games, ${archive.totalPorts} web ports`);
console.log(`PLAYABLE: ${playable.length} games (${playable.map((game) => game.id).join(', ')})`);
console.log(`CONSOLES: ${consoles.length} of the wall + ${extra.length} archive-only`);
for (const line of lines.sort((a, b) => b.games - a.games || a.id.localeCompare(b.id))) {
  const reason = line.games ? '' : `  (empty: the archive holds no ${line.name} games)`;
  console.log(`${String(line.games).padStart(3)}  ${line.id.padEnd(22)} ${line.store}${reason}`);
}
console.log(`CONSOLES WITH GAMES: ${lines.filter((line) => line.games > 0).length} of ${lines.length}`);
for (const game of archive.games) {
  const consolesOfGame = every.filter((entry) =>
    archivePlatformsOf(entry).some((id) => gamePlatforms(game).includes(id))
  );
  if (!consolesOfGame.length) console.log(`UNREACHABLE: ${game.id}`);
}
