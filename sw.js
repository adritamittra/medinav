// Basic offline cache — good enough for a demo/competition build.
// Not a production-grade caching strategy (no cache versioning UI,
// no background sync) but genuinely makes the app load without a
// network connection once it's been opened at least once.
const CACHE_NAME = 'medinav-v1';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Network-first for Google APIs (Maps/Places) so live search stays live;
  // cache-first for everything else so the app shell loads offline.
  if (event.request.url.includes('googleapis.com') || event.request.url.includes('google.com/maps')) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
