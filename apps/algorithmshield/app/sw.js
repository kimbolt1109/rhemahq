/*
 * AlgorithmShield service worker
 * ------------------------------
 * Network-first for navigations (always show the newest app when online),
 * cache-first for immutable static assets. Fully offline-capable after the
 * first visit - no image ever leaves the device, the app shell is all we cache.
 */

const CACHE_NAME = 'algorithmshield-v1';
const ROOT = new URL('./', self.location).href;
const APP_SHELL = [ROOT, ...['manifest.webmanifest', 'icon.svg', 'icon-maskable.svg'].map((file) => new URL(file, ROOT).href)];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network first, fall back to the cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(ROOT, copy));
          return response;
        })
        .catch(() => caches.match(ROOT))
    );
    return;
  }

  // Static assets: cache first, refresh in the background.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        event.waitUntil(
          fetch(request)
            .then((response) => caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())))
            .catch(() => undefined)
        );
        return cached;
      }
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
