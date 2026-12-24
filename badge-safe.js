/* Özden Studio – Netlify rozeti oyun düğmelerini örtmesin.
   Netlify'ın ücretsiz planda eklediği "Powered by Netlify" rozeti ekranın sağ altına sabitlenir.
   Bu betik rozeti gizlemez; rozet varsa sayfanın altında ona yer açar:
   ekranın altına yapışık sabit çubukları ve tam ekran oyun alanlarını rozetin yüksekliği kadar yukarı alır. */
(function () {
  'use strict';
  var root = document.documentElement;
  var H = 0;              // rozet için ayrılan alt boşluk (px)
  var pending = false;
  var observer = null;

  function badge() {
    return document.getElementById('nl-badge-frame') ||
      document.querySelector('iframe[src*="netlify"], iframe[title*="Netlify" i]');
  }

  function measure(b) {
    var r = b.getBoundingClientRect();
    if (!r.height || getComputedStyle(b).display === 'none') return 0;
    var h = Math.round(window.innerHeight - r.top + 6);
    return Math.max(0, Math.min(h, 110));
  }

  function px(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }

  function apply() {
    pending = false;
    var b = badge();
    var h = b ? measure(b) : 0;
    if (h !== H) {
      H = h;
      root.style.setProperty('--nl-badge-h', H + 'px');
      root.classList.toggle('nl-badge-safe', H > 0);
    }
    var els = document.body ? document.body.getElementsByTagName('*') : [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === b || el.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
      var orig = el.getAttribute('data-nl-bottom');
      if (orig !== null) {
        // daha önce kaydırılmış: önce kendi değerlerini geri koy, sonra yeniden değerlendir
        el.style.bottom = orig === '-' ? '' : orig;
        var om = el.getAttribute('data-nl-maxh');
        el.style.maxHeight = om === '-' || om === null ? '' : om;
        el.removeAttribute('data-nl-bottom');
        el.removeAttribute('data-nl-maxh');
      }
      if (!H) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      var bot = px(cs.bottom);
      if (bot === null || bot >= H) continue;
      el.setAttribute('data-nl-bottom', el.style.bottom || '-');
      el.setAttribute('data-nl-maxh', el.style.maxHeight || '-');
      el.style.bottom = (bot + H) + 'px';
      // üstten sabitlenmiş tam ekran alanlar (top + height) aşağı taşmasın: yüksekliği rozet kadar kısalt
      var top = px(cs.top);
      if (top !== null) el.style.maxHeight = Math.max(0, window.innerHeight - top - bot - H) + 'px';
    }
    if (observer) observer.takeRecords();
  }

  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function () { requestAnimationFrame(apply); }, 120);
  }

  function start() {
    var css = document.createElement('style');
    css.textContent =
      'html.nl-badge-safe body{box-sizing:border-box;padding-bottom:var(--nl-badge-h,0px)!important}';
    document.head.appendChild(css);
    observer = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'attributes' && m.attributeName === 'style' && m.target.hasAttribute('data-nl-bottom')) continue;
        if (m.type === 'attributes' && /^data-nl-/.test(m.attributeName || '')) continue;
        schedule(); return;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);
    apply();
    // rozet sayfa yüklendikten biraz sonra eklenir
    [300, 1000, 2500, 5000].forEach(function (t) { setTimeout(schedule, t); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
