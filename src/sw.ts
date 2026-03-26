/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope;

const CACHE_NAME = 'notes-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/index.js',
  '/manifest.json',
  // Иконки приложения
  '/apple-touch-icon.png',
  '/apple-touch-icon-57x57.png',
  '/apple-touch-icon-114x114.png',
  '/apple-touch-icon-120x120.png',
  '/favicon.ico',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/favicon-48x48.png',
  '/favicon-64x64.png',
  '/favicon-128x128.png',
  '/favicon-256x256.png',
  '/favicon-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      const unknownCaches = keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key));
      return Promise.all(unknownCaches);
    }),
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches
      .match(event.request)
      .then((response) => response || fetch(event.request)),
  );
});
