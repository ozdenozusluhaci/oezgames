/* Ana sayfa: adada olup ana sayfada görünmeyenler.
   1) Diğer kitaplarım: adanın BOOKS listesinden ana sayfadaki rafta ve Ücretsiz Kütüphane'de olmayanlar.
   2) Duyu Bahçesi: bahçedeki oyunlar ve boyama sayfaları, Kara Tahta.
   Metinler adanın dil dosyalarından gelir (ada/site.config.js TEXTS, ada/lang.js MORE_TEXTS). */
(function () {
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  function esc(x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var U = {
    tr: { more: 'Diğer kitaplarım', moreSub: 'Basılı ve e-kitap olarak satışta olan kitaplarım.', buy: 'Amazon’da', gardenSub: 'Dokunarak, dinleyerek ve nefes alarak oynanan sakin oyunlar ve yazdırılabilir sayfalar.' },
    en: { more: 'More of my books', moreSub: 'My books available in print and as e-books.', buy: 'On Amazon', gardenSub: 'Calm games to play by touch, sound and breath, plus printable pages.' },
    de: { more: 'Weitere Bücher', moreSub: 'Meine Bücher, gedruckt und als E-Book erhältlich.', buy: 'Bei Amazon', gardenSub: 'Ruhige Spiele zum Tasten, Hören und Atmen, dazu Seiten zum Ausdrucken.' },
    es: { more: 'Más libros míos', moreSub: 'Mis libros disponibles en papel y como e-book.', buy: 'En Amazon', gardenSub: 'Juegos tranquilos para tocar, escuchar y respirar, y páginas para imprimir.' },
    fr: { more: 'Mes autres livres', moreSub: 'Mes livres disponibles en version imprimée et numérique.', buy: 'Sur Amazon', gardenSub: 'Des jeux calmes à toucher, écouter et respirer, et des pages à imprimer.' },
    it: { more: 'Altri miei libri', moreSub: 'I miei libri disponibili in versione stampata ed e-book.', buy: 'Su Amazon', gardenSub: 'Giochi tranquilli da toccare, ascoltare e respirare, e pagine da stampare.' },
    nl: { more: 'Meer boeken van mij', moreSub: 'Mijn boeken, gedrukt en als e-book verkrijgbaar.', buy: 'Bij Amazon', gardenSub: 'Rustige spellen om te voelen, te luisteren en te ademen, en pagina’s om te printen.' }
  }[L] || null;
  if (!U) U = { more: 'More of my books', moreSub: 'My books available in print and as e-books.', buy: 'On Amazon', gardenSub: 'Calm games to play by touch, sound and breath, plus printable pages.' };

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
      var games = [
        { url: '/bahce/nefes/' + q, t: S.breathT, d: S.breathD, e: '💭', c: '#9AD0E6' },
        { url: '/bahce/ses/' + q, t: S.soundT, d: S.soundD, e: '🎧', c: '#F6E27A' },
        { url: '/bahce/muzik/' + q, t: S.musicT, d: S.musicD, e: '🎵', c: '#F6B26B' },
        { url: '/bahce/kum/' + q, t: S.sandT, d: S.sandD, e: '⏳', c: '#E9B65C' },
        { url: '/bahce/sonsuz/' + q, t: S.snailT, d: S.snailD, e: '🐌', c: '#9fd77a' },
        { url: '/bahce/aktivite/' + q, t: S.actT, d: S.actD, cover: '/bahce/aktivite/dev-yapraklar/kart.png' },
        { url: '/ogren/tahta/' + q, t: S.chalk, d: S.chalkD, e: '🖍', c: '#2f4b3f' }
      ].filter(function (x) { return x.t; });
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

/* Odaklı görünüm: ana sayfadaki kapılardan biri seçilince yalnızca o bölüm görünür.
   Üstte "Ana sayfaya dön" düğmesi; telefonun geri tuşu da ana sayfaya döndürür. */
(function () {
  var L = (document.documentElement.lang || 'tr').slice(0, 2);
  var G = { kitaplar: ['kitaplar', 'okuma', 'diger-kitaplar'], kutuphane: ['kutuphane'], oyunlar: ['oyunlar'], bahce: ['bahce'], sahne: ['sahne'] };
  var BACK = { tr: 'Ana sayfaya dön', en: 'Back to home', de: 'Zur Startseite', es: 'Volver al inicio', fr: 'Retour à l’accueil', it: 'Torna alla home', nl: 'Terug naar home' };
  var main = document.getElementById('main'); if (!main) return;
  var secs = [].slice.call(main.children).filter(function (el) { return el.tagName !== 'SCRIPT'; });
  if (!secs.length || !document.getElementById('sahne')) return;
  var cur = null, fromHome = false, lastDoor = null;
  function bar() {
    var b = document.createElement('div'); b.className = 'solo-bar';
    b.innerHTML = '<div class="wrap"><button type="button" class="btn solo-back">⟵ ' + (BACK[L] || BACK.en) + '</button></div>';
    b.querySelector('button').addEventListener('click', function () { if (fromHome) history.back(); else location.hash = 'top'; });
    return b;
  }
  function apply() {
    var id = decodeURIComponent(location.hash.slice(1)), grp = G[id];
    var old = document.querySelector('.solo-bar'); if (old) old.remove();
    if (grp) {
      cur = id;
      document.documentElement.classList.add('solo');
      secs.forEach(function (s) { s.hidden = grp.indexOf(s.id) < 0; });
      var first = document.getElementById(grp[0]); first.parentNode.insertBefore(bar(), first);
      window.scrollTo(0, 0); setTimeout(function () { window.scrollTo(0, 0); }, 60);
      var h = first.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    } else if (cur || document.documentElement.classList.contains('solo')) {
      var was = cur; cur = null; fromHome = false;
      document.documentElement.classList.remove('solo');
      secs.forEach(function (s) { s.hidden = false; });
      var target = id && document.getElementById(id);
      if (target && id !== 'top') { target.scrollIntoView(); }
      else {
        var d = document.querySelector('.hero-doors') || document.getElementById('top');
        if (d) d.scrollIntoView({ block: 'start' });
        var link = lastDoor || document.querySelector('.doors a[href="#' + was + '"]'); if (link) link.focus({ preventScroll: true });
      }
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (G[id] && !cur) { fromHome = true; lastDoor = a; }
    if (G[id] && location.hash === '#' + id) { e.preventDefault(); apply(); }
  });
  window.addEventListener('hashchange', apply);
  if (G[location.hash.slice(1)]) apply();
})();

/* YouTube klip: sayfa açılınca hiçbir şey yüklenmez; kapak bir düğmedir, basınca oynatıcı gelir. */
(function () {
  if (window.__oezYT) return; window.__oezYT = 1;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.yt-facade'); if (!b) return;
    var box = document.createElement('div'); box.style.cssText = 'position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;margin-bottom:8px';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&playsinline=1&hl=' + (document.documentElement.lang || 'tr').slice(0, 2);
    f.title = b.getAttribute('data-title'); f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen'); f.setAttribute('allowfullscreen', '');
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
    box.appendChild(f); b.replaceWith(box); f.focus();
  });
})();
