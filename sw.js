/* ============================================================================
 *  MANSHOOR Service Worker — offline-first app shell.
 *  Strategy:
 *    • Navigation requests  → network-first with instant cache fallback
 *      (fresh copy when online, zero-failure boot when offline).
 *    • Same-origin assets   → stale-while-revalidate (instant + self-updating).
 *    • Versioned caches     → old generations are swept on activation.
 *  The cache version is derived from the app version so a deployed update
 *  fully replaces the previous shell on the next visit.
 * ========================================================================== */
"use strict";

const VERSION = "v0.9.1";
const CACHE = `manshoor-${VERSION}`;
const CORE = [
  "./",
  "./Manshoor.html",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/favicon.svg",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.svg",
  "./icons/apple-touch-icon.png",
  "./assets/logo.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Precache resiliently: one missing asset must not break install.
      await Promise.allSettled(CORE.map((url) => cache.add(url)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

/** is our own app shell request (html document)? */
function isNavigation(req) {
  return req.mode === "navigate" || (req.method === "GET" && req.destination === "document");
}

/** strip query/hash for stable cache keys of the single-file app */
function cacheKey(url) {
  const u = new URL(url);
  if (u.pathname.endsWith("/Manshoor.html") || u.pathname.endsWith("/")) u.search = "";
  return u.toString();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // never touch POST/PUT (none expected anyway)

  let origin = null;
  try { origin = new URL(req.url); } catch (_) { return; }
  if (origin.origin !== self.location.origin) return; // CDN fonts etc. pass through

  if (isNavigation(req)) {
    // network-first → offline fallback to the cached shell
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req, { cache: "no-cache" });
          try {
            const cache = await caches.open(CACHE);
            cache.put(cacheKey(req.url), fresh.clone());
          } catch (_) {}
          return fresh;
        } catch (_) {
          const cached = await caches.match(cacheKey(req.url), { ignoreSearch: true })
            || await caches.match("./Manshoor.html", { ignoreSearch: true })
            || await caches.match("./", { ignoreSearch: true });
          return cached || new Response("Offline", { status: 503, statusText: "Offline" });
        }
      })()
    );
    return;
  }

  // stale-while-revalidate for same-origin assets (icons, manifest…)
  event.respondWith(
    (async () => {
      const key = cacheKey(req.url);
      const cache = await caches.open(CACHE);
      const cached = await cache.match(key, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => { if (res && res.ok) cache.put(key, res.clone()); return res; })
        .catch(() => null);
      return cached || (await network) || new Response("Not found", { status: 404 });
    })()
  );
});
