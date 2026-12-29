/* Özden Studio sesli kitap oynatıcısı (tüm sesli kitap sayfaları için ortak).
   Sayfada: her bölüm <section> içinde bir <audio aria-label="..."> ; #go (dinlemeye başla), #msg (durum), [data-r] hız düğmeleri.
   Bu dosya ekler: alttaki sabit çalar çubuğu (önceki/sonraki bölüm, 15 sn geri, 30 sn ileri, oynat/duraklat, süre),
   kilit ekranı ve kulaklık düğmeleri (Media Session), uyku zamanlayıcısı, bitirilen bölümlerin işaretlenmesi,
   kaldığı yeri hatırlama ve bölüm bitince sıradakine geçme. Ayarlar <script data-key data-album data-lang data-cover>. */
(function () {
  var me = document.currentScript, KEY = me.dataset.key, ALBUM = me.dataset.album || document.title, L = me.dataset.lang === 'tr' ? 'tr' : 'en', COVER = me.dataset.cover || 'cover.jpg';
  var T = {
    en: { press: 'Press play on ', cont: 'Continue: ', now: 'Now playing: ', club: 'The next chapters are open to Öz Club members. Membership is free.', end: 'The end of the book.', prev: 'Previous chapter', next: 'Next chapter', back: 'Back 15 seconds', fwd: 'Forward 30 seconds', play: 'Play', pause: 'Pause', sleep: 'Sleep timer', off: 'Off', endch: 'End of chapter', min: ' min', slept: 'Sleep timer: playback paused.', left: ' left', done: 'listened', player: 'Audiobook player' },
    tr: { press: 'Oynatmak için düğmeye basın: ', cont: 'Devam et: ', now: 'Şimdi çalıyor: ', club: 'Sonraki bölümler Öz Club üyelerine açık. Üyelik ücretsiz.', end: 'Kitabın sonu.', prev: 'Önceki bölüm', next: 'Sonraki bölüm', back: '15 saniye geri', fwd: '30 saniye ileri', play: 'Oynat', pause: 'Duraklat', sleep: 'Uyku zamanlayıcısı', off: 'Kapalı', endch: 'Bölüm sonunda', min: ' dk', slept: 'Uyku zamanlayıcısı: dinleme durduruldu.', left: ' kaldı', done: 'dinlendi', player: 'Sesli kitap çalar' }
  }[L];
  var A = [].slice.call(document.querySelectorAll('audio')), go = document.getElementById('go'), msg = document.getElementById('msg'), rate = 1, last = 0, cur = -1, sleepAt = 0, sleepEnd = false;
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function get() { return ls(KEY); }
  function put(i, t) { ls(KEY, { i: i, t: t }); }
  var done = ls(KEY + '.done') || {};
  function title(i) { return A[i].getAttribute('aria-label'); }
  // Kilitli bölüme gelinince Öz Club kayıt penceresini aç; üye olunca bölümleri aç ve kaldığı yerden devam et
  function gate(j) {
    say(T.club);
    if (!window.OEZClub) return;
    window.OEZClub.require('audio:' + location.pathname, function () {
      Array.prototype.forEach.call(document.querySelectorAll('main section[hidden]'), function (s) { s.hidden = false; });
      var lk = document.querySelector('.oezc-lock'); if (lk) lk.remove();
      if (j >= 0 && A[j]) start(j, 0);
    });
  }
  function open(i) { return A[i] && !A[i].closest('section').hidden; }
  function say(t) { if (msg) msg.textContent = t; }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function start(i, t) {
    var a = A[i]; if (!a || !open(i)) return;
    var p = function () { if (t) a.currentTime = t; };
    if (t) { if (a.readyState > 0) p(); else a.addEventListener('loadedmetadata', p, { once: true }); }
    a.play().catch(function () { say(T.press + title(i) + '.'); });
  }
  function mark(i) { done[i] = 1; ls(KEY + '.done', done); paintDone(); }
  function paintDone() {
    A.forEach(function (a, i) {
      var h = a.closest('section').querySelector('h2'); if (!h) return;
      var b = h.querySelector('.ab-done'); if (done[i] && !b) { b = document.createElement('span'); b.className = 'ab-done'; b.textContent = ' ✓'; b.setAttribute('aria-label', ', ' + T.done); h.appendChild(b); }
      var id = a.closest('section').id, l = id && document.querySelector('nav a[href="#' + id + '"]');
      if (l && done[i] && !l.querySelector('.ab-done')) { var c = document.createElement('span'); c.className = 'ab-done'; c.textContent = ' ✓'; c.setAttribute('aria-label', ', ' + T.done); l.appendChild(c); }
    });
  }

  // ---- sabit çalar çubuğu ----
  var css = document.createElement('style');
  css.textContent = '.ab-bar{position:fixed;left:0;right:0;bottom:0;z-index:50;background:var(--paper,#fff);color:var(--ink,#111);border-top:1px solid var(--line,#ccc);box-shadow:0 -6px 20px rgba(0,0,0,.15);padding:.5rem .7rem calc(.5rem + env(safe-area-inset-bottom));font:600 .95rem system-ui,sans-serif;display:none}' +
    '.ab-bar.on{display:block}.ab-row{display:flex;align-items:center;justify-content:center;gap:.35rem;max-width:44rem;margin:auto}.ab-bar button,.ab-bar select{font:inherit;min-width:44px;min-height:44px;border-radius:999px;border:2px solid var(--accent,#0f7c86);background:transparent;color:inherit;cursor:pointer}' +
    '.ab-bar button.pp{background:var(--accent,#0f7c86);color:var(--on,#fff);min-width:56px;font-size:1.2rem}.ab-t{max-width:44rem;margin:0 auto .3rem;display:flex;justify-content:space-between;gap:.6rem;font-size:.85rem}.ab-t b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.ab-p{height:4px;background:var(--line,#ddd);border-radius:2px;max-width:44rem;margin:0 auto .4rem;overflow:hidden}.ab-p i{display:block;height:100%;width:0;background:var(--accent,#0f7c86)}.ab-done{color:var(--accent,#0f7c86)}body{padding-bottom:9rem}' +
    '.ab-bar button:focus-visible,.ab-bar select:focus-visible{outline:3px solid var(--accent,#0f7c86);outline-offset:2px}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.className = 'ab-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', T.player);
  bar.innerHTML = '<div class="ab-t"><b id="abT"></b><span id="abTime" aria-hidden="true"></span></div><div class="ab-p" aria-hidden="true"><i id="abP"></i></div><div class="ab-row">' +
    '<button type="button" id="abPrev" aria-label="' + T.prev + '">⏮</button><button type="button" id="abBack" aria-label="' + T.back + '">↺15</button>' +
    '<button type="button" class="pp" id="abPP" aria-label="' + T.play + '">▶</button><button type="button" id="abFwd" aria-label="' + T.fwd + '">30↻</button>' +
    '<button type="button" id="abNext" aria-label="' + T.next + '">⏭</button>' +
    '<select id="abSleep" aria-label="' + T.sleep + '"><option value="0">☾ ' + T.off + '</option><option value="15">☾ 15' + T.min + '</option><option value="30">☾ 30' + T.min + '</option><option value="45">☾ 45' + T.min + '</option><option value="e">☾ ' + T.endch + '</option></select></div>';
  document.body.appendChild(bar);
  var $ = function (id) { return document.getElementById(id); };
  function nearestOpen(i, dir) { for (var j = i + dir; j >= 0 && j < A.length; j += dir) if (open(j)) return j; return -1; }
  function upd() {
    var a = A[cur]; if (!a) return;
    $('abT').textContent = title(cur);
    var d = a.duration || 0, t = a.currentTime || 0;
    $('abTime').textContent = fmt(t) + ' / ' + (d ? fmt(d) : '–');
    $('abP').style.width = d ? (t / d * 100) + '%' : '0';
    var pl = !a.paused; $('abPP').textContent = pl ? '⏸' : '▶'; $('abPP').setAttribute('aria-label', pl ? T.pause : T.play);
    if (sleepAt && Date.now() > sleepAt) { sleepAt = 0; $('abSleep').value = '0'; a.pause(); say(T.slept); }
  }
  $('abPP').onclick = function () { var a = A[cur]; if (!a) { go && go.click(); return; } if (a.paused) a.play(); else a.pause(); };
  $('abBack').onclick = function () { var a = A[cur]; if (a) a.currentTime = Math.max(0, a.currentTime - 15); };
  $('abFwd').onclick = function () { var a = A[cur]; if (a) a.currentTime = Math.min((a.duration || 1e9) - 1, a.currentTime + 30); };
  $('abPrev').onclick = function () { var a = A[cur]; if (a && a.currentTime > 5) { a.currentTime = 0; return; } var j = nearestOpen(cur, -1); if (j >= 0) start(j, 0); };
  $('abNext').onclick = function () { var j = nearestOpen(cur, 1); if (j >= 0) start(j, 0); else gate(cur + 1 < A.length ? cur + 1 : -1); };
  $('abSleep').onchange = function () { var v = this.value; sleepEnd = v === 'e'; sleepAt = (v === '0' || v === 'e') ? 0 : Date.now() + v * 60000; };
  if ('mediaSession' in navigator) {
    var ms = navigator.mediaSession, h = function (n, f) { try { ms.setActionHandler(n, f); } catch (e) {} };
    h('play', function () { A[cur] && A[cur].play(); }); h('pause', function () { A[cur] && A[cur].pause(); });
    h('seekbackward', function () { $('abBack').click(); }); h('seekforward', function () { $('abFwd').click(); });
    h('previoustrack', function () { $('abPrev').click(); }); h('nexttrack', function () { $('abNext').click(); });
  }

  var s = get(); if (go && s && A[s.i] && (s.i > 0 || s.t > 5)) go.textContent = T.cont + title(s.i);
  if (go) go.addEventListener('click', function () { var s = get() || { i: 0, t: 0 }; if (!open(s.i)) s = { i: 0, t: 0 }; start(s.i, s.t); });
  A.forEach(function (a, i) {
    a.addEventListener('play', function () {
      A.forEach(function (b) { if (b !== a) b.pause(); b.closest('section').classList.toggle('now', b === a); });
      cur = i; a.playbackRate = rate; bar.classList.add('on'); say(T.now + title(i)); upd();
      if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: title(i), artist: 'Özden Öz Uslu', album: ALBUM, artwork: [{ src: COVER, sizes: '1000x1000', type: 'image/jpeg' }] });
    });
    a.addEventListener('timeupdate', function () { if (i === cur) upd(); if (!a.paused && Date.now() - last > 4000) { last = Date.now(); put(i, a.currentTime); } });
    a.addEventListener('pause', function () { if (!a.ended) put(i, a.currentTime); if (i === cur) upd(); });
    a.addEventListener('ended', function () {
      mark(i);
      if (sleepEnd) { sleepEnd = false; $('abSleep').value = '0'; put(Math.min(i + 1, A.length - 1), 0); say(T.slept); upd(); return; }
      if (i + 1 < A.length) { put(i + 1, 0); if (open(i + 1)) start(i + 1, 0); else gate(i + 1); } else { put(0, 0); say(T.end); }
    });
  });
  document.querySelectorAll('[data-r]').forEach(function (b) {
    b.addEventListener('click', function () { rate = +b.dataset.r; A.forEach(function (a) { a.playbackRate = rate; }); document.querySelectorAll('[data-r]').forEach(function (q) { q.setAttribute('aria-pressed', String(q === b)); }); });
  });
  paintDone();
})();
