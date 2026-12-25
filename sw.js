/* Lets the game open without internet when it comes from a web link. Opened as a file, the game never uses this.
   There the page is called index.html (README.md, "Put it on the web"), and it is saved as "./".
   It answers with the saved copy at once and looks for a new one meanwhile, so a change is seen the second time that the game opens. */
const CACHE = "bruja-1";
const FIRST = ["./", "bruja.webmanifest", "bruja/icon-192.png", "bruja/icon-512.png", "bruja/voces/supertonic.js"];

self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FIRST))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url); if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = url.origin + url.pathname, kept = await cache.match(key);
    const fresh = fetch(e.request).then(async (r) => { if (r.ok && !r.redirected) await cache.put(key, r.clone()); return r; });
    if (!kept) return fresh;
    e.waitUntil(fresh.catch(() => { /* no internet */ })); return kept;
  })());
});
