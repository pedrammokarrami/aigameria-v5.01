// A small static server for the GTA San Andreas Phase 3 browser probe.
// It serves apps/web only, on the same paths the site serves them, so the
// probe page and its modules load from one origin. It uploads nothing and
// is used only by the browser tests.
//
// Run with: node scripts/playability/serve.mjs [port] [catalog.json]

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const webRoot = join(project, 'apps/web');
const port = Number(process.argv[2] || 4173);
const host = process.env.HOST || '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
};

function send(response, status, headers, body) {
  response.writeHead(status, headers);
  response.end(body);
}

const server = createServer(async (request, response) => {
  try {
    const method = String(request.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      send(response, 405, { Allow: 'GET, HEAD' }, 'method not allowed');
      return;
    }
    const url = new URL(request.url || '/', 'http://127.0.0.1');
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch (error) {
      send(response, 400, { 'Content-Type': 'text/plain; charset=utf-8' }, 'bad path');
      return;
    }
    if (pathname.endsWith('/')) pathname += 'index.html';
    const target = normalize(join(webRoot, pathname));
    if (target !== webRoot && !target.startsWith(webRoot + sep)) {
      send(response, 403, { 'Content-Type': 'text/plain; charset=utf-8' }, 'forbidden');
      return;
    }
    let info;
    try {
      info = await stat(target);
      if (info.isDirectory()) {
        const index = join(target, 'index.html');
        info = await stat(index);
        return serveFile(index, info, method, response);
      }
    } catch (error) {
      send(response, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'not found');
      return;
    }
    return serveFile(target, info, method, response);
  } catch (error) {
    send(response, 500, { 'Content-Type': 'text/plain; charset=utf-8' }, 'server error');
  }
});

async function serveFile(filePath, info, method, response) {
  if (!info.isFile()) {
    send(response, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'not found');
    return;
  }
  const type = TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream';
  const headers = {
    'Content-Type': type,
    'Content-Length': String(info.size),
    'Cache-Control': 'no-store',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };
  if (method === 'HEAD') {
    response.writeHead(200, headers);
    response.end();
    return;
  }
  const body = await readFile(filePath);
  response.writeHead(200, headers);
  response.end(body);
}

server.listen(port, host, () => {
  console.log(`serving apps/web on http://${host}:${port}`);
});
