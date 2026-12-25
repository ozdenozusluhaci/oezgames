/* Özden Studio — oyun sayfalarında ana sayfaya dönüş bağlantısı.
   Ziyaretçi siteden değil de dışarıdan (ör. Google) geldiyse görünür; uygulama olarak açıldıysa görünmez. */
(function () {
  try {
    if (window.top !== window.self) return;
    if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return;
    if (navigator.standalone) return;
    var ref = document.referrer || '';
    if (/^https?:\/\/([a-z0-9-]+\.)?(ozdenozuslu\.com|oezgames\.pages\.dev)\//i.test(ref)) return;
    if (/^http:\/\/localhost/.test(location.href) && ref.indexOf(location.origin) === 0) return;
  } catch (e) { return; }
  var L = (localStorage.getItem('oez.lang') || navigator.language || 'en').slice(0, 2).toLowerCase();
  var txt = { tr: 'Özden Öz Uslu · ana sayfa', en: 'Özden Öz Uslu · home', de: 'Özden Öz Uslu · Startseite', es: 'Özden Öz Uslu · inicio', fr: 'Özden Öz Uslu · accueil', it: 'Özden Öz Uslu · home', nl: 'Özden Öz Uslu · home' }[L] || 'Özden Öz Uslu · home';
  var url = { tr: '/?stay=1', en: '/en/', de: '/de/', es: '/es/', fr: '/fr/', it: '/it/', nl: '/nl/' }[L] || '/en/';
  function go() {
    var a = document.createElement('a');
    a.href = url; a.textContent = txt; a.setAttribute('lang', L);
    var s = a.style;
    s.position = 'fixed'; s.left = '10px'; s.bottom = '10px'; s.zIndex = '2147482000';
    s.background = '#14233B'; s.color = '#FBF7EE'; s.font = '600 13px/1 system-ui,-apple-system,sans-serif';
    s.padding = '9px 13px'; s.borderRadius = '999px'; s.textDecoration = 'none'; s.border = '1px solid #C9A24A';
    s.boxShadow = '0 4px 14px rgba(0,0,0,.25)'; s.opacity = '.92'; s.transition = 'all .4s';
    document.body.insertBefore(a, document.body.firstChild);
    // 8 saniye sonra küçülür (ekran okuyucu yine bulur)
    setTimeout(function () { if (document.activeElement !== a) { a.textContent = 'Ö'; a.setAttribute('aria-label', txt); s.padding = '8px 11px'; s.fontSize = '14px'; } }, 8000);
    a.addEventListener('focus', function () { a.textContent = txt; s.padding = '9px 13px'; s.fontSize = '13px'; });
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
