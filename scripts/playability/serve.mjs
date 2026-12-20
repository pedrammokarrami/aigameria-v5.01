// The audit's own static server for apps/web with the catalog snapshot API on
// the same origin, exactly as scripts/serve-web.mjs serves it for the local
// tests. The difference is the data: the snapshot comes from the catalog this
// audit extracted from the archive's own branch (tests/playability/catalog.json),
// so the AIGAMERIA Console TV page runs the same code against the real
// 152-game archive catalog, and nothing is typed into the frontend.
//
// Run with: node scripts/playability/serve.mjs [port] [catalog.json]

import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCatalogApi } from '../../server/catalog/api.js';
import { buildIdentities, loadIdentityMap } from '../../server/catalog/identity.js';
import { createSnapshotStore } from '../../server/catalog/snapshot-store.js';

const project = fileURLToPath(new URL('../..', import.meta.url));
const webRoot = join(project, 'apps/web');
const port = Number(process.argv[2] || 4173);
const catalogFile = process.argv[3] || join(project, 'tests/playability/catalog.json');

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

const catalog = JSON.parse(await readFile(catalogFile, 'utf8'));
if (!catalog || !catalog.datasets || !catalog.datasets.games || !catalog.datasets.platforms) {
  throw new Error(`${catalogFile} does not hold the extracted archive datasets`);
}
const datasets = {
  platforms: catalog.datasets.platforms,
  games: catalog.datasets.games,
  playable: catalog.datasets.playable || null,
  genres: catalog.datasets.genres || null,
};

const cacheDir = await mkdtemp(join(tmpdir(), 'playability-audit-catalog-'));
const store = createSnapshotStore({ dir: cacheDir, log: () => {} });
await store.putSnapshot(datasets, {
  source: `${catalog.repo}@${catalog.ref}`,
  fetchedAt: catalog.generatedAt,
  sha256: catalog.sha256,
});
const identities = buildIdentities({
  archiveGames: datasets.games.games,
  legacyGames: await fixture('games-api.json'),
  coaching: await fixture('coaching/legacy-coaching.json'),
  map: loadIdentityMap(join(project, 'server/catalog/identity-map.json')),
});
const api = createCatalogApi({
  store,
  identities,
  archiveGames: datasets.games.games,
});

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
  console.log(
    `serving apps/web and /api/catalog at http://127.0.0.1:${port}/console-tv.html with ${datasets.games.games.length} archive games`
  );
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      rm(cacheDir, { recursive: true, force: true }).finally(() => process.exit(0));
    });
  });
}
