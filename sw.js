/* Lets the game open without internet when it comes from a web link. Opened as a file, the game never uses this.
   There the page is called index.html (README.md, "Put it on the web"), and it is saved as "./".
   The page comes from the web, or from the saved copy when there is no internet or it takes more than 3 seconds.
   `no-cache` asks the web if there is a change: without it, the browser itself can keep an old page for some minutes (GitHub Pages: 10).
   The rest comes from the saved copy at once, and a new one is saved for the next time. */
const CACHE = "bruja-1";
const FIRST = ["./", "bruja.webmanifest", "bruja/icon-192.png", "bruja/icon-512.png", "bruja/voces/supertonic.js"];

self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FIRST.map((url) => new Request(url, { cache: "no-cache" }))))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url); if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), key = url.origin + url.pathname, kept = await cache.match(key);
    const fresh = fetch(e.request, { cache: "no-cache" }).then(async (r) => { if (r.ok && !r.redirected) await cache.put(key, r.clone()); return r; });
    if (!kept) return fresh;
    if (e.request.mode === "navigate") return Promise.race([fresh, new Promise((_, no) => setTimeout(no, 3000))]).catch(() => kept);
    e.waitUntil(fresh.catch(() => { /* no internet */ })); return kept;
  })());
});
