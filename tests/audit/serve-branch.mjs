// Serves this branch's site/game-sub and proxies the real Aigameria backend.
// The tests then exercise the branch files, not the deployed copy, while the
// translation/archive/voice calls still reach the real production backend.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '../../site');
const PORT = Number(process.env.PORT || 4173);
const HOST = '127.0.0.1';
const UPSTREAM = 'https://aigameria.com';

const MIME = {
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
  '.mp3': 'audio/mpeg',
};

async function proxy(req, res) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks);
  const headers = {};
  for (const [key, value] of Object.entries(req.headers)) {
    if (['host', 'connection', 'content-length', 'accept-encoding', 'origin', 'referer'].includes(key)) continue;
    headers[key] = value;
  }
  headers['accept-encoding'] = 'identity';
  try {
    const upstream = await fetch(`${UPSTREAM}${req.url}`, {
      method: req.method,
      headers,
      body,
      redirect: 'manual',
    });
    const out = Buffer.from(await upstream.arrayBuffer());
    const type = upstream.headers.get('content-type') || 'application/json';
    res.writeHead(upstream.status, {
      'content-type': type,
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    });
    res.end(out);
  } catch (error) {
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: String(error?.message || error) }));
  }
}

async function serve(req, res) {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === '/' || pathname === '') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end('<!doctype html><html><body><main id="home"><h1>Aigameria</h1></main></body></html>');
    return;
  }
  let relative = pathname.replace(/^\/+/, '');
  if (!relative.startsWith('game-sub')) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
    return;
  }
  let file = path.resolve(SITE, relative);
  if (!file.startsWith(SITE)) {
    res.writeHead(403, { 'content-type': 'text/plain' });
    res.end('forbidden');
    return;
  }
  if (pathname.endsWith('/')) file = path.join(file, 'index.html');
  try {
    const data = await fsp.readFile(file);
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
    res.end(data);
  } catch (error) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
}

const server = http.createServer((req, res) => {
  if (req.url?.startsWith('/aigameria-ai/') || req.url?.startsWith('/api/')) {
    proxy(req, res);
    return;
  }
  serve(req, res);
});

server.listen(PORT, HOST, () => {
  console.log(`PETROSUB branch server on http://${HOST}:${PORT}/game-sub/`);
});
