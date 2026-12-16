// A tiny static server for the console wall, so the suite runs against the
// real files without the production host. It serves apps/web at the root and
// answers /api/v1/games with a recorded fixture so the backend contract can be
// tested offline; a real run against aigameria.com is a separate project.
//
// No dependencies: node:http and node:fs only.

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
// HERE is tests/console/tools/, so the repository root is three levels up.
const WEB_ROOT = resolve(HERE, '../../../apps/web');
const FIXTURE = resolve(HERE, '../fixtures/games-api.json');
const PORT = Number(process.env.PORT || 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
};

function safePath(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const joined = join(WEB_ROOT, normalize(clean).replace(/^(\.\.[/\\])+/, ''));
  return joined.startsWith(WEB_ROOT) ? joined : null;
}

const server = createServer(async (request, response) => {
  const url = request.url || '/';

  // The recorded backend answer, so the store's contract is tested without
  // depending on the live server.
  if (url.startsWith('/api/v1/games')) {
    try {
      const body = await readFile(FIXTURE, 'utf8');
      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      response.end(body);
    } catch (error) {
      response.writeHead(500, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ success: false, error: 'fixture missing' }));
    }
    return;
  }

  let target = safePath(url);
  if (!target) {
    response.writeHead(403).end('forbidden');
    return;
  }

  try {
    const info = await stat(target);
    if (info.isDirectory()) target = join(target, 'index.html');
  } catch (error) {
    // A bare /console path should find console.html.
    if (!extname(target)) target = `${target}.html`;
  }

  try {
    const body = await readFile(target);
    response.writeHead(200, {
      'content-type': TYPES[extname(target)] || 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(body);
  } catch (error) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('not found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`console wall served at http://127.0.0.1:${PORT}/console.html`);
});
