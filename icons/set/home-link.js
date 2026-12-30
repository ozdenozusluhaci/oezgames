/* Özden Studio — oyun sayfalarında ana sayfaya dönüş bağlantısı.
   Ziyaretçi siteden değil de dışarıdan (ör. Google) geldiyse görünür; uygulama olarak açıldıysa görünmez. */
(function () {
  try {
    if (window.top !== window.self) return;
    if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return;
    if (navigator.standalone) return;
  } catch (e) { return; }
  var L = ((new URLSearchParams(location.search)).get('lang') || localStorage.getItem('oez.lang') || navigator.language || 'en').slice(0, 2).toLowerCase();
  var txt = { tr: '⟵ Siteye dön', en: '⟵ Back to site', de: '⟵ Zur Website', es: '⟵ Volver al sitio', fr: '⟵ Retour au site', it: '⟵ Torna al sito', nl: '⟵ Terug naar site' }[L] || '⟵ Back to site';
  var lab = { tr: 'Oyundan çık ve siteye dön', en: 'Leave the game and go back to the website', de: 'Spiel verlassen, zurück zur Website', es: 'Salir del juego y volver al sitio', fr: 'Quitter le jeu et revenir au site', it: 'Esci dal gioco e torna al sito', nl: 'Spel verlaten, terug naar de website' }[L] || 'Leave the game and go back to the website';
  var url = ({ tr: '/?stay=1', en: '/en/', de: '/de/', es: '/es/', fr: '/fr/', it: '/it/', nl: '/nl/' }[L] || '/en/') + '#oyunlar';
  var ISL = {"tr": ["Adaya dön", "Adaya geri dön"], "en": ["Back to the island", "Go back to the island"], "de": ["Zurück zur Insel", "Zurück zur Insel"], "es": ["Volver a la isla", "Volver a la isla"], "fr": ["Retour à l’île", "Retourner à l’île"], "it": ["Torna all’isola", "Torna all’isola"], "nl": ["Terug naar het eiland", "Terug naar het eiland"]};
  try { var r = document.referrer ? new URL(document.referrer) : null; if (r && r.origin === location.origin && /^\/ada\//.test(r.pathname)) { url = '/ada/?lang=' + L; var I = ISL[L] || ISL.en; txt = '⟵ ' + I[0]; lab = I[1]; } } catch (e) {}
  function go() {
    var a = document.createElement('a');
    a.href = url; a.textContent = txt; a.setAttribute('lang', L); a.setAttribute('aria-label', lab); a.className = 'oez-home';
    var s = a.style;
    s.position = 'fixed'; s.left = '10px'; s.bottom = '10px'; s.zIndex = '2147482000';
    s.background = '#14233B'; s.color = '#FBF7EE'; s.font = '600 13px/1 system-ui,-apple-system,sans-serif';
    s.padding = '0 14px'; s.minHeight = '44px'; s.display = 'inline-flex'; s.alignItems = 'center'; s.borderRadius = '999px'; s.textDecoration = 'none'; s.border = '1px solid #C9A24A';
    s.boxShadow = '0 4px 14px rgba(0,0,0,.25)'; s.opacity = '.92'; s.transition = 'all .4s';
    document.body.insertBefore(a, document.body.firstChild);
    // 8 saniye sonra küçülür (ekran okuyucu yine bulur)
    setTimeout(function () { if (document.activeElement !== a) { a.textContent = '⟵'; s.padding = '0'; s.minWidth = '44px'; s.justifyContent = 'center'; s.fontSize = '18px'; } }, 8000);
    a.addEventListener('focus', function () { a.textContent = txt; s.padding = '0 14px'; s.fontSize = '13px'; });
    a.addEventListener('mouseenter', function () { a.textContent = txt; s.padding = '0 14px'; s.fontSize = '13px'; });
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
