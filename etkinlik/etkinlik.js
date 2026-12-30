/* Etkinlik ve Boyama Odası
   - Etkinlikler etkinlikler.json, boyama/şablon sayfaları sayfalar.json içinden gelir (yeni kitaplar eklendikçe büyür).
   - "Yaptık" işaretleri ve yazdırma listesi bu cihazda saklanır (localStorage).
   - Yazdır: seçilenler A4 sayfalara dizilir ve tarayıcının yazdırma penceresi açılır; oradan yazıcıya gönderilir ya da PDF olarak kaydedilir. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var CAT = { dokunma: '✋ Dokunma ve duyusal keşif', ses: '🥁 Ses, ritim ve dikkat', gorsel: '🔷 Görsel ve mekânsal keşif', el: '🧶 El becerileri ve hareket', iletisim: '💬 İletişim ve duygular', gunluk: '🏠 Günlük yaşam ve yaratıcılık' };
  var GROUP = { gorme: { re: /görme|görmesi|görmeyen|az gören/i, cats: ['dokunma', 'ses'], label: 'Görmeyen ve az gören çocuk için' },
    isitme: { re: /işitme|işitmeyen|az işiten/i, cats: ['dokunma', 'gorsel', 'el'], label: 'İşitmeyen ve az işiten çocuk için' } };
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var done = load('oez.etk.done', {}), sel = load('oez.etk.sel', []);
  var F = { who: 'all', cat: 'all', done: 'all' };
  var A = [], P = [], todayIdx = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sentence(text, re) {
    var parts = String(text).split(/(?<=[.;])\s+/);
    return parts.filter(function (p) { return re.test(p); }).join(' ');
  }
  function fits(a, who) {
    if (who === 'all') return true; var g = GROUP[who];
    return g.re.test(a.adapt) || g.cats.indexOf(a.cat) >= 0;
  }
  function selHas(id) { return sel.indexOf(id) >= 0; }
  function toggleSel(id) { var i = sel.indexOf(id); if (i < 0) sel.push(id); else sel.splice(i, 1); save('oez.etk.sel', sel); tray(); }

  function actHTML(a, opts) {
    opts = opts || {};
    var who = F.who !== 'all' ? GROUP[F.who] : null;
    var hl = who ? sentence(a.adapt, who.re) : '';
    var d = !!done[a.id];
    return '<article class="act' + (d ? ' done' : '') + '" aria-labelledby="t-' + a.id + (opts.today ? '-d' : '') + '">' +
      '<h3 id="t-' + a.id + (opts.today ? '-d' : '') + '">' + a.n + '. ' + esc(a.t) + '</h3>' +
      '<p class="meta"><span class="badge">' + CAT[a.cat] + '</span><span class="badge">⏱ 5–10 dakika</span>' + (a.tpl ? '<span class="badge">🖍 Yazdırılabilir şablonu var</span>' : '') + (d ? '<span class="badge okb">✓ Yaptık</span>' : '') + '</p>' +
      '<p class="why">' + esc(a.why) + '</p>' +
      (hl ? '<p class="hl"><b>' + who.label + ':</b> ' + esc(hl) + '</p>' : '') +
      '<details' + (opts.open ? ' open' : '') + '><summary>Nasıl oynanır?</summary><dl>' +
      '<dt>Evde gerekenler</dt><dd>' + esc(a.need) + '</dd>' +
      '<dt>Adım adım</dt><dd><ol>' + a.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></dd>' +
      '<dt>Herkes için uyarlama</dt><dd>' + esc(a.adapt) + '</dd>' +
      '<dt>Bugün ne fark ettim?</dt><dd>' + esc(a.note) + '</dd>' +
      '<dt>Güvenlik ve sınırlar</dt><dd>' + esc(a.safety) + '</dd></dl></details>' +
      '<div class="row"><button type="button" class="tog donebtn" data-done="' + a.id + '" aria-pressed="' + d + '">' + (d ? '✓ Yaptık' : '○ Yaptık olarak işaretle') + '</button>' +
      '<button type="button" class="tog" data-sel="' + a.id + '" aria-pressed="' + selHas(a.id) + '">' + (selHas(a.id) ? '🖨 Yazdırma listemde' : '＋ Yazdırma listeme ekle') + '</button>' +
      (a.tpl ? '<button type="button" class="tog" data-sel="p-' + ({ 'kabartmali-sekiller': '46', 'kalbim-ve-tasarimim': '47', 'kardan-adam-dunya': '48' })[a.tpl] + '" aria-pressed="' + selHas('p-' + ({ 'kabartmali-sekiller': '46', 'kalbim-ve-tasarimim': '47', 'kardan-adam-dunya': '48' })[a.tpl]) + '">＋ Şablonu da ekle</button>' : '') +
      '</div></article>';
  }
  function render() {
    var list = A.filter(function (a) {
      return fits(a, F.who) && (F.cat === 'all' || a.cat === F.cat) && (F.done === 'all' || (F.done === 'done') === !!done[a.id]);
    });
    $('liste').innerHTML = list.map(function (a) { return '<li>' + actHTML(a) + '</li>'; }).join('');
    var nd = A.filter(function (a) { return done[a.id]; }).length;
    $('count').textContent = list.length + ' etkinlik gösteriliyor · ' + A.length + ' etkinlikten ' + nd + ' tanesini yaptınız.';
  }
  function renderToday() {
    var a = A[todayIdx % A.length]; if (!a) return;
    $('today').innerHTML = actHTML(a, { today: 1 });
  }
  function renderSheets() {
    $('sheets').innerHTML = P.map(function (s) {
      return '<li class="sheet"><img loading="lazy" src="' + s.k + '" alt="' + esc(s.t + ' boyama sayfası önizlemesi') + '"><div><h3>' + esc(s.t) + '</h3><p class="small">' + esc(s.book) + (s.tactile ? ' · kalın kontür, dokunsal çalışmaya uygun' : '') + '</p></div>' +
        '<div class="row"><button type="button" class="tog" data-sel="' + s.id + '" aria-pressed="' + selHas(s.id) + '">' + (selHas(s.id) ? '🖨 Listemde' : '＋ Listeme ekle') + '</button><button type="button" class="tog" data-printone="' + s.id + '">🖨 Hemen yazdır</button></div></li>';
    }).join('');
  }
  function tray() {
    var n = sel.length; $('tray').hidden = n === 0; $('tray-n').textContent = n;
    document.querySelectorAll('[data-sel]').forEach(function (b) {
      var on = selHas(b.getAttribute('data-sel')); b.setAttribute('aria-pressed', on);
      if (b.closest('.sheet')) b.textContent = on ? '🖨 Listemde' : '＋ Listeme ekle';
      else if (/^p-/.test(b.getAttribute('data-sel'))) b.textContent = on ? '🖨 Şablon listemde' : '＋ Şablonu da ekle';
      else b.textContent = on ? '🖨 Yazdırma listemde' : '＋ Yazdırma listeme ekle';
    });
  }
  var FOOT = '<footer>Özden Studio by Özden Öz Uslu · info@ozdenozuslu.com · ozdenozuslu.com/etkinlik · © 2026 Özden Öz Uslu. Ailelerin ücretsiz kullanımı içindir.</footer>';
  function printPages(ids) {
    var html = ids.map(function (id) {
      var a = A.filter(function (x) { return x.id === id; })[0];
      if (a) return '<section class="pp"><header>Özden Studio · Birlikte Oynayalım · ' + esc(CAT[a.cat].replace(/^\S+\s/, '')) + '</header><h2>' + a.n + '. ' + esc(a.t) + '</h2><dl>' +
        '<dt>Ne için oynuyoruz?</dt><dd>' + esc(a.why) + '</dd><dt>Evde gerekenler</dt><dd>' + esc(a.need) + '</dd><dt>Nasıl oynayalım? (5–10 dakika, gerekirse daha kısa)</dt><dd><ol>' + a.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></dd>' +
        '<dt>Herkes için uyarlama</dt><dd>' + esc(a.adapt) + '</dd><dt>Güvenlik ve sınırlar</dt><dd>' + esc(a.safety) + '</dd></dl>' +
        '<div class="box"><b>Bugün ne fark ettim?</b> ' + esc(a.note) + '</div>' + FOOT + '</section>';
      var s = P.filter(function (x) { return x.id === id; })[0];
      if (s) return '<section class="pp img"><img src="' + (s.pimg || s.img) + '" alt=""></section>';
      return '';
    }).join('');
    var pa = $('printarea'); pa.innerHTML = html;
    var imgs = pa.querySelectorAll('img'), left = imgs.length;
    var go = function () { setTimeout(function () { window.print(); }, 150); };
    if (!left) return go();
    imgs.forEach(function (im) { if (im.complete) { if (--left === 0) go(); } else im.onload = im.onerror = function () { if (--left === 0) go(); }; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-done')) {
      var id = b.getAttribute('data-done'); if (done[id]) delete done[id]; else done[id] = new Date().toISOString().slice(0, 10);
      save('oez.etk.done', done); var y = window.scrollY; render(); renderToday(); window.scrollTo(0, y);
      var nb = document.querySelector('[data-done="' + id + '"]'); if (nb) nb.focus();
      $('count').textContent = (done[id] ? 'Yaptık olarak işaretlendi. ' : 'İşaret kaldırıldı. ') + $('count').textContent;
    } else if (b.hasAttribute('data-sel')) { toggleSel(b.getAttribute('data-sel')); }
    else if (b.hasAttribute('data-printone')) { printPages([b.getAttribute('data-printone')]); }
    else if (b.parentNode && b.parentNode.hasAttribute('data-f')) {
      var f = b.parentNode.getAttribute('data-f'); F[f] = b.getAttribute('data-v');
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      render(); renderToday();
    }
  });
  $('another').addEventListener('click', function () { todayIdx++; renderToday(); var h = $('today').querySelector('h3'); if (h) { h.tabIndex = -1; h.focus(); } });
  $('print').addEventListener('click', function () { printPages(sel.slice()); });
  $('clear').addEventListener('click', function () { sel = []; save('oez.etk.sel', sel); tray(); });
  window.addEventListener('afterprint', function () { $('printarea').innerHTML = ''; });
  Promise.all([fetch('etkinlikler.json').then(function (r) { return r.json(); }), fetch('sayfalar.json').then(function (r) { return r.json(); }), fetch('rehber.json').then(function (r) { return r.json(); })]).then(function (r) {
    A = r[0]; P = r[1];
    var d = new Date(), start = new Date(d.getFullYear(), 0, 0); todayIdx = Math.floor((d - start) / 864e5) % A.length;
    $('guide-body').innerHTML = r[2].map(function (s) { return '<h3>' + esc(s.h) + '</h3>' + s.items.map(function (i) { return '<h4>' + esc(i.h) + '</h4><p>' + esc(i.p) + '</p>'; }).join(''); }).join('');
    render(); renderToday(); renderSheets(); tray();
  });
})();
