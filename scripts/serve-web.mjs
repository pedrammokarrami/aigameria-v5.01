// A static server for apps/web with the catalog snapshot API on the same
// origin, for the local Console TV tests: the page and its modules are served
// as the site serves them, and the page reads the catalog snapshot from
// /api/catalog/archive exactly as it will in production. By default the
// snapshot is seeded from tests/fixtures/archive; with ARCHIVE_LIVE=1 the
// snapshot is synced from the real Archive main api/v1 through the server's
// own snapshot store, so Console TV reads the real Archive exactly as in
// production.
//
// Run with: node scripts/serve-web.mjs [port]

import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCatalogApi } from '../server/catalog/api.js';
import { buildIdentities, loadIdentityMap } from '../server/catalog/identity.js';
import { ARCHIVE_BASE, createSnapshotStore } from '../server/catalog/snapshot-store.js';

const project = fileURLToPath(new URL('..', import.meta.url));
const webRoot = join(project, 'apps/web');
const port = Number(process.argv[2] || 4173);
const liveArchive = ['1', 'true', 'yes'].includes(String(process.env.ARCHIVE_LIVE || '').toLowerCase());

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
};

const fixture = async (file) =>
  JSON.parse(await readFile(join(project, 'tests/fixtures', file), 'utf8'));

const cacheDir = await mkdtemp(join(tmpdir(), 'serve-web-catalog-'));
const fixtureDatasets = {
  platforms: await fixture('archive/platforms.json'),
  games: await fixture('archive/games.json'),
  playable: await fixture('archive/playable-games.json'),
  genres: await fixture('archive/genres.json'),
};
const store = createSnapshotStore({ dir: cacheDir, log: (line) => console.log(`snapshot: ${line}`) });
let datasets = fixtureDatasets;
if (liveArchive) {
  const synced = await store.sync();
  if (!synced.ok || !synced.snapshot) {
    throw new Error(`the real Archive could not be read (${synced.error || 'no snapshot'}); ARCHIVE_LIVE=1 needs ${ARCHIVE_BASE}`);
  }
  datasets = synced.snapshot.datasets;
  console.log(
    `live Archive snapshot: ${synced.snapshot.counts.games} games, ${synced.snapshot.counts.platforms} platforms, ${synced.snapshot.counts.genres} genres, source ${synced.snapshot.source}`
  );
} else {
  await store.putSnapshot(fixtureDatasets, {
    source: 'tests/fixtures/archive',
    fetchedAt: new Date().toISOString(),
  });
}
const identities = buildIdentities({
  archiveGames: datasets.games.games,
  legacyGames: await fixture('games-api.json'),
  coaching: await fixture('coaching/legacy-coaching.json'),
  map: loadIdentityMap(join(project, 'server/catalog/identity-map.json')),
});
const api = createCatalogApi({ store, identities, archiveGames: datasets.games.games });

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (url.pathname.startsWith('/api/')) {
      const result = await api.handle({
        method: request.method,
        url: request.url,
        headers: request.headers,
      });
      response.writeHead(result.status, result.headers || {});
      if (request.method === 'HEAD' || result.body === null || result.body === undefined) {
        response.end();
        return;
      }
      response.end(
        typeof result.body === 'string' || Buffer.isBuffer(result.body)
          ? result.body
          : JSON.stringify(result.body)
      );
      return;
    }
    const rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
    const file = join(webRoot, rel || 'index.html');
    if (!file.startsWith(webRoot)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(body);
  } catch (error) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`serving apps/web and /api/catalog at http://127.0.0.1:${port}/console-tv.html`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      rm(cacheDir, { recursive: true, force: true }).finally(() => process.exit(0));
    });
  });
}
