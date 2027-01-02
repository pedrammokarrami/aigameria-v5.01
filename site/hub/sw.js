// AIGAMERIA Service Worker — offline first PWA
const CACHE_NAME = 'aigameria-v41';
const ASSETS = [
  './',
  './css/hub.css?v=17',
  './css/rooms.css?v=4',
  './css/agc.css?v=10',
  './js/rooms.js?v=4',
  './js/app.js?v=9',
  './js/agc.js?v=7',
  './js/account.js?v=9',
  './social/notifications.js?v=1',
  './manifest.json?v=4',
  'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600;700&family=Michroma&display=swap'
];

// Install — cache assets
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).catch(() => {})));
  self.skipWaiting();
});

// Activate — clean old caches, so an answer cached by an old build is dropped
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — the API and the sockets always go to the network, never to the cache:
// a cached answer from an old build is what left a page dark. Only the page's own
// files are kept, for an offline start.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.pathname.indexOf('/api/') === 0 || url.pathname.indexOf('/ws') === 0) return;
  // The films the search plays are never kept: a clip is 7–11 MB, it is wanted
  // only while a search runs, and the browser streams the parts it plays.
  if (url.pathname.indexOf('/media/') === 0) return;
  e.respondWith(
    fetch(e.request)
      .then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(e.request).then((cached) => cached || new Response('Offline', { status: 503 })))
  );
});

// A push the server sent: only what the message itself carries is shown. A
// message with no title is not invented one, and a click opens the room the
// message names (never another host).
self.addEventListener('push', (e) => {
  let payload = {};
  try { payload = e.data ? e.data.json() : {}; } catch (error) { payload = {}; }
  const title = payload && payload.title ? String(payload.title) : 'AIGAMERIA';
  const body = payload && payload.body ? String(payload.body) : '';
  const url = payload && typeof payload.url === 'string' && payload.url.charAt(0) === '/' ? payload.url : '/';
  const tag = payload && payload.tag ? String(payload.tag) : undefined;
  e.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      data: { url },
      icon: '/icon-192.png',
      badge: '/icon-192.png',
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});

// Listen for UI update message from main app
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'UPDATE_UI') {
    self.clients.matchAll().then((clients) => {
      clients.forEach((client) => client.postMessage({ type: 'UI_UPDATED', version: e.data.version }));
    });
  }
});
