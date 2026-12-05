// Service worker: makes the app work offline. Change VERSION whenever you edit any file.
const VERSION = "v1";
const FILES = [
  "./",
  "index.html",
  "manifest.json",
  "css/style.css",
  "icons/icon.svg",
  "js/app.js",
  "js/config.js",
  "js/db.js",
  "js/image.js",
  "js/ui.js",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) =>
        Promise.all(
          k.filter((n) => n !== VERSION).map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) =>
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))),
);
