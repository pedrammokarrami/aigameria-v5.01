// Serves this checkout's site/game-sub at /game-sub/ and passes every other
// request (the backend, the game archive, the hub for the EXIT door) to the
// deployed site. It exists so the branch's Game Sub page can run its real
// browser tests before anything is deployed.
import http from 'node:http';
import https from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', 'site', 'game-sub');
const port = Number(process.env.PORT || 4173);
const host = '127.0.0.1';
const upstream = 'https://aigameria.com';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function proxy(req, res, url) {
  const target = new URL(req.url, upstream);
  const headers = { ...req.headers, host: target.host, 'accept-encoding': 'identity' };
  delete headers.connection;
  const answer = https.request(target, { method: req.method, headers }, (reply) => {
    res.writeHead(reply.statusCode || 502, reply.headers);
    reply.pipe(res);
  });
  answer.on('error', (error) => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(`Proxy error: ${error.message}`);
  });
  req.pipe(answer);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
    if (url.pathname === '/game-sub') {
      res.writeHead(301, { location: `/game-sub/${url.search}` });
      res.end();
      return;
    }
    if (url.pathname.startsWith('/game-sub/')) {
      let rel = decodeURIComponent(url.pathname.slice('/game-sub/'.length));
      if (!rel || rel.endsWith('/')) rel += 'index.html';
      const file = path.resolve(root, rel);
      if (!file.startsWith(root + path.sep)) {
        res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }
      try {
        const info = await stat(file);
        if (!info.isFile()) throw new Error('not a file');
        const ext = path.extname(file).toLowerCase();
        let body = await readFile(file);
        if (ext === '.html') {
          // This local page talks to the same local server, which passes the
          // backend requests on, so the browser's CORS policy never stands
          // between the branch page and its real backend.
          body = String(body).replace(
            '</head>',
            `<script>window.AIGAMERIA_BACKEND = '/';</script></head>`
          );
        }
        res.writeHead(200, {
          'content-type': TYPES[ext] || 'application/octet-stream',
          'cache-control': 'no-store',
        });
        res.end(body);
      } catch (error) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      }
      return;
    }
    proxy(req, res, url);
  } catch (error) {
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(String(error && error.message ? error.message : error));
  }
});

server.listen(port, host, () => {
  console.log(`Game Sub local server on http://${host}:${port}/game-sub/`);
});
