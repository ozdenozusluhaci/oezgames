/* Ana sayfa: Ücretsiz Kütüphane — ücretsiz okunan kitaplar ve sesli kitaplar, dile göre raflarda.
   Veriler adanın ayarlarından gelir (ada/site.config.js: FREE_READS, AUDIOBOOKS), ayrıca bir yere yazmaya gerek yok. */
(function () {
  var host = document.getElementById('kutuphane-list');
  if (!host) return;
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  var T = {
    tr: { title: 'Sesli Kitaplar', sub: 'Yazarın sesinden, hepsi ücretsiz. İlk bölümler herkese açık; tamamını dinlemek ve indirmek için ücretsiz Öz Club üyeliği yeterli (yalnızca e-posta adresi).', rtitle: 'Ücretsiz okunacak kitaplar', rsub: 'İlk bölümler herkese açık; tamamını okumak ve PDF olarak indirmek için ücretsiz Öz Club üyeliği yeterli.', read: 'Oku', listen: 'Dinle', books: 'Kitap', audio: 'Sesli kitap', sh: { tr: 'Türkçe', en: 'İngilizce' } },
    en: { title: 'Audiobooks', sub: 'In the author’s own voice, all free. The first chapters are open to everyone; to hear and download the whole book, just join Öz Club for free (email address only).', rtitle: 'Free books to read', rsub: 'The first chapters are open to everyone; to read the whole book and download the PDF, just join Öz Club for free.', read: 'Read', listen: 'Listen', books: 'Book', audio: 'Audiobook', sh: { tr: 'In Turkish', en: 'In English' } },
    de: { title: 'Hörbücher', sub: 'Mit der Stimme der Autorin, alle kostenlos. Die ersten Kapitel sind für alle offen; für das ganze Hörbuch und die Downloads genügt die kostenlose Öz-Club-Mitgliedschaft (nur E-Mail-Adresse).', rtitle: 'Kostenlose Bücher zum Lesen', rsub: 'Die ersten Kapitel sind für alle offen; für das ganze Buch und das PDF genügt die kostenlose Öz-Club-Mitgliedschaft.', read: 'Lesen', listen: 'Hören', books: 'Buch', audio: 'Hörbuch', sh: { tr: 'Auf Türkisch', en: 'Auf Englisch' } },
    es: { title: 'Audiolibros', sub: 'Con la voz de la autora, todos gratis. Los primeros capítulos están abiertos a todos; para escuchar y descargar el libro completo basta con unirse gratis a Öz Club (solo correo electrónico).', rtitle: 'Libros gratis para leer', rsub: 'Los primeros capítulos están abiertos a todos; para leer el libro completo y descargar el PDF basta con unirse gratis a Öz Club.', read: 'Leer', listen: 'Escuchar', books: 'Libro', audio: 'Audiolibro', sh: { tr: 'En turco', en: 'En inglés' } },
    fr: { title: 'Livres audio', sub: 'Avec la voix de l’autrice, tous gratuits. Les premiers chapitres sont ouverts à tous ; pour écouter et télécharger le livre entier, il suffit de rejoindre gratuitement l’Öz Club (adresse e-mail uniquement).', rtitle: 'Livres gratuits à lire', rsub: 'Les premiers chapitres sont ouverts à tous ; pour lire le livre entier et télécharger le PDF, il suffit de rejoindre gratuitement l’Öz Club.', read: 'Lire', listen: 'Écouter', books: 'Livre', audio: 'Livre audio', sh: { tr: 'En turc', en: 'En anglais' } },
    it: { title: 'Audiolibri', sub: 'Con la voce dell’autrice, tutti gratuiti. I primi capitoli sono aperti a tutti; per ascoltare e scaricare il libro intero basta iscriversi gratis a Öz Club (solo indirizzo e-mail).', rtitle: 'Libri gratuiti da leggere', rsub: 'I primi capitoli sono aperti a tutti; per leggere il libro intero e scaricare il PDF basta iscriversi gratis a Öz Club.', read: 'Leggi', listen: 'Ascolta', books: 'Libro', audio: 'Audiolibro', sh: { tr: 'In turco', en: 'In inglese' } },
    nl: { title: 'Luisterboeken', sub: 'Met de stem van de auteur, allemaal gratis. De eerste hoofdstukken zijn voor iedereen open; voor het hele boek en de downloads is gratis lid worden van Öz Club genoeg (alleen e-mailadres).', rtitle: 'Gratis boeken om te lezen', rsub: 'De eerste hoofdstukken zijn voor iedereen open; voor het hele boek en de pdf is gratis lid worden van Öz Club genoeg.', read: 'Lezen', listen: 'Luisteren', books: 'Boek', audio: 'Luisterboek', sh: { tr: 'In het Turks', en: 'In het Engels' } }
  };
  var U = T[L] || T.en;
  var h = document.getElementById('kutuphane-title'); if (h) h.textContent = U.title;
  var s = document.getElementById('kutuphane-sub'); if (s) s.textContent = U.sub;
  var rt = document.getElementById('okuma-title'); if (rt) rt.textContent = U.rtitle;
  var rs = document.getElementById('okuma-sub'); if (rs) rs.textContent = U.rsub;
  function esc(x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function desc(x) { return x[L] || x.en || x.tr || ''; }
  import('/ada/site.config.js').then(function (m) {
    var items = [];
    (m.FREE_READS || []).forEach(function (x) { if (x.read) items.push({ x: x, b: x.b || 'tr', url: x.read, kind: 'read' }); });
    (m.AUDIOBOOKS || []).forEach(function (x) { if (x.listen) items.push({ x: x, b: x.b || 'tr', url: x.listen, kind: 'listen' }); });
    var order = L === 'tr' ? ['tr', 'en'] : ['en', 'tr'];
    function shelves(list) { return order.map(function (k) {
      var g = list.filter(function (it) { return it.b === k; });
      if (!g.length) return '';
      // audiobooks first inside each shelf, then the books
      g.sort(function (a, b) { return (a.kind === 'listen' ? 0 : 1) - (b.kind === 'listen' ? 0 : 1); });
      return '<h3 class="lib-shelf">' + esc(U.sh[k]) + '</h3><ul class="lib-list">' + g.map(function (it) {
        var x = it.x, cover = x.cover ? '/ada/' + x.cover : '';
        return '<li class="lib-item"><a href="' + esc(it.url) + '">' + (cover ? '<img src="' + esc(cover) + '" alt="" loading="lazy">' : '<span class="lib-ph" aria-hidden="true">' + esc(x.e || '📖') + '</span>') +
          '<span class="lib-tx"><small>' + (it.kind === 'listen' ? '🎧 ' + esc(U.audio) : '📖 ' + esc(U.books)) + '</small><b lang="' + k + '">' + esc(x.n) + '</b><span class="lib-d">' + esc(desc(x)) + '</span>' +
          '<span class="lib-go">' + (it.kind === 'listen' ? esc(U.listen) : esc(U.read)) + ' →</span></span></a></li>';
      }).join('') + '</ul>';
    }).join(''); }
    var rh = document.getElementById('okuma-list');
    if (rh) {
      host.innerHTML = shelves(items.filter(function (it) { return it.kind === 'listen'; }));
      rh.innerHTML = shelves(items.filter(function (it) { return it.kind === 'read'; }));
    } else host.innerHTML = shelves(items);
  }).catch(function () { host.innerHTML = ''; });
})();
