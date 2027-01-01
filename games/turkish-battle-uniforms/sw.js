/* Çevrimdışı önbellek — sürüm değişince CACHE adını artırın. © Özden Öz Uslu */
var CACHE = 'turkish-battle-uniforms-v2-a11y-1';
var FILES = ["./", "./index.html", "./manifest.webmanifest", "./css/styles.css", "./icons/apple-touch-icon.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./js/app.js", "./js/audio.js", "./js/card.js", "./js/character.js", "./js/eras.js", "./js/figure.js", "./js/i18n.js", "./js/lang", "./js/lang-packs.js", "./js/storage.js", "./js/ui-extra.js"];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).catch(function () {})); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('turkish-battle-uniforms') === 0 || (k !== CACHE && /uniforms/.test(k)); }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (ca) { ca.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
