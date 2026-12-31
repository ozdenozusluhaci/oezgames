/* Ana sayfa: adada olup ana sayfada görünmeyenler.
   1) Diğer kitaplarım: adanın BOOKS listesinden ana sayfadaki rafta ve Ücretsiz Kütüphane'de olmayanlar.
   2) Duyu Bahçesi: bahçedeki oyunlar ve boyama sayfaları, Kara Tahta.
   Metinler adanın dil dosyalarından gelir (ada/site.config.js TEXTS, ada/lang.js MORE_TEXTS). */
(function () {
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  function esc(x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var U = {
    tr: { more: 'Satıştaki kitaplar', moreSub: 'Basılı ve e-kitap olarak satışta olan kitaplar.', buy: 'Amazon’da', gardenSub: 'Dokunarak, dinleyerek ve nefes alarak oynanan sakin oyunlar ve yazdırılabilir sayfalar.' },
    en: { more: 'Books for sale', moreSub: 'Books available in print and as e-books.', buy: 'On Amazon', gardenSub: 'Calm games to play by touch, sound and breath, plus printable pages.' },
    de: { more: 'Bücher im Handel', moreSub: 'Bücher, gedruckt und als E-Book erhältlich.', buy: 'Bei Amazon', gardenSub: 'Ruhige Spiele zum Tasten, Hören und Atmen, dazu Seiten zum Ausdrucken.' },
    es: { more: 'Libros a la venta', moreSub: 'Libros disponibles en papel y como e-book.', buy: 'En Amazon', gardenSub: 'Juegos tranquilos para tocar, escuchar y respirar, y páginas para imprimir.' },
    fr: { more: 'Livres en vente', moreSub: 'Livres disponibles en version imprimée et numérique.', buy: 'Sur Amazon', gardenSub: 'Des jeux calmes à toucher, écouter et respirer, et des pages à imprimer.' },
    it: { more: 'Libri in vendita', moreSub: 'Libri disponibili in versione stampata ed e-book.', buy: 'Su Amazon', gardenSub: 'Giochi tranquilli da toccare, ascoltare e respirare, e pagine da stampare.' },
    nl: { more: 'Boeken te koop', moreSub: 'Boeken, gedrukt en als e-book verkrijgbaar.', buy: 'Bij Amazon', gardenSub: 'Rustige spellen om te voelen, te luisteren en te ademen, en pagina’s om te printen.' }
  }[L] || null;
  if (!U) U = { more: 'Books for sale', moreSub: 'Books available in print and as e-books.', buy: 'On Amazon', gardenSub: 'Calm games to play by touch, sound and breath, plus printable pages.' };

  Promise.all([import('/ada/site.config.js'), import('/ada/lang.js')]).then(function (r) {
    var m = r[0], more = r[1].MORE_TEXTS || {};
    var base = m.TEXTS[L === 'tr' ? 'tr' : 'en'] || {};
    var S = Object.assign({}, m.TEXTS.en || {}, base, more[L] || {});
    function desc(x) { return x[L] || x.en || x.tr || ''; }
    function item(o) {
      var pic = o.cover ? '<img src="' + esc(o.cover) + '" alt="" loading="lazy">' : '<span class="lib-ph" aria-hidden="true" style="background:' + esc(o.c || '#f4ead6') + '">' + esc(o.e || '📖') + '</span>';
      var attrs = o.attrs || '';
      return '<li class="lib-item"><a href="' + esc(o.url) + '"' + attrs + '>' + pic +
        '<span class="lib-tx"><b' + (o.lang ? ' lang="' + o.lang + '"' : '') + '>' + esc(o.t) + '</b><span class="lib-d">' + esc(o.d) + '</span><span class="lib-go">' + esc(o.go) + ' →</span></span></a></li>';
    }

    // 1) Diğer kitaplarım
    var host = document.getElementById('diger-kitaplar-list');
    if (host) {
      var skip = /Luma Resifi|Little Learners|Psychological Architecture/;
      var list = (m.BOOKS || []).filter(function (b) { return !skip.test(b.n) && (b.asin || (b.links && b.links.length)); });
      document.getElementById('diger-kitaplar-title').textContent = U.more;
      document.getElementById('diger-kitaplar-sub').textContent = U.moreSub;
      host.innerHTML = '<ul class="lib-list">' + list.map(function (b) {
        var url = b.asin ? 'https://www.amazon.com/dp/' + b.asin : b.links[0].url;
        var go = b.asin ? U.buy : b.links.map(function (l) { return l.label; }).join(' · ');
        var t = /tüm kitaplarım/.test(b.n) ? (L === 'tr' ? b.n : 'Amazon · ' + (b.en || b.n).replace(/\.$/, '')) : b.n;
        return item({ url: url, t: t, d: desc(b), go: go, e: b.e, c: b.c, lang: b.b === 'tr' || b.b === 'en' ? b.b : '', attrs: ' rel="noopener"' });
      }).join('') + '</ul>';
    }

    // 2) Duyu Bahçesi
    var g = document.getElementById('bahce-list');
    if (g) {
      document.getElementById('bahce-title').textContent = S.garden || 'Duyu Bahçesi';
      document.getElementById('bahce-sub').textContent = U.gardenSub;
      var q = '?lang=' + L;
      var ROOM = {"tr": ["Etkinlik ve Boyama Odası", "Aileler için 120 erişilebilir evde oyun ve 40 yazdırılabilir boyama sayfası. Görmeyen ve az gören, işitmeyen ve az işiten çocuklara uyarlamalarla."], "en": ["Activity & Colouring Room", "120 accessible play activities for families and 40 printable colouring pages. With adaptations for blind and low-vision, deaf and hard-of-hearing children."], "de": ["Aktivitäts- und Malzimmer", "120 barrierearme Spielideen für Familien und 40 Ausmalbilder zum Drucken (auf Englisch)."], "es": ["Sala de actividades y colorear", "120 actividades de juego accesibles para familias y 40 láminas para colorear. Con adaptaciones para niños ciegos y con baja visión, sordos y con hipoacusia."], "fr": ["Salle d’activités et de coloriage", "120 activités de jeu accessibles pour les familles et 40 coloriages à imprimer (en anglais)."], "it": ["Stanza delle attività e da colorare", "120 attività di gioco accessibili per le famiglie e 40 disegni da colorare stampabili (in inglese)."], "nl": ["Activiteiten- en kleurkamer", "120 toegankelijke speelactiviteiten voor gezinnen en 40 kleurplaten om te printen (in het Engels)."]}[(document.documentElement.lang||"tr").slice(0,2)] || null;
            var games = [
        { url: '/bahce/nefes/' + q, t: S.breathT, d: S.breathD, e: '💭', c: '#9AD0E6' },
        { url: '/bahce/ses/' + q, t: S.soundT, d: S.soundD, e: '🎧', c: '#F6E27A' },
        { url: '/bahce/muzik/' + q, t: S.musicT, d: S.musicD, e: '🎵', c: '#F6B26B' },
        { url: '/bahce/kum/' + q, t: S.sandT, d: S.sandD, e: '⏳', c: '#E9B65C' },
        { url: '/bahce/sonsuz/' + q, t: S.snailT, d: S.snailD, e: '🐌', c: '#9fd77a' },
        ROOM && { url: '/etkinlik/?lang=' + (L === 'tr' || L === 'es' ? L : 'en'), t: ROOM[0], d: ROOM[1], cover: '/etkinlik/sablon/k-47.jpg' },
        { url: '/bahce/aktivite/' + q, t: S.actT, d: S.actD, cover: '/bahce/aktivite/dev-yapraklar/kart.png' },
        { url: '/ogren/tahta/' + q, t: S.chalk, d: S.chalkD, e: '🖍', c: '#2f4b3f' }
      ].filter(function (x) { return x && x.t; });
      var pdfs = [
        { url: '/bahce/boyama/sembol-bahcesi-boyama.pdf', t: S.colorT, d: S.colorD, cover: '/ada/covers/sembol-bahcesi.jpg' },
        { url: '/bahce/boyama/hayvanlar-alemi-boyama.pdf', t: S.animalT, d: S.animalD, cover: '/ada/covers/hayvanlar-alemi.jpg' }
      ].filter(function (x) { return x.t; });
      var open = String(S.open || 'Aç').replace(/[▶⟶→]/g, '').trim(), pdf = String(S.pdf || 'PDF').replace(/⬇/g, '').trim();
      g.innerHTML = '<ul class="lib-list">' +
        games.map(function (x) { x.go = open; return item(x); }).join('') +
        pdfs.map(function (x) { x.go = pdf; x.attrs = ' download data-club="boyama"'; return item(x); }).join('') + '</ul>';
      (function () {
        var st = document.querySelector('#sahne .wrap'); var own = (m.SONGS || []).filter(function (x) { return !x.family; });
        if (!st || !own.length || st.querySelector('.songs-home')) return;
        var ST = { tr: 'Şarkılarım', en: 'My songs', de: 'Meine Lieder', es: 'Mis canciones', fr: 'Mes chansons', it: 'Le mie canzoni', nl: 'Mijn liedjes' };
        var CR = { tr: 'Söz ve müzik: Özden Öz Uslu', en: 'Words and music: Özden Öz Uslu', de: 'Text und Musik: Özden Öz Uslu', es: 'Letra y música: Özden Öz Uslu', fr: 'Paroles et musique : Özden Öz Uslu', it: 'Testo e musica: Özden Öz Uslu', nl: 'Tekst en muziek: Özden Öz Uslu' };
        var PL = { tr: 'Klibi oynat', en: 'Play the music video', de: 'Musikvideo abspielen', es: 'Reproducir el videoclip', fr: 'Lire le clip', it: 'Riproduci il videoclip', nl: 'Videoclip afspelen' };
        var LYR = { tr: 'Şarkı sözleri', en: 'Lyrics', de: 'Text', es: 'Letra', fr: 'Paroles', it: 'Testo', nl: 'Songtekst' };
        var es = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
        var box = document.createElement('div'); box.className = 'songs-home'; box.style.marginTop = '28px';
        box.innerHTML = '<h3 style="margin:0 0 12px">🎵 ' + (ST[L] || ST.en) + '</h3>' + own.map(function (x) {
          return '<div style="max-width:760px;margin:0 0 20px"><h4 style="margin:0 0 4px">' + es(x.title) + ' <span style="font-weight:400">(' + es(x.dur) + ')</span></h4><p style="margin:0 0 8px">' + es(desc(x)) + '</p>' +
            (x.youtube ? '<button type="button" class="yt-facade" data-yt="' + x.youtube + '" data-title="' + es(x.title) + ' – YouTube" aria-label="' + (PL[L] || PL.en) + ': ' + es(x.title) + ' (YouTube)" style="position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;border-radius:12px;overflow:hidden;background:#000 url(' + x.poster + ') center/cover;cursor:pointer;margin-bottom:8px"><span aria-hidden="true" style="position:absolute;inset:0;margin:auto;width:78px;height:56px;border-radius:16px;background:rgba(204,0,0,.92);color:#fff;font-size:28px;display:flex;align-items:center;justify-content:center">▶</span></button>' : '') +
            '<audio controls preload="none" src="' + x.src + '" aria-label="' + es(x.title) + '" style="width:100%"></audio>' +
            '<details style="margin-top:6px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center">' + (LYR[L] || LYR.en) + '</summary><div lang="' + x.lang + '" style="white-space:pre-line;line-height:1.6">' + es(x.lyrics) + '</div></details></div>';
        }).join('');
        var v0 = st.querySelector('.videos'); if (v0) st.insertBefore(box, v0); else st.appendChild(box); box.style.marginTop = '8px'; box.style.marginBottom = '24px';
      })();
      var fam = (m.SONGS || []).filter(function (x) { return x.family; });
      if (fam.length) {
        var FT = { tr: 'Aile şarkıları', en: 'Family songs', de: 'Familienlieder', es: 'Canciones en familia', fr: 'Chansons en famille', it: 'Canzoni per la famiglia', nl: 'Familieliedjes' };
        var LY = { tr: 'Şarkı sözleri', en: 'Lyrics', de: 'Text', es: 'Letra', fr: 'Paroles', it: 'Testo', nl: 'Songtekst' };
        var e = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
        var famHost = document.querySelector('#sahne .songs-home') || g; famHost.insertAdjacentHTML('beforeend', '<h3 style="margin:28px 0 12px">🎵 ' + (FT[L] || FT.en) + '</h3><ul class="lib-list">' + fam.map(function (x) {
          return '<li style="display:block"><h4 style="margin:0 0 4px">' + e(x.title) + ' <span style="font-weight:400">(' + e(x.dur) + ')</span></h4><p style="margin:0 0 8px">' + e(desc(x)) + '</p>' +
            '<audio controls preload="none" src="' + x.src + '" aria-label="' + e(x.title) + '" style="width:100%"></audio>' +
            '<details style="margin-top:6px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center">' + (LY[L] || LY.en) + '</summary><div lang="tr" style="white-space:pre-line;line-height:1.6">' + e(x.lyrics) + '</div></details></li>';
        }).join('') + '</ul>');
      }
    }
  }).catch(function () { /* ada ayarları yüklenemezse bölümler boş kalır */ });
})();

/* Yol haritası: ana sayfada üç büyük kapı (Kitaplar · Oyunlar · Sahne ve Sinema).
   Kapı -> seçim menüsü -> liste. Her ekranda "Geri" ve "Ana sayfa"; telefonun geri tuşu da bir önceki ekrana döner. */
(function () {
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  var main = document.getElementById('main'); if (!main || !document.getElementById('sahne')) return;
  var X = {
    tr: { room: 'Etkinlik ve boyama odası', roomD: '120 etkinlik · 40 boyama sayfası', free: 'Ücretsiz', listen: 'Dinle', pcsense: 'Bilgisayar ve duyu oyunları', ns: '{s} şarkı · {f} çizgi film', back: 'Geri', home: 'Ana sayfa', books: 'Kitaplar', games: 'Oyunlar', show: 'Sahne ve Sinema', read: 'Oku', play: 'Oyna', watch: 'İzle', ebook: 'E-kitaplar', audio: 'Sesli kitaplar', sale: 'Satıştaki kitaplar', pc: 'Bilgisayar oyunları', sense: 'Duyu oyunları', fam: 'Aile için', all: 'Herkes için', teen: 'Gençler ve yetişkinler için', every: 'Bütün oyunlar', stage: 'Sahne ve şarkılar', cinema: 'Sinema', cinemaD: 'Çizgi filmler', stageD: 'Stand-up ve şarkılar', nb: '{n} kitap', ng: '{n} oyun', ne: '{e} e-kitap · {a} sesli kitap', pick: 'Birini seçin', nav: 'Özden Studio’nun bölümleri' },
    en: { room: 'Activity & colouring room', roomD: '120 activities · 40 colouring pages', free: 'Free', listen: 'Listen', pcsense: 'Computer and sensory games', ns: '{s} songs · {f} cartoons', back: 'Back', home: 'Home', books: 'Books', games: 'Games', show: 'Stage & Cinema', read: 'Read', play: 'Play', watch: 'Watch', ebook: 'E-books', audio: 'Audiobooks', sale: 'Books for sale', pc: 'Computer games', sense: 'Sensory games', fam: 'For families', all: 'For everyone', teen: 'For teens and adults', every: 'All games', stage: 'Stage & songs', cinema: 'Cinema', cinemaD: 'Cartoons', stageD: 'Stand-up and songs', nb: '{n} books', ng: '{n} games', ne: '{e} e-books · {a} audiobooks', pick: 'Choose one', nav: 'Özden Studio sections' },
    de: { room: 'Aktivitäts- und Malzimmer', roomD: '120 Aktivitäten · 40 Ausmalbilder (Englisch)', free: 'Kostenlos', listen: 'Hören', pcsense: 'Computer- und Sinnesspiele', ns: '{s} Lieder · {f} Zeichentrickfilme', back: 'Zurück', home: 'Startseite', books: 'Bücher', games: 'Spiele', show: 'Bühne & Kino', read: 'Lesen', play: 'Spielen', watch: 'Ansehen', ebook: 'E-Books', audio: 'Hörbücher', sale: 'Bücher im Handel', pc: 'Computerspiele', sense: 'Sinnesspiele', fam: 'Für Familien', all: 'Für alle', teen: 'Für Jugendliche und Erwachsene', every: 'Alle Spiele', stage: 'Bühne & Lieder', cinema: 'Kino', cinemaD: 'Zeichentrickfilme', stageD: 'Stand-up und Lieder', nb: '{n} Bücher', ng: '{n} Spiele', ne: '{e} E-Books · {a} Hörbücher', pick: 'Bitte wählen', nav: 'Bereiche von Özden Studio' },
    es: { room: 'Sala de actividades y colorear', roomD: '120 actividades · 40 láminas para colorear', free: 'Gratis', listen: 'Escuchar', pcsense: 'Juegos de ordenador y sensoriales', ns: '{s} canciones · {f} dibujos animados', back: 'Atrás', home: 'Inicio', books: 'Libros', games: 'Juegos', show: 'Escenario y cine', read: 'Leer', play: 'Jugar', watch: 'Ver', ebook: 'Libros electrónicos', audio: 'Audiolibros', sale: 'Libros a la venta', pc: 'Juegos de ordenador', sense: 'Juegos sensoriales', fam: 'Para familias', all: 'Para todos', teen: 'Para jóvenes y adultos', every: 'Todos los juegos', stage: 'Escenario y canciones', cinema: 'Cine', cinemaD: 'Dibujos animados', stageD: 'Stand-up y canciones', nb: '{n} libros', ng: '{n} juegos', ne: '{e} e-books · {a} audiolibros', pick: 'Elige uno', nav: 'Secciones de Özden Studio' },
    fr: { room: 'Salle d’activités et de coloriage', roomD: '120 activités · 40 coloriages (en anglais)', free: 'Gratuit', listen: 'Écouter', pcsense: 'Jeux vidéo et sensoriels', ns: '{s} chansons · {f} dessins animés', back: 'Retour', home: 'Accueil', books: 'Livres', games: 'Jeux', show: 'Scène et cinéma', read: 'Lire', play: 'Jouer', watch: 'Regarder', ebook: 'Livres numériques', audio: 'Livres audio', sale: 'Livres en vente', pc: 'Jeux vidéo', sense: 'Jeux sensoriels', fam: 'Pour les familles', all: 'Pour tous', teen: 'Pour ados et adultes', every: 'Tous les jeux', stage: 'Scène et chansons', cinema: 'Cinéma', cinemaD: 'Dessins animés', stageD: 'Stand-up et chansons', nb: '{n} livres', ng: '{n} jeux', ne: '{e} livres numériques · {a} livres audio', pick: 'Choisissez', nav: 'Sections d’Özden Studio' },
    it: { room: 'Stanza attività e colorare', roomD: '120 attività · 40 disegni (in inglese)', free: 'Gratis', listen: 'Ascolta', pcsense: 'Videogiochi e giochi sensoriali', ns: '{s} canzoni · {f} cartoni animati', back: 'Indietro', home: 'Home', books: 'Libri', games: 'Giochi', show: 'Palco e cinema', read: 'Leggi', play: 'Gioca', watch: 'Guarda', ebook: 'E-book', audio: 'Audiolibri', sale: 'Libri in vendita', pc: 'Videogiochi', sense: 'Giochi sensoriali', fam: 'Per famiglie', all: 'Per tutti', teen: 'Per ragazzi e adulti', every: 'Tutti i giochi', stage: 'Palco e canzoni', cinema: 'Cinema', cinemaD: 'Cartoni animati', stageD: 'Stand-up e canzoni', nb: '{n} libri', ng: '{n} giochi', ne: '{e} e-book · {a} audiolibri', pick: 'Scegli', nav: 'Sezioni di Özden Studio' },
    nl: { room: 'Activiteiten- en kleurkamer', roomD: '120 activiteiten · 40 kleurplaten (Engels)', free: 'Gratis', listen: 'Luister', pcsense: 'Computer- en zintuigspellen', ns: '{s} liedjes · {f} tekenfilms', back: 'Terug', home: 'Home', books: 'Boeken', games: 'Spellen', show: 'Podium en bioscoop', read: 'Lees', play: 'Speel', watch: 'Kijk', ebook: 'E-boeken', audio: 'Luisterboeken', sale: 'Boeken te koop', pc: 'Computerspellen', sense: 'Zintuigspellen', fam: 'Voor gezinnen', all: 'Voor iedereen', teen: 'Voor tieners en volwassenen', every: 'Alle spellen', stage: 'Podium en liedjes', cinema: 'Bioscoop', cinemaD: 'Tekenfilms', stageD: 'Stand-up en liedjes', nb: '{n} boeken', ng: '{n} spellen', ne: '{e} e-boeken · {a} luisterboeken', pick: 'Kies er een', nav: 'Onderdelen van Özden Studio' }
  }[L] || null;
  if (!X) return;
  function f(s, o) { return s.replace(/\{(\w)\w*\}/g, function (m, k) { return o[k] != null ? o[k] : ''; }); }
  function cnt(sel) { return document.querySelectorAll(sel).length; }
  var games = (window.SITE && window.SITE.games) || [];
  function gc(c) { return games.filter(function (g) { return !c || g.cat === c; }).length; }
  var C = {
    okuma: function () { return cnt('#okuma-list .lib-item'); },
    kutuphane: function () { return cnt('#kutuphane-list .lib-item'); },
    satis: function () { return cnt('#kitaplar [data-books] > .book') + cnt('#diger-kitaplar-list .lib-item'); },
    bahce: function () { return cnt('#bahce-list .lib-item'); }
  };
  var CINEMA = '/sinema/?lang=' + L;
  // menus: id -> {title, parent, items:[route, icon, label, desc()]}
  var M = {
    kitap: { t: X.books, p: '', it: [['okuma', '📖', X.ebook, function () { return f(X.nb, { n: C.okuma() }); }], ['kutuphane', '🎧', X.audio, function () { return f(X.nb, { n: C.kutuphane() }); }], ['satis', '🛒', X.sale, function () { return f(X.nb, { n: C.satis() }); }]] },
    oyun: { t: X.games, p: '', it: [['oyun-sec', '🎮', X.pc, function () { return f(X.ng, { n: gc('') }); }], ['bahce', '🌸', X.sense, function () { return f(X.ng, { n: C.bahce() }); }], ['/etkinlik/?lang=' + (L === 'tr' || L === 'es' ? L : 'en'), '🎨', X.room, function () { return X.roomD; }]] },
    'oyun-sec': { t: X.pc, p: 'oyun', it: [['oyun-kids', '👨‍👩‍👧', X.fam, function () { return f(X.ng, { n: gc('kids') }); }], ['oyun-all', '🌍', X.all, function () { return f(X.ng, { n: gc('all') }); }], ['oyun-teen', '🧩', X.teen, function () { return f(X.ng, { n: gc('teen') }); }], ['oyun-hepsi', '🎮', X.every, function () { return f(X.ng, { n: gc('') }); }]] },
    izle: { t: X.show, p: '', it: [['sahne', '🎤', X.stage, function () { return X.stageD; }], [CINEMA, '🎬', X.cinema, function () { return X.cinemaD; }]] }
  };
  // list screens: route -> [section ids, parent menu, game category]
  var S = { okuma: [['okuma', 'kitaplar', 'diger-kitaplar'], ''], kutuphane: [['kutuphane'], ''], satis: [['kitaplar', 'diger-kitaplar'], 'kitap'], kitaplar: [['kitaplar', 'okuma', 'diger-kitaplar'], 'kitap'],
    bahce: [['bahce'], 'oyun'], sahne: [['sahne'], 'izle'], oyunlar: [['oyunlar'], 'oyun-sec', ''],
    'oyun-kids': [['oyunlar'], 'oyun-sec', 'kids'], 'oyun-all': [['oyunlar'], 'oyun-sec', 'all'], 'oyun-teen': [['oyunlar'], 'oyun-sec', 'teen'], 'oyun-hepsi': [['oyunlar'], 'oyun-sec', ''] };
  var secs = [].slice.call(main.children).filter(function (el) { return el.tagName !== 'SCRIPT'; });
  var menu = document.createElement('section'); menu.id = 'yol'; menu.className = 'yol'; menu.hidden = true; main.insertBefore(menu, main.firstChild);
  var stack = [], cur = null, lastLink = null;
  // the three doors
  var nav = document.querySelector('.doors');
  var FILMS = 2; // cartoons on the cinema page (sinema/index.html)
  function doors() {
    if (!nav) return;
    nav.setAttribute('aria-label', X.nav);
    var e = C.okuma(), a = C.kutuphane(), songs = cnt('#sahne audio');
    nav.innerHTML = '<ul class="doors3">' + [
      ['okuma', '📖', X.ebook, e, X.free, X.read],
      ['kutuphane', '🎧', X.audio, a, X.free, X.listen],
      ['oyun', '🎮', X.games, gc('') + C.bahce(), X.pcsense, X.play],
      ['izle', '🎤', X.show, songs + FILMS, f(X.ns, { s: songs, f: FILMS }), X.watch]
    ].map(function (d) {
      return '<li><a href="#' + d[0] + '"' + (d[3] ? ' aria-label="' + d[2] + ', ' + d[3] + '. ' + d[4] + '. ' + d[5] + '"' : '') + '><span class="top"><span class="di" aria-hidden="true">' + d[1] + '</span>' + (d[3] ? '<span class="num" aria-hidden="true">' + d[3] + '</span>' : '') + '</span><b>' + d[2] + '</b><small>' + d[4] + '</small><span class="go">' + d[5] + ' →</span></a></li>';
    }).join('') + '</ul>';
  }
  doors(); setTimeout(doors, 1500); setTimeout(doors, 4000);
  function bar() {
    var b = document.createElement('div'); b.className = 'solo-bar';
    b.innerHTML = '<div class="wrap"><button type="button" class="btn solo-back">⟵ ' + X.back + '</button> <button type="button" class="btn solo-home">🏠 ' + X.home + '</button></div>';
    b.querySelector('.solo-back').addEventListener('click', function () {
      if (stack.length > 1) history.back();
      else { var p = (M[cur] && M[cur].p) || (S[cur] && S[cur][1]) || 'top'; location.hash = p || 'top'; }
    });
    b.querySelector('.solo-home').addEventListener('click', function () { location.hash = 'top'; });
    return b;
  }
  function show(ids) {
    document.documentElement.classList.add('solo');
    secs.forEach(function (s) { s.hidden = ids.indexOf(s.id) < 0; });
    menu.hidden = ids.indexOf('yol') < 0;
    var old = document.querySelector('.solo-bar'); if (old) old.remove();
    var first = document.getElementById(ids[0]); first.parentNode.insertBefore(bar(), first);
    window.scrollTo(0, 0); setTimeout(function () { window.scrollTo(0, 0); }, 60);
    var h = first.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function apply() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (M[id]) {
      cur = id; var m = M[id];
      menu.innerHTML = '<div class="wrap"><div class="head"><h2>' + m.t + '</h2></div><p class="sub">' + X.pick + '</p><ul class="yol-list">' + m.it.map(function (x) {
        return '<li><a href="' + (x[0].charAt(0) === '/' ? x[0] : '#' + x[0]) + '"><span class="di" aria-hidden="true">' + x[1] + '</span><b>' + x[2] + '</b><small>' + x[3]() + '</small><span class="go" aria-hidden="true">→</span></a></li>';
      }).join('') + '</ul></div>';
      show(['yol']);
      setTimeout(function () { if (cur !== id) return; var sm = menu.querySelectorAll('.yol-list small'); m.it.forEach(function (x, k) { if (sm[k]) sm[k].textContent = x[3](); }); }, 1800);
    } else if (S[id]) {
      cur = id; show(S[id][0]);
      if (S[id][2] != null) { var cb = document.querySelector('[data-cat="' + S[id][2] + '"]'); if (cb && cb.getAttribute('aria-pressed') !== 'true') cb.click(); var h = document.querySelector('#oyunlar h2'); if (h) h.focus({ preventScroll: true }); }
    } else if (cur || document.documentElement.classList.contains('solo')) {
      cur = null; stack = [];
      document.documentElement.classList.remove('solo');
      secs.forEach(function (s) { s.hidden = false; }); menu.hidden = true;
      var old = document.querySelector('.solo-bar'); if (old) old.remove();
      var target = id && document.getElementById(id);
      if (target && id !== 'top') target.scrollIntoView();
      else { var d = document.querySelector('.hero-doors') || document.getElementById('top'); if (d) d.scrollIntoView({ block: 'start' }); if (lastLink && document.contains(lastLink)) lastLink.focus({ preventScroll: true }); }
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if ((M[id] || S[id]) && !cur) lastLink = a;
    if ((M[id] || S[id]) && location.hash === '#' + id) { e.preventDefault(); apply(); }
  });
  window.addEventListener('hashchange', function () {
    var id = location.hash.slice(1);
    if (M[id] || S[id]) { if (stack.length > 1 && stack[stack.length - 2] === id) stack.pop(); else stack.push(id); }
    apply();
  });
  if (M[location.hash.slice(1)] || S[location.hash.slice(1)]) { stack.push(location.hash.slice(1)); apply(); }
})();

/* YouTube klip: sayfa açılınca hiçbir şey yüklenmez; kapak bir düğmedir, basınca oynatıcı gelir.
   Oynatıcının üstünde "Videoyu kapat" düğmesi var; video bitince kendiliğinden kapanır (YouTube'un öneri ekranı çıkmaz).
   Oynatıcı korumalı çerçevede açılır: YouTube logosuna dokunmak sitenin dışına, YouTube'a götürmez. */
(function () {
  if (window.__oezYT) return; window.__oezYT = 1;
  var CL = { tr: 'Videoyu kapat', en: 'Close video', de: 'Video schließen', es: 'Cerrar vídeo', fr: 'Fermer la vidéo', it: 'Chiudi il video', nl: 'Video sluiten' };
  var open = [];
  function close(rec) {
    if (!rec.box.parentNode) return;
    rec.box.replaceWith(rec.btn); rec.btn.focus();
    open = open.filter(function (r) { return r !== rec; });
  }
  window.addEventListener('message', function (e) {
    if (!/youtube(-nocookie)?\.com$/.test((e.origin || '').replace(/^https?:\/\/(www\.)?/, ''))) return;
    var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    if (!d) return;
    var st = d.info && d.info.playerState != null ? d.info.playerState : (d.event === 'onStateChange' ? d.info : null);
    if (st === 0) open.forEach(function (rec) { if (rec.f.contentWindow === e.source) close(rec); });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.yt-facade'); if (!b) return;
    var L = (document.documentElement.lang || 'tr').slice(0, 2);
    var box = document.createElement('div'); box.className = 'yt-box'; box.style.cssText = 'margin-bottom:8px';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn yt-close';
    c.textContent = '✕ ' + (CL[L] || CL.en);
    c.style.cssText = 'display:inline-flex;align-items:center;min-height:48px;padding:10px 18px;margin:0 0 8px;border-radius:999px;border:0;background:#14213D;color:#fbf6ec;font-weight:700;font-size:1rem;cursor:pointer';
    var w = document.createElement('div'); w.style.cssText = 'position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '&hl=' + L;
    f.title = b.getAttribute('data-title');
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    w.appendChild(f); box.appendChild(c); box.appendChild(w);
    var rec = { box: box, btn: b, f: f }; open.push(rec);
    c.addEventListener('click', function () { close(rec); });
    f.addEventListener('load', function () { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (x) {} });
    b.replaceWith(box); c.focus();
  });
})();

/* Siteyi paylaş: telefonda telefonun kendi paylaşım menüsü (WhatsApp, Instagram…), bilgisayarda bağlantıyı kopyalar. */
(function () {
  var host = document.querySelector('.hero-doors'); if (!host || document.querySelector('.share-site')) return;
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  var T = {
    tr: ['Siteyi paylaş', 'Bağlantı kopyalandı', 'Özden Öz Uslu: ücretsiz e-kitaplar, sesli kitaplar, oyunlar, şarkılar ve çizgi filmler. Birlikte öğrenelim, üretelim ve hayatı güzelleştirelim.'],
    en: ['Share this site', 'Link copied', 'Özden Öz Uslu: free e-books, audiobooks, games, songs and cartoons.'],
    de: ['Seite teilen', 'Link kopiert', 'Özden Öz Uslu: kostenlose E-Books, Hörbücher, Spiele, Lieder und Zeichentrickfilme.'],
    es: ['Compartir el sitio', 'Enlace copiado', 'Özden Öz Uslu: libros electrónicos, audiolibros, juegos, canciones y dibujos animados gratis.'],
    fr: ['Partager le site', 'Lien copié', 'Özden Öz Uslu : livres numériques, livres audio, jeux, chansons et dessins animés gratuits.'],
    it: ['Condividi il sito', 'Link copiato', 'Özden Öz Uslu: e-book, audiolibri, giochi, canzoni e cartoni animati gratuiti.'],
    nl: ['Deel deze site', 'Link gekopieerd', 'Özden Öz Uslu: gratis e-boeken, luisterboeken, spellen, liedjes en tekenfilms.']
  }[L] || null; if (!T) return;
  var url = location.origin + (L === 'tr' ? '/' : '/' + L + '/');
  var w = document.createElement('p'); w.className = 'share-site'; w.style.cssText = 'text-align:center;margin:18px 0 0';
  w.innerHTML = '<button type="button" class="btn" style="min-height:48px;padding:10px 22px;border-radius:999px;border:2px solid #14213D;background:transparent;color:inherit;font-weight:700;font-size:1rem;cursor:pointer">🔗 ' + T[0] + '</button> <span role="status" aria-live="polite" style="margin-left:8px"></span>';
  var b = w.querySelector('button'), st = w.querySelector('span');
  b.addEventListener('click', function () {
    if (navigator.share) { navigator.share({ title: 'Özden Öz Uslu', text: T[2], url: url }).catch(function () {}); return; }
    var done = function () { st.textContent = T[1]; setTimeout(function () { st.textContent = ''; }, 3000); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('', url); });
    else prompt('', url);
  });
  host.appendChild(w);
})();

