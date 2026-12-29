/* Ana sayfa: Ücretsiz Kütüphane — ücretsiz okunan kitaplar ve sesli kitaplar, dile göre raflarda.
   Veriler adanın ayarlarından gelir (ada/site.config.js: FREE_READS, AUDIOBOOKS), ayrıca bir yere yazmaya gerek yok. */
(function () {
  var host = document.getElementById('kutuphane-list');
  if (!host) return;
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  var T = {
    tr: { title: 'Ücretsiz Kütüphane', sub: 'Okunacak kitaplar ve sesli kitaplar, hepsi ücretsiz. Her kitabın ilk bölümleri herkese açık; tamamını okumak, dinlemek ve indirmek için ücretsiz Öz Club üyeliği yeterli (yalnızca e-posta adresi).', read: 'Oku', listen: 'Dinle', books: 'Kitap', audio: 'Sesli kitap', sh: { tr: 'Türkçe', en: 'İngilizce' } },
    en: { title: 'Free Library', sub: 'Books to read and audiobooks to listen to, all free. The first chapters of every book are open to everyone; to read, hear and download the whole book, just join Öz Club for free (email address only).', read: 'Read', listen: 'Listen', books: 'Book', audio: 'Audiobook', sh: { tr: 'In Turkish', en: 'In English' } },
    de: { title: 'Freie Bibliothek', sub: 'Bücher zum Lesen und Hörbücher, alle kostenlos. Die ersten Kapitel jedes Buches sind für alle offen; für das ganze Buch und die Downloads genügt die kostenlose Öz-Club-Mitgliedschaft (nur E-Mail-Adresse).', read: 'Lesen', listen: 'Hören', books: 'Buch', audio: 'Hörbuch', sh: { tr: 'Auf Türkisch', en: 'Auf Englisch' } },
    es: { title: 'Biblioteca libre', sub: 'Libros para leer y audiolibros, todos gratis. Los primeros capítulos de cada libro están abiertos a todos; para el libro completo y las descargas basta con unirse gratis a Öz Club (solo correo electrónico).', read: 'Leer', listen: 'Escuchar', books: 'Libro', audio: 'Audiolibro', sh: { tr: 'En turco', en: 'En inglés' } },
    fr: { title: 'Bibliothèque libre', sub: 'Des livres à lire et des livres audio, tous gratuits. Les premiers chapitres de chaque livre sont ouverts à tous ; pour le livre entier et les téléchargements, il suffit de rejoindre gratuitement l’Öz Club (adresse e-mail seulement).', read: 'Lire', listen: 'Écouter', books: 'Livre', audio: 'Livre audio', sh: { tr: 'En turc', en: 'En anglais' } },
    it: { title: 'Biblioteca libera', sub: 'Libri da leggere e audiolibri, tutti gratuiti. I primi capitoli di ogni libro sono aperti a tutti; per il libro intero e i download basta iscriversi gratis a Öz Club (solo indirizzo e-mail).', read: 'Leggi', listen: 'Ascolta', books: 'Libro', audio: 'Audiolibro', sh: { tr: 'In turco', en: 'In inglese' } },
    nl: { title: 'Vrije bibliotheek', sub: 'Boeken om te lezen en luisterboeken, allemaal gratis. De eerste hoofdstukken van elk boek zijn voor iedereen open; voor het hele boek en de downloads is gratis lid worden van Öz Club genoeg (alleen e-mailadres).', read: 'Lezen', listen: 'Luisteren', books: 'Boek', audio: 'Luisterboek', sh: { tr: 'In het Turks', en: 'In het Engels' } }
  };
  var U = T[L] || T.en;
  var h = document.getElementById('kutuphane-title'); if (h) h.textContent = U.title;
  var s = document.getElementById('kutuphane-sub'); if (s) s.textContent = U.sub;
  function esc(x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function desc(x) { return x[L] || x.en || x.tr || ''; }
  import('/ada/site.config.js').then(function (m) {
    var items = [];
    (m.FREE_READS || []).forEach(function (x) { if (x.read) items.push({ x: x, b: x.b || 'tr', url: x.read, kind: 'read' }); });
    (m.AUDIOBOOKS || []).forEach(function (x) { if (x.listen) items.push({ x: x, b: x.b || 'tr', url: x.listen, kind: 'listen' }); });
    var order = L === 'tr' ? ['tr', 'en'] : ['en', 'tr'];
    host.innerHTML = order.map(function (k) {
      var g = items.filter(function (it) { return it.b === k; });
      if (!g.length) return '';
      // audiobooks first inside each shelf, then the books
      g.sort(function (a, b) { return (a.kind === 'listen' ? 0 : 1) - (b.kind === 'listen' ? 0 : 1); });
      return '<h3 class="lib-shelf">' + esc(U.sh[k]) + '</h3><ul class="lib-list">' + g.map(function (it) {
        var x = it.x, cover = x.cover ? '/ada/' + x.cover : '';
        return '<li class="lib-item"><a href="' + esc(it.url) + '">' + (cover ? '<img src="' + esc(cover) + '" alt="" loading="lazy">' : '<span class="lib-ph" aria-hidden="true">' + esc(x.e || '📖') + '</span>') +
          '<span class="lib-tx"><small>' + (it.kind === 'listen' ? '🎧 ' + esc(U.audio) : '📖 ' + esc(U.books)) + '</small><b lang="' + k + '">' + esc(x.n) + '</b><span class="lib-d">' + esc(desc(x)) + '</span>' +
          '<span class="lib-go">' + (it.kind === 'listen' ? esc(U.listen) : esc(U.read)) + ' →</span></span></a></li>';
      }).join('') + '</ul>';
    }).join('');
  }).catch(function () { host.innerHTML = ''; });
})();
