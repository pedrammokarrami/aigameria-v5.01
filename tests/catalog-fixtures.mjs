// Fixture readers shared by the catalog stabilization tests. Everything is
// read from tests/fixtures: no test in this suite touches the network or
// production.

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function readFixture(relative) {
  return JSON.parse(readFileSync(join(root, 'tests/fixtures', relative), 'utf8'));
}

export function archiveDatasets() {
  return {
    platforms: readFixture('archive/platforms.json'),
    games: readFixture('archive/games.json'),
    playable: readFixture('archive/playable-games.json'),
    genres: readFixture('archive/genres.json'),
  };
}

export function archiveGames() {
  return archiveDatasets().games.games;
}

export function legacyGames() {
  return readFixture('games-api.json');
}

export function coaching() {
  return readFixture('coaching/legacy-coaching.json');
}

export function identityMap() {
  return JSON.parse(readFileSync(join(root, 'server/catalog/identity-map.json'), 'utf8'));
}
