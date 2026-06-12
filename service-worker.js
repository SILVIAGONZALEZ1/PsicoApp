const CACHE_NAME = "psicoapp-cache-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/css/styles.css",
  "/js/app.js",
  "/js/api.js",
  "/js/chat.js",
  "/js/emotions.js",
  "/js/storage.js",
  "/assets/logo.svg",
  "/assets/icons/icon-192.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    caches.match(req).then(
      (res) =>
        res ||
        fetch(req)
          .then((r) => {
            caches.open(CACHE_NAME).then((c) => c.put(req, r.clone()));
            return r;
          })
          .catch(() => caches.match("/index.html")),
    ),
  );
});