/* Vitrin: mağaza "çok yakında" duyurusu (kapılarin altında, paylaş düğmesinin üstünde). */
(function () {
  var host = document.querySelector('.hero-doors'); if (!host || document.querySelector('.vitrin-soon')) return;
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  var T = {
    tr: ['Mağaza', 'Çok yakında', 'Kitaplardaki ve oyunlardaki karakterlerin peluş oyuncakları, tişörtler, kupalar ve hediyelik eşyalar.'],
    en: ['Shop', 'Coming soon', 'Plush toys of the characters from the books and games, T-shirts, mugs and gifts.'],
    de: ['Shop', 'Demnächst', 'Plüschtiere der Figuren aus den Büchern und Spielen, T-Shirts, Tassen und Geschenke.'],
    es: ['Tienda', 'Muy pronto', 'Peluches de los personajes de los libros y juegos, camisetas, tazas y regalos.'],
    fr: ['Boutique', 'Bientôt', 'Peluches des personnages des livres et des jeux, t-shirts, mugs et cadeaux.'],
    it: ['Negozio', 'Prossimamente', 'Peluche dei personaggi dei libri e dei giochi, magliette, tazze e regali.'],
    nl: ['Winkel', 'Binnenkort', 'Knuffels van de personages uit de boeken en spellen, T-shirts, mokken en cadeaus.']
  }[L]; if (!T) return;
  var w = document.createElement('div'); w.className = 'vitrin-soon';
  w.innerHTML = '<span class="vs-ic" aria-hidden="true">🛍️</span><span class="vs-tx"><strong>' + T[0] + '</strong> <span class="vs-tag">' + T[1] + '</span><br><span class="vs-d">' + T[2] + '</span></span>';
  var sh = host.querySelector('.share-site');
  if (sh) host.insertBefore(w, sh); else host.appendChild(w);
})();
