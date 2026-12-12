const CACHE_NAME = "munkify-pwa-v4";
const SHELL_ASSETS = [
  "/",
  "/index.html",
  "/mobile/",
  "/mobile/index.html",
  "/mobile/mobile.css",
  "/mobile/mobile-fixes.css",
  "/mobile/mobile-core.js",
  "/mobile/mobile-views.js",
  "/mobile/mobile-player.js",
  "/mobile/mobile-screens.js",
  "/mobile/mobile-actions.js",
  "/mobile/mobile.js",
  "/styles.css",
  "/music-engine.js",
  "/app.js",
  "/favicon.png",
  "/apple-touch-icon.png",
  "/munkify.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
