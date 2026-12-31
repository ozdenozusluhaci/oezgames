/* Etkinlik ve Boyama Odası · Activity & Colouring Room · Sala de actividades
   - Dil: ?lang=tr|en|es (yoksa sayfanın dili / tarayıcı dili). Metinler etkinlik-i18n.js içinde.
   - Etkinlikler etkinlikler[-en|-es].json, rehber rehber[-en|-es].json, sayfalar sayfalar.json içinden gelir.
   - "Yaptık" işaretleri ve yazdırma listesi bu cihazda saklanır (localStorage); diller arasında ortaktır.
   - Yazdır: seçilenler A4 sayfalara dizilir; her etkinlik sayfasında Özden Studio imzası, e-posta ve YouTube/Instagram karekodları bulunur. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
  if (!q) { try { q = localStorage.getItem('oez.etk.lang'); } catch (e) {} }
  if (!q) { q = (navigator.language || 'tr').slice(0, 2); }
  if (!window.ETK_T[q]) q = 'en';
  try { localStorage.setItem('oez.etk.lang', q); } catch (e) {}
  var L = q, X = window.ETK_T[L];
  var DL = (L === 'tr' || L === 'en' || L === 'es') ? L : 'en';   // language of the activity texts (de/fr/it/nl: English until translated)
  var SUF = DL === 'tr' ? '' : '-' + DL;
  var PDF = { tr: 'birlikte-oynayalim-120-etkinlik', en: 'lets-play-together-120-activities', es: 'juguemos-juntos-120-actividades' }[DL];
  document.documentElement.lang = L;
  document.title = X.title + ' | Özden Öz Uslu';
  var md = document.querySelector('meta[name=description]'); if (md) md.content = X.desc;
  document.querySelectorAll('[data-i]').forEach(function (el) { var v = X[el.getAttribute('data-i')]; if (v == null) return; if (el.hasAttribute('data-html')) el.innerHTML = v; else el.textContent = v; });
  $('homelink').href = X.home;
  document.querySelectorAll('.lsw a').forEach(function (a) { if (a.getAttribute('lang') === L) a.setAttribute('aria-current', 'page'); });
  $('dlpdf').href = PDF + '.pdf'; $('dltxt').href = PDF + '.txt';
  if ($('langnote')) { $('langnote').textContent = X.langnote || ''; $('langnote').hidden = !X.langnote; }
  if ($('pbnlink')) $('pbnlink').href = 'sayilarla-boyama/' + (L === 'tr' ? '' : '?lang=' + L);
  var YT = X.yt; $('qryt').href = YT; $('qrytimg').src = L === 'tr' ? 'qr/yt-tr.svg' : 'qr/yt-en.svg';
  var CAT = X.cats;
  var cc = $('catchips'); Object.keys(CAT).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-v', k); b.setAttribute('aria-pressed', 'false'); b.textContent = CAT[k]; cc.appendChild(b); });
  var XD = window.ETK_T[DL];
  var GROUP = { gorme: { re: new RegExp(XD.re_gorme, 'i'), cats: ['dokunma', 'ses'], label: X.g_gorme },
    isitme: { re: new RegExp(XD.re_isitme, 'i'), cats: ['dokunma', 'gorsel', 'el'], label: X.g_isitme } };
  var TPLN = { 'kabartmali-sekiller': '46', 'kalbim-ve-tasarimim': '47', 'kardan-adam-dunya': '48', 'etiketler': '49' };
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function f(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  var done = load('oez.etk.done', {}), sel = load('oez.etk.sel', []);
  var F = { who: 'all', cat: 'all', done: 'all' };
  var A = [], P = [], todayIdx = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sentence(text, re) { return String(text).split(/(?<=[.;])\s+/).filter(function (p) { return re.test(p); }).join(' '); }
  function fits(a, who) {
    if (who === 'all') return true; var g = GROUP[who];
    if (a.cat === 'gk' || a.cat === 'ik') return a.cat === (who === 'gorme' ? 'gk' : 'ik');
    return g.re.test(a.adapt) || g.cats.indexOf(a.cat) >= 0;
  }
  function selHas(id) { return sel.indexOf(id) >= 0; }
  function toggleSel(id) { var i = sel.indexOf(id); if (i < 0) sel.push(id); else sel.splice(i, 1); save('oez.etk.sel', sel); tray(); }
  function st(s, k) { return s[k + '_' + L] || s[k + '_' + DL] || s[k]; }   // sheet field in the current language

  function actHTML(a, opts) {
    opts = opts || {};
    var who = F.who !== 'all' ? GROUP[F.who] : null, hl = who && a.cat !== 'gk' && a.cat !== 'ik' ? sentence(a.adapt, who.re) : '', d = !!done[a.id], sfx = opts.today ? '-d' : '';
    var tp = a.tpl ? 'p-' + TPLN[a.tpl] : '';
    return '<article class="act' + (d ? ' done' : '') + '" aria-labelledby="t-' + a.id + sfx + '">' +
      '<h3 id="t-' + a.id + sfx + '">' + a.n + '. ' + esc(a.t) + '</h3>' +
      '<p class="meta"><span class="badge">' + CAT[a.cat] + '</span><span class="badge">' + X.min + '</span>' + (a.tpl ? '<span class="badge">' + X.hastpl + '</span>' : '') + (d ? '<span class="badge okb">' + X.did + '</span>' : '') + '</p>' +
      '<p class="why">' + esc(a.why) + '</p>' +
      (hl ? '<p class="hl"><b>' + esc(who.label) + ':</b> ' + esc(hl) + '</p>' : '') +
      '<details' + (opts.open ? ' open' : '') + '><summary>' + X.how + '</summary><dl>' +
      '<dt>' + X.need + '</dt><dd>' + esc(a.need) + '</dd>' +
      '<dt>' + X.steps + '</dt><dd><ol>' + a.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></dd>' +
      '<dt>' + X.adapt + '</dt><dd>' + esc(a.adapt) + '</dd>' +
      '<dt>' + X.note + '</dt><dd>' + esc(a.note) + '</dd>' +
      '<dt>' + X.safety + '</dt><dd>' + esc(a.safety) + '</dd></dl></details>' +
      '<div class="row"><button type="button" class="tog donebtn" data-done="' + a.id + '" aria-pressed="' + d + '">' + (d ? X.did : X.mark) + '</button>' +
      '<button type="button" class="tog" data-sel="' + a.id + '" aria-pressed="' + selHas(a.id) + '">' + (selHas(a.id) ? X.insel : X.addsel) + '</button>' +
      (tp ? '<button type="button" class="tog" data-sel="' + tp + '" aria-pressed="' + selHas(tp) + '">' + (selHas(tp) ? X.tplin : X.addtpl) + '</button>' : '') +
      '</div></article>';
  }
  function render() {
    var list = A.filter(function (a) { return fits(a, F.who) && (F.cat === 'all' || a.cat === F.cat) && (F.done === 'all' || (F.done === 'done') === !!done[a.id]); });
    $('liste').innerHTML = list.map(function (a) { return '<li>' + actHTML(a) + '</li>'; }).join('');
    var nd = A.filter(function (a) { return done[a.id]; }).length;
    $('count').textContent = f(X.count, { a: list.length, n: A.length, d: nd });
  }
  function renderToday() { var a = A[todayIdx % A.length]; if (a) $('today').innerHTML = actHTML(a, { today: 1 }); }
  function renderSheets() {
    $('sheets').innerHTML = P.map(function (s) {
      var t = st(s, 't');
      return '<li class="sheet"><img loading="lazy" src="' + st(s, 'k') + '" alt="' + esc(t + X.preview) + '"><div><h3>' + esc(t) + '</h3><p class="small">' + esc(st(s, 'book')) + (s.tactile ? X.tactile : '') + (s.tronly ? X.trnote : '') + '</p></div>' +
        '<div class="row"><button type="button" class="tog" data-sel="' + s.id + '" aria-pressed="' + selHas(s.id) + '">' + (selHas(s.id) ? X.inlist : X.addlist) + '</button><button type="button" class="tog" data-printone="' + s.id + '">' + X.printnow + '</button></div></li>';
    }).join('');
  }
  function tray() {
    var n = sel.length; $('tray').hidden = n === 0; $('tray-n').textContent = n;
    document.querySelectorAll('[data-sel]').forEach(function (b) {
      var on = selHas(b.getAttribute('data-sel')); b.setAttribute('aria-pressed', on);
      if (b.closest('.sheet')) b.textContent = on ? X.inlist : X.addlist;
      else if (/^p-/.test(b.getAttribute('data-sel'))) b.textContent = on ? X.tplin : X.addtpl;
      else b.textContent = on ? X.insel : X.addsel;
    });
  }
  var FOOT = '<footer class="ppbrand"><span class="q"><img src="' + (L === 'tr' ? 'qr/yt-tr.svg' : 'qr/yt-en.svg') + '" alt="">YouTube</span>' +
    '<span class="m"><span class="script">Özden Studio <small>by</small> Özden Öz Uslu</span><br>info@ozdenozuslu.com · ozdenozuslu.com/etkinlik<br><small>© 2026 Özden Öz Uslu · ' + X.foot_free + '</small></span>' +
    '<span class="q"><img src="qr/ig.svg" alt="">Instagram</span></footer>';
  function gate(src, fn) { if (window.OEZClub && window.OEZClub.require) window.OEZClub.require(src, fn); else fn(); }
  function printPages(ids) {
    var html = ids.map(function (id) {
      var a = A.filter(function (x) { return x.id === id; })[0];
      if (a) return '<section class="pp"><header>Özden Studio · ' + esc(X.book) + ' · ' + esc(CAT[a.cat].replace(/^\S+\s/, '')) + '</header><h2>' + a.n + '. ' + esc(a.t) + '</h2><dl>' +
        '<dt>' + X.why + '</dt><dd>' + esc(a.why) + '</dd><dt>' + X.need + '</dt><dd>' + esc(a.need) + '</dd><dt>' + X.howlong + '</dt><dd><ol>' + a.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></dd>' +
        '<dt>' + X.adapt + '</dt><dd>' + esc(a.adapt) + '</dd><dt>' + X.safety + '</dt><dd>' + esc(a.safety) + '</dd></dl>' +
        '<div class="box"><b>' + X.note + '</b> ' + esc(a.note) + '</div>' + FOOT + '</section>';
      var s = P.filter(function (x) { return x.id === id; })[0];
      if (s) return '<section class="pp img"><img src="' + st(s, 'img') + '" alt=""></section>';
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
      $('count').textContent = (done[id] ? X.marked : X.unmarked) + $('count').textContent;
    } else if (b.hasAttribute('data-sel')) { toggleSel(b.getAttribute('data-sel')); }
    else if (b.hasAttribute('data-printone')) { var pid = b.getAttribute('data-printone'); gate('print:etkinlik', function () { printPages([pid]); }); }
    else if (b.parentNode && b.parentNode.hasAttribute('data-f')) {
      var fl = b.parentNode.getAttribute('data-f'); F[fl] = b.getAttribute('data-v');
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      render(); renderToday();
    }
  });
  $('another').addEventListener('click', function () { todayIdx++; renderToday(); var h = $('today').querySelector('h3'); if (h) { h.tabIndex = -1; h.focus(); } });
  $('print').addEventListener('click', function () { gate('print:etkinlik', function () { printPages(sel.slice()); }); });
  $('clear').addEventListener('click', function () { sel = []; save('oez.etk.sel', sel); tray(); });
  window.addEventListener('afterprint', function () { $('printarea').innerHTML = ''; });
  var j = function (u) { return fetch(u).then(function (r) { return r.json(); }); };
  Promise.all([j('etkinlikler' + SUF + '.json'), j('sayfalar.json'), j('rehber' + SUF + '.json')]).then(function (r) {
    A = r[0]; P = r[1];
    var d = new Date(), start = new Date(d.getFullYear(), 0, 0); todayIdx = Math.floor((d - start) / 864e5) % A.length;
    $('guide-body').innerHTML = r[2].map(function (s) { return '<h3>' + esc(s.h) + '</h3>' + s.items.map(function (i) { return '<h4>' + esc(i.h) + '</h4><p>' + esc(i.p) + '</p>'; }).join(''); }).join('');
    render(); renderToday(); renderSheets(); tray();
  });
})();
