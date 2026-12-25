// sw.js — offline cache for the web / PWA build (not used inside the native app).
const CACHE = "glory-salon-v1.0.2";
const ASSETS = [
  "./fonts/Nunito-var.woff",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-256.png",
  "./icons/icon-384.png",
  "./icons/icon-48.png",
  "./icons/icon-512.png",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon.svg",
  "./icons/maskable-512.png",
  "./index.html",
  "./js/anatomy.js",
  "./js/app.js",
  "./js/avatars.js",
  "./js/customers.js",
  "./js/i18n.js",
  "./js/limb-worker.js",
  "./js/platform.js",
  "./js/scene3d.js",
  "./manifest.webmanifest",
  "./privacy.html",
  "./styles.css",
  "./vendor/RoomEnvironment.js",
  "./vendor/three.core.js",
  "./vendor/three.module.js"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", ...ASSETS])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
