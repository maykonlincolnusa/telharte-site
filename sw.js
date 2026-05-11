const CACHE_NAME = "telharte-v1";

const STATIC_ASSETS = [
    "./",
    "./index.html",
    "./index.css",
    "./script.js",
    "./manifest.webmanifest",
    "./icon-192.png",
    "./icon-512.png",
    "./assets/images/hero.png",
    "./assets/images/pergolado.png",
    "./assets/images/churrasqueira.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request).catch(() => caches.match("./index.html"));
        })
    );
});
