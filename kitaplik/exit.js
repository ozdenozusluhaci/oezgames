/* Every book page: a small, always-visible way back to the website. */
(function () {
  var l = (document.documentElement.lang || 'tr').slice(0, 2);
  var T = { tr: ['Siteye dön', 'Kitaptan çık ve siteye dön'], en: ['Back to site', 'Leave the book and go back to the website'], de: ['Zur Website', 'Buch verlassen, zurück zur Website'], es: ['Volver al sitio', 'Salir del libro y volver al sitio'], fr: ['Retour au site', 'Quitter le livre et revenir au site'], it: ['Torna al sito', 'Esci dal libro e torna al sito'], nl: ['Terug naar site', 'Boek verlaten, terug naar de website'] }[l] || ['Back to site', 'Leave the book and go back to the website'];
  var home = (l === 'tr' ? '/' : '/' + l + '/') + '#kutuphane';
  function add() {
    if (document.querySelector('.oez-exit')) return;
    var a = document.createElement('a');
    a.className = 'oez-exit'; a.href = home; a.setAttribute('aria-label', T[1]);
    a.innerHTML = '<span aria-hidden="true">⟵ </span>' + T[0];
    var st = document.createElement('style');
    st.textContent = '.oez-exit{position:fixed;top:10px;right:10px;z-index:60;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;background:#14213D;color:#fff!important;font:700 15px system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)}.oez-exit:focus-visible{outline:3px solid #E2B94F;outline-offset:3px}@media print{.oez-exit{display:none}}';
    document.head.appendChild(st);
    var skip = document.querySelector('body > a[href^="#"]');
    if (skip && skip.nextSibling) document.body.insertBefore(a, skip.nextSibling); else document.body.insertBefore(a, document.body.firstChild);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
