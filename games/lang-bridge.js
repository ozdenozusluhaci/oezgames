/* Özden Studio: carries the site's chosen language (?lang=xx) into every game.
   Runs before the game's own code. If the link has ?lang, that language wins over
   the device language and over a language saved earlier inside the game. */
(function () {
  var OK = ['tr', 'en', 'de', 'es', 'fr', 'it', 'nl', 'pt', 'ja', 'ko', 'zh', 'ar', 'ru', 'pl', 'sv', 'nb'];
  var l = null;
  try { l = (new URLSearchParams(location.search).get('lang') || '').slice(0, 2).toLowerCase(); } catch (e) { return; }
  if (OK.indexOf(l) < 0) return;
  var tags = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL' };
  var full = tags[l] || l;
  try {
    Object.defineProperty(navigator, 'language', { configurable: true, get: function () { return full; } });
    Object.defineProperty(navigator, 'languages', { configurable: true, get: function () { return [full, l]; } });
  } catch (e) { /* ignore */ }
  try {
    localStorage.setItem('oez.lang', l);
    ['jr-lang', 'misket-language'].forEach(function (k) { if (localStorage.getItem(k) !== null) localStorage.setItem(k, l); });
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i), v = localStorage.getItem(k);
      if (!v || v.charAt(0) !== '{' || v.length > 200000) continue;
      try {
        var o = JSON.parse(v), changed = false;
        ['lang', 'language', 'locale'].forEach(function (p) {
          if (o && typeof o[p] === 'string' && /^[a-z]{2}(-[A-Za-z]{2})?$/.test(o[p]) && o[p].slice(0, 2) !== l) { o[p] = l; changed = true; }
        });
        if (o && o.settings && typeof o.settings.lang === 'string' && o.settings.lang !== l) { o.settings.lang = l; changed = true; }
        if (changed) localStorage.setItem(k, JSON.stringify(o));
      } catch (e) { /* not JSON */ }
    }
  } catch (e) { /* storage blocked */ }
  try { document.documentElement.lang = l; } catch (e) { /* ignore */ }
})();
