(function () {
  var CFG = window.SK_CONFIG || {};
  var EMAIL = CFG.CONTACT_EMAIL || '';
  var q = new URLSearchParams(location.search).get('lang');
  function render(code) {
    I18N.setLang(code);
    document.title = I18N.t('privacy') + ' · ' + I18N.t('appName');
    document.getElementById('h').textContent = I18N.t('appName') + ' — ' + I18N.t('privacy');
    var b = document.getElementById('body'); b.innerHTML = '';
    I18N.t('privacy_body', { email: EMAIL }).forEach(function (p) { var el = document.createElement('p'); el.textContent = p; b.appendChild(el); });
    document.getElementById('upd').textContent = I18N.t('updated') + ': ' + (CFG.PRIVACY_UPDATED || '') + ' · ' + (CFG.COPYRIGHT || '© 2026 Özden Öz Uslu');
    document.querySelectorAll('#langs button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.l === I18N.lang); });
  }
  var nav = document.getElementById('langs');
  I18N.LANGS.forEach(function (l) {
    var btn = document.createElement('button'); btn.textContent = l.label; btn.dataset.l = l.code; btn.lang = l.code;
    btn.addEventListener('click', function () { render(l.code); }); nav.appendChild(btn);
  });
  render(I18N.pickInitial(q));
})();
