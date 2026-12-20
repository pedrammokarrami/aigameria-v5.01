// The report of every console's store: how many games it holds, under which
// brand, and — for an empty store — why it is empty. Reads the one catalog
// source and the live answer kept in tests/fixtures/games-api.json.
//
// Run with: node scripts/console-catalog-report.mjs

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import catalogData from '../apps/web/console-catalog/catalog.json' with { type: 'json' };
import { platformsOf, platformsForGame } from '../apps/web/game-library/platforms.js';
import { canonicalGames, gamesOnConsole } from '../apps/web/game-library/catalog-integrity.js';
import { brandTitleFor } from '../apps/web/game-library/store-adapter.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const family = new Map(catalogData.families.map((one) => [one.id, one]));
const consoles = catalogData.consoles.map((entry) => ({
  ...entry,
  brand: (family.get(entry.family) || {}).brand || 'other',
}));
const live = JSON.parse(readFileSync(join(root, 'tests/fixtures/games-api.json'), 'utf8'));
const rows = live.data.games;
const merged = canonicalGames(rows).games;
const mobile = merged.filter((game) => {
  const tokens = platformsForGame(game.game_id, game.platforms);
  return tokens.length > 0 && tokens.every((one) => one === 'ios' || one === 'android');
});

const lines = consoles.map((entry) => {
  const games = gamesOnConsole(merged, entry.id, platformsOf(entry));
  return { id: entry.id, name: entry.name, brand: brandTitleFor(entry), games: games.length };
});

console.log(`LIVE ANSWER: ${rows.length} rows, ${merged.length} unique games, ${mobile.length} mobile-only`);
console.log(`MOBILE-ONLY: ${mobile.map((game) => game.game_id).join(', ')}`);
for (const line of lines.sort((a, b) => b.games - a.games || a.id.localeCompare(b.id))) {
  const reason = line.games ? '' : `  (empty: no ${line.name} games are on the server)`;
  console.log(`${String(line.games).padStart(3)}  ${line.id.padEnd(14)} ${line.brand}${reason}`);
}
console.log(`CONSOLES WITH GAMES: ${lines.filter((line) => line.games > 0).length} of ${lines.length}`);
