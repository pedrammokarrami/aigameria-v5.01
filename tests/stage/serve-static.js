// A static server with the deployment's own file map.
//
// The published site is not the repository's layout: site/hub is the root
// (so index.html is /, hub.css is /css/hub.css, app.js is /js/app.js) and
// apps/web is served beside it at /ai/. This server reproduces that map so the
// acceptance suite loads the page exactly as aigameria.com serves it.
//
// Only the browser's own static files are served; every /api/ path answers 503,
// so a test can prove the page is honest when the server is not there.

const http = require('node:http');
const { createReadStream } = require('node:fs');
const { stat } = require('node:fs/promises');
const { extname, join, normalize, resolve, sep } = require('node:path');

const ROOT = resolve(__dirname, '../..');
const HUB = join(ROOT, 'site/hub');
const WEB = join(ROOT, 'apps/web');
const ACCOUNT = join(ROOT, 'site/account');
const SOCIAL = join(ROOT, 'site/social');
const AI = join(ROOT, 'site/ai');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const PORT = Number(portIndex >= 0 ? args[portIndex + 1] : process.env.SITE_PORT || 4317);

/* The deployment's file map, not the repository's layout.
   .github/workflows/publish.yml flattens site/hub into the web root — index.html
   IS /, site/hub/hub.css is /css/hub.css, site/hub/app.js is /js/app.js — and
   serves apps/web beside it at /ai/. This function reproduces exactly that, so a
   test that passes here is a test of what ships. */
const FLAT = [
  ['index.html', ''],
  ['app.js', 'js'],
  ['rooms.js', 'js', 'stage.js'],
  ['agc.js', 'js'],
  ['hub.css', 'css'],
  ['rooms.css', 'css', 'stage.css'],
  ['agc.css', 'css'],
  ['sw.js', ''],
];

/* The two files the hub links but this repository does not hold, because the
   host serves them beside it: the PWA manifest and the icon sheet. They are
   fixtures here and are named as fixtures, never presented as the real files. */
const FIXTURES = {
  '/manifest.json': { type: 'application/json; charset=utf-8', body: JSON.stringify({
    name: 'AIGAMERIA', short_name: 'AIGAMERIA', start_url: '/', display: 'standalone',
    background_color: '#05070d', theme_color: '#05070d',
  }) },
  // a browser asks for this by itself; an empty answer keeps the console's own
  // request from being the one failure the page is judged on
  '/favicon.ico': { type: 'image/x-icon', body: '' },
};

function target(pathname) {
  const clean = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  // the homepage is the root itself, which is where index.html is deployed
  if (clean === '/' || clean === '/index.html') return { file: join(HUB, 'index.html') };
  const fixture = FIXTURES[clean];
  if (fixture) return { fixture: fixture };

  // the hub's own files, where the deployment puts them
  for (const [name, folder, source] of FLAT) {
    const url = '/' + (folder ? folder + '/' : '') + name;
    if (clean === url) return { file: join(HUB, source || name) };
  }
  if (clean === '/media/' || clean.startsWith('/media/')) {
    return { file: join(HUB, 'media', clean.replace(/^\/media\/?/, '')) };
  }

  // the account page and the game it carries
  if (clean === '/js/account.js') return { file: join(ACCOUNT, 'account.js') };
  if (clean === '/level/' || clean === '/level') return { file: join(ACCOUNT, 'level') };
  if (clean.startsWith('/level/')) return { file: join(ACCOUNT, 'level', clean.replace(/^\/level\//, '')) };

  // /ai/ is apps/web, exactly as publish.yml copies it
  if (clean === '/ai' || clean === '/ai/') return { file: WEB };
  if (clean.startsWith('/ai/')) return { file: join(WEB, clean.replace(/^\/ai\//, '')) };

  // the apps publish.yml sends from site/
  if (clean === '/social' || clean.startsWith('/social/')) {
    return { file: clean === '/social' || clean === '/social/' ? SOCIAL : join(SOCIAL, clean.replace(/^\/social\//, '')) };
  }

  // the coach's own pages, sent from site/ai
  if (clean === '/coach' || clean === '/coach/' || clean.startsWith('/coach/')) {
    return { file: clean === '/coach' || clean === '/coach/' ? AI : join(AI, clean.replace(/^\/coach\//, '')) };
  }
  if (clean.startsWith('/ai-pages/')) return { file: join(AI, clean.replace(/^\/ai-pages\//, '')) };

  // a path the deployment does not send: the suite must see it fail, not be
  // quietly answered with the homepage
  return null;
}

async function resolveFile(candidate) {
  if (!candidate) return null;
  if (candidate.fixture) return candidate;
  try {
    const info = await stat(candidate.file);
    if (info.isFile()) return candidate.file;
    const index = join(candidate.file, 'index.html');
    const inner = await stat(index);
    if (inner.isFile()) return index;
  } catch (error) {
    return null;
  }
  return null;
}

/* A range is what a phone's browser asks a film for; answering the whole file
   with a 200 is enough for the page, but a 206 is what a real host returns and
   it keeps the test's video behaviour honest. */
function sendFile(request, response, found) {
  if (typeof found === 'object') {
    response.writeHead(200, { 'content-type': found.fixture.type, 'cache-control': 'no-store' });
    response.end(found.fixture.body);
    return;
  }
  const file = found;
  const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
  stat(file).then((info) => {
    const range = request.headers.range;
    if (range) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      const start = match && match[1] ? Number(match[1]) : 0;
      const end = match && match[2] ? Number(match[2]) : info.size - 1;
      const last = Math.min(end, info.size - 1);
      response.writeHead(206, {
        'content-type': type,
        'content-length': last - start + 1,
        'content-range': `bytes ${start}-${last}/${info.size}`,
        'accept-ranges': 'bytes',
        'cache-control': 'no-store',
      });
      createReadStream(file, { start, end: last }).pipe(response);
      return;
    }
    response.writeHead(200, {
      'content-type': type,
      'content-length': info.size,
      'accept-ranges': 'bytes',
      'cache-control': 'no-store',
    });
    createReadStream(file).pipe(response);
  });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname.startsWith('/api/')) {
    response.writeHead(503, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ success: false, error: 'the API is not part of this static preview' }));
    return;
  }
  const file = await resolveFile(target(url.pathname));
  if (!file) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('not found');
    return;
  }
  sendFile(request, response, file);
});

server.listen(PORT, '127.0.0.1', () => {
  process.stdout.write(`serving ${HUB} at http://127.0.0.1:${PORT}/ (apps/web at /ai/)\n`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
