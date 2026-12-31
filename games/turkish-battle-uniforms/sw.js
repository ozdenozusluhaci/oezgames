/* Çevrimdışı önbellek — sürüm değişince CACHE adını artırın */
var CACHE = 'turkish-battle-uniforms-v1.0.0-1';
var FILES = [
  './', './index.html', './privacy-policy.html', './privacy-policy-tr.html', './css/styles.css',
  './privacy-policy-es.html', './privacy-policy-fr.html', './privacy-policy-it.html', './privacy-policy-de.html', './privacy-policy-pl.html',
  './privacy-policy-nl.html', './privacy-policy-pt.html', './privacy-policy-sv.html', './privacy-policy-ro.html',
  './terms-of-use.html', './terms-of-use-tr.html', './terms-of-use-es.html', './terms-of-use-fr.html', './terms-of-use-it.html', './terms-of-use-de.html',
  './terms-of-use-pl.html', './terms-of-use-nl.html', './terms-of-use-pt.html', './terms-of-use-sv.html', './terms-of-use-ro.html',
  './js/storage.js', './js/i18n.js', './js/eras.js', './js/lang-packs.js', './js/audio.js', './js/character.js', './js/figure.js', './js/card.js', './js/app.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    // Aynı sitedeki diğer oyunların önbelleklerine dokunma: yalnızca bu oyunun eski sürümlerini sil.
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('turkish-battle-uniforms-') === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) {
    return r || fetch(e.request).then(function (res) {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
