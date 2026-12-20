// The HTTP service around the unified catalog API: a small node:http server
// that answers the same handler the tests call, so the API can be checked over
// a real socket as well as in-process. Static files are served next to it by
// whatever hosts the site; the service only owns /api/*.

import { createServer } from 'node:http';
import { createCatalogApi } from './api.js';

export function createCatalogService(options = {}) {
  const handle = createCatalogApi(options).handle;
  const server = createServer(async (request, response) => {
    try {
      const result = await handle({
        method: request.method,
        url: request.url,
        headers: request.headers,
      });
      response.writeHead(result.status, result.headers || {});
      if (
        request.method === 'HEAD' ||
        result.body === null ||
        result.body === undefined
      ) {
        response.end();
        return;
      }
      const body =
        typeof result.body === 'string' || Buffer.isBuffer(result.body)
          ? result.body
          : JSON.stringify(result.body);
      response.end(body);
    } catch (error) {
      const message = String((error && error.message) || error || 'the request failed');
      response.writeHead(500, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      });
      response.end(JSON.stringify({ schema: 'aigameria.catalog-error/1', success: false, error: message }));
    }
  });

  return {
    server,
    handle,
    listen(listenOptions = {}) {
      const port = Number(listenOptions.port || 0);
      const host = String(listenOptions.host || '127.0.0.1');
      return new Promise((resolve, reject) => {
        const onError = (error) => reject(error);
        server.once('error', onError);
        server.listen(port, host, () => {
          server.removeListener('error', onError);
          const address = server.address();
          const actualPort = typeof address === 'object' && address ? address.port : port;
          resolve({ port: actualPort, host, url: `http://${host}:${actualPort}` });
        });
      });
    },
    close() {
      return new Promise((resolve) => {
        server.close(() => resolve());
      });
    },
  };
}
