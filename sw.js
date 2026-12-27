const CACHE = "bruja-1";
const FIRST = ["./", "bruja.webmanifest", "bruja/icon-192.png", "bruja/icon-512.png", /^es\b/i.test(navigator.language || "") ? "bruja/voces/supertonic.js" : "bruja/voces/supertonic-en.js"];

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
