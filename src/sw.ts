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
  const url = new URL(event.request.url);

  // Игнорируем запросы к API и Socket.IO
  if (url.port === '3001' || url.pathname.startsWith('/socket.io/')) {
    return;
  }

  event.respondWith(
    caches
      .match(event.request)
      .then((response) => response || fetch(event.request)),
  );
});

self.addEventListener('push', (event) => {
  let data = {
    title: 'Новое уведомление',
    body: 'У вас есть новые обновления',
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/favicon-256x256.png',
    badge: '/favicon-32x32.png',
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});
