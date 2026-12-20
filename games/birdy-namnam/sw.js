// Eski Birdy Namnam önbelleğini temizler ve kendini kaldırır; oyun artık /games/chiki/ adresinde.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /birdy|namnam/i.test(k); }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.registration.unregister(); })
    .then(function () { return self.clients.matchAll(); })
    .then(function (cs) { cs.forEach(function (c) { c.navigate('/games/chiki/'); }); }));
});
