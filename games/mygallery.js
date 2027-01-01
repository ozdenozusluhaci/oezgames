/* Özden Studio · Galerim
   Every game gets a small "My gallery" tab. The child saves what they made (a painted soldier, a repaired
   radio, a clean room...) and can download it, share it (Instagram, Facebook, WhatsApp through the phone's
   share menu), print it, turn it into a postcard or get a certificate.
   Everything stays on the child's own device (IndexedDB); nothing is sent to the website.
   Load this first in <head>, without defer, so WebGL games keep their picture for saving.
   © Özden Öz Uslu */
(function () {
  'use strict';
  if (window.__oezGallery) return; window.__oezGallery = true;

  // --- 1. keep WebGL pictures readable (must run before the game creates its canvas) ---
  try {
    var orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, opts) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
        opts = Object.assign({}, opts || {}, { preserveDrawingBuffer: true });
      }
      return orig.call(this, type, opts);
    };
  } catch (e) { /* ignore */ }

  var L = 'en';
  try { L = ((new URLSearchParams(location.search)).get('lang') || localStorage.getItem('oez.lang') || document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase(); } catch (e) { /* ignore */ }

  var T = {
    tr: { tab: 'Galerim', title: 'Galerim', save: '📸 Bu anı galerime ekle', saving: 'Kaydediliyor…', saved: 'Galerine eklendi.', nothing: 'Kaydedilecek bir resim bulunamadı. Oyunda bir şey yaptıktan sonra tekrar dene.', name: 'Adın (belge ve baskı için)', namePh: 'Örneğin: Deniz', titleL: 'Resmin adı', keep: 'Kaydet', cancel: 'Vazgeç', close: 'Kapat', empty: 'Galerin henüz boş. Oyunda bir şey boya, tamir et ya da tasarla; sonra “Bu anı galerime ekle”ye dokun.', only: 'Resimler yalnızca bu cihazda saklanır, internete gönderilmez.', thisGame: 'Bu oyun', all: 'Tüm oyunlar', dl: 'İndir', share: 'Paylaş', print: 'Yazdır', card: 'Kartpostal', cert: 'Belge', del: 'Sil', delQ: 'Bu resim silinsin mi?', msgQ: 'Kartpostala bir cümle yaz:', msgDef: 'Bunu ben yaptım!', certT: 'Başarı Belgesi', certL: 'bu oyunda harika bir iş çıkardı:', maker: 'Yapan', date: 'Tarih', noShare: 'Bu cihazda doğrudan paylaşım yok. Resim indirildi; Instagram veya Facebook’a oradan yükleyebilirsin.', preview: 'Önizleme', made: 'Özden Studio oyunlarında yapıldı', desc: '{t}, {g} oyununda, {d} tarihinde kaydedildi.' },
    en: { tab: 'My gallery', title: 'My gallery', save: '📸 Save this to my gallery', saving: 'Saving…', saved: 'Added to your gallery.', nothing: 'No picture to save was found. Make something in the game and try again.', name: 'Your name (for certificates and prints)', namePh: 'For example: Alex', titleL: 'Picture name', keep: 'Save', cancel: 'Cancel', close: 'Close', empty: 'Your gallery is empty. Paint, repair or design something in the game, then tap “Save this to my gallery”.', only: 'Pictures are kept only on this device and never sent to the internet.', thisGame: 'This game', all: 'All games', dl: 'Download', share: 'Share', print: 'Print', card: 'Postcard', cert: 'Certificate', del: 'Delete', delQ: 'Delete this picture?', msgQ: 'Write a line for your postcard:', msgDef: 'I made this!', certT: 'Certificate of Achievement', certL: 'did a wonderful job in this game:', maker: 'Made by', date: 'Date', noShare: 'Direct sharing is not available on this device. The picture was downloaded; you can post it to Instagram or Facebook from there.', preview: 'Preview', made: 'Made in Özden Studio games', desc: '{t}, saved in {g} on {d}.' },
    de: { tab: 'Meine Galerie', title: 'Meine Galerie', save: '📸 In meine Galerie', saving: 'Wird gespeichert…', saved: 'In deiner Galerie gespeichert.', nothing: 'Kein Bild zum Speichern gefunden. Gestalte etwas im Spiel und versuche es noch einmal.', name: 'Dein Name (für Urkunden und Ausdrucke)', namePh: 'Zum Beispiel: Lena', titleL: 'Name des Bildes', keep: 'Speichern', cancel: 'Abbrechen', close: 'Schließen', empty: 'Deine Galerie ist noch leer. Male, repariere oder gestalte etwas und tippe dann auf „In meine Galerie“.', only: 'Bilder bleiben nur auf diesem Gerät und werden nicht ins Internet geschickt.', thisGame: 'Dieses Spiel', all: 'Alle Spiele', dl: 'Herunterladen', share: 'Teilen', print: 'Drucken', card: 'Postkarte', cert: 'Urkunde', del: 'Löschen', delQ: 'Dieses Bild löschen?', msgQ: 'Schreib einen Satz für deine Postkarte:', msgDef: 'Das habe ich gemacht!', certT: 'Urkunde', certL: 'hat in diesem Spiel großartige Arbeit geleistet:', maker: 'Von', date: 'Datum', noShare: 'Direktes Teilen ist hier nicht möglich. Das Bild wurde heruntergeladen.', preview: 'Vorschau', made: 'Gemacht in den Spielen von Özden Studio', desc: '{t}, gespeichert in {g} am {d}.' },
    es: { tab: 'Mi galería', title: 'Mi galería', save: '📸 Guardar en mi galería', saving: 'Guardando…', saved: 'Guardado en tu galería.', nothing: 'No se encontró ninguna imagen. Crea algo en el juego y vuelve a intentarlo.', name: 'Tu nombre (para diplomas e impresiones)', namePh: 'Por ejemplo: Lucía', titleL: 'Nombre de la imagen', keep: 'Guardar', cancel: 'Cancelar', close: 'Cerrar', empty: 'Tu galería está vacía. Pinta, repara o diseña algo y toca “Guardar en mi galería”.', only: 'Las imágenes se guardan solo en este dispositivo y no se envían a internet.', thisGame: 'Este juego', all: 'Todos los juegos', dl: 'Descargar', share: 'Compartir', print: 'Imprimir', card: 'Postal', cert: 'Diploma', del: 'Borrar', delQ: '¿Borrar esta imagen?', msgQ: 'Escribe una frase para tu postal:', msgDef: '¡Esto lo hice yo!', certT: 'Diploma de logro', certL: 'hizo un trabajo maravilloso en este juego:', maker: 'Hecho por', date: 'Fecha', noShare: 'Aquí no se puede compartir directamente. La imagen se descargó.', preview: 'Vista previa', made: 'Hecho en los juegos de Özden Studio', desc: '{t}, guardado en {g} el {d}.' },
    fr: { tab: 'Ma galerie', title: 'Ma galerie', save: '📸 Ajouter à ma galerie', saving: 'Enregistrement…', saved: 'Ajouté à ta galerie.', nothing: 'Aucune image à enregistrer. Crée quelque chose dans le jeu puis réessaie.', name: 'Ton prénom (pour les diplômes et impressions)', namePh: 'Par exemple : Léa', titleL: 'Nom de l’image', keep: 'Enregistrer', cancel: 'Annuler', close: 'Fermer', empty: 'Ta galerie est vide. Peins, répare ou crée quelque chose, puis touche « Ajouter à ma galerie ».', only: 'Les images restent uniquement sur cet appareil et ne sont pas envoyées sur internet.', thisGame: 'Ce jeu', all: 'Tous les jeux', dl: 'Télécharger', share: 'Partager', print: 'Imprimer', card: 'Carte postale', cert: 'Diplôme', del: 'Supprimer', delQ: 'Supprimer cette image ?', msgQ: 'Écris une phrase pour ta carte :', msgDef: 'C’est moi qui l’ai fait !', certT: 'Diplôme de réussite', certL: 'a fait un travail magnifique dans ce jeu :', maker: 'Fait par', date: 'Date', noShare: 'Le partage direct n’est pas possible ici. L’image a été téléchargée.', preview: 'Aperçu', made: 'Fait dans les jeux d’Özden Studio', desc: '{t}, enregistré dans {g} le {d}.' },
    it: { tab: 'La mia galleria', title: 'La mia galleria', save: '📸 Aggiungi alla mia galleria', saving: 'Salvataggio…', saved: 'Aggiunto alla tua galleria.', nothing: 'Nessuna immagine da salvare. Crea qualcosa nel gioco e riprova.', name: 'Il tuo nome (per attestati e stampe)', namePh: 'Per esempio: Sofia', titleL: 'Nome dell’immagine', keep: 'Salva', cancel: 'Annulla', close: 'Chiudi', empty: 'La tua galleria è vuota. Dipingi, ripara o crea qualcosa, poi tocca “Aggiungi alla mia galleria”.', only: 'Le immagini restano solo su questo dispositivo e non vengono inviate a internet.', thisGame: 'Questo gioco', all: 'Tutti i giochi', dl: 'Scarica', share: 'Condividi', print: 'Stampa', card: 'Cartolina', cert: 'Attestato', del: 'Elimina', delQ: 'Eliminare questa immagine?', msgQ: 'Scrivi una frase per la cartolina:', msgDef: 'L’ho fatto io!', certT: 'Attestato di merito', certL: 'ha fatto un lavoro meraviglioso in questo gioco:', maker: 'Fatto da', date: 'Data', noShare: 'La condivisione diretta non è disponibile qui. L’immagine è stata scaricata.', preview: 'Anteprima', made: 'Fatto nei giochi di Özden Studio', desc: '{t}, salvato in {g} il {d}.' },
    nl: { tab: 'Mijn galerij', title: 'Mijn galerij', save: '📸 Bewaar in mijn galerij', saving: 'Bewaren…', saved: 'Bewaard in je galerij.', nothing: 'Geen afbeelding gevonden. Maak iets in het spel en probeer het opnieuw.', name: 'Je naam (voor diploma’s en afdrukken)', namePh: 'Bijvoorbeeld: Sem', titleL: 'Naam van de afbeelding', keep: 'Bewaren', cancel: 'Annuleren', close: 'Sluiten', empty: 'Je galerij is nog leeg. Schilder, repareer of ontwerp iets en tik dan op “Bewaar in mijn galerij”.', only: 'Afbeeldingen blijven alleen op dit apparaat en gaan niet naar internet.', thisGame: 'Dit spel', all: 'Alle spellen', dl: 'Downloaden', share: 'Delen', print: 'Afdrukken', card: 'Ansichtkaart', cert: 'Diploma', del: 'Verwijderen', delQ: 'Deze afbeelding verwijderen?', msgQ: 'Schrijf een zin voor je kaart:', msgDef: 'Dit heb ik gemaakt!', certT: 'Diploma', certL: 'heeft geweldig werk geleverd in dit spel:', maker: 'Gemaakt door', date: 'Datum', noShare: 'Direct delen kan hier niet. De afbeelding is gedownload.', preview: 'Voorbeeld', made: 'Gemaakt in de spellen van Özden Studio', desc: '{t}, bewaard in {g} op {d}.' }
  };
  var S = T[L] || T.en;
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); };
  var GAME = (location.pathname.split('/games/')[1] || 'game').split('/')[0];
  var gameName = function () { return (document.title || GAME).split(/[|–—·]/)[0].trim(); };
  var today = function (ts) { try { return new Date(ts || Date.now()).toLocaleDateString(L); } catch (e) { return new Date(ts || Date.now()).toDateString(); } };

  // --- 2. storage (IndexedDB, this device only) ---
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('oez-mygallery', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('works', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('works', mode), s = t.objectStore('works'), out = fn(s); t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); }; t.onerror = function () { rej(t.error); }; }); }); }
  var putWork = function (w) { return tx('readwrite', function (s) { return s.put(w); }); };
  var delWork = function (id) { return tx('readwrite', function (s) { return s.delete(id); }); };
  var allWorks = function () { return tx('readonly', function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return y.ts - x.ts; }); }); };

  // --- 3. capture what the child made ---
  function visible(el) {
    if (!el || el.closest('#oezgal-root')) return null;
    var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (r.width < 100 || r.height < 100 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return null;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return null;
    return r;
  }
  function inter(a, b) { var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? w * h : 0; }
  var PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'visibility', 'display', 'mix-blend-mode', 'filter', 'paint-order'];
  function toDataURL(url) {
    return fetch(url).then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (res) { var f = new FileReader(); f.onload = function () { res(f.result); }; f.readAsDataURL(b); }); }).catch(function () { return url; });
  }
  function svgImage(svg, r) {
    var clone = svg.cloneNode(true), src = svg.querySelectorAll('*'), dst = clone.querySelectorAll('*');
    for (var i = 0; i < src.length && i < 6000; i++) {
      var cs = getComputedStyle(src[i]), st = '';
      for (var j = 0; j < PROPS.length; j++) { var v = cs.getPropertyValue(PROPS[j]); if (v) st += PROPS[j] + ':' + v + ';'; }
      dst[i].setAttribute('style', st + (dst[i].getAttribute('style') || ''));
    }
    clone.setAttribute('width', r.width); clone.setAttribute('height', r.height);
    if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    var imgs = Array.prototype.slice.call(clone.querySelectorAll('image'));
    return Promise.all(imgs.map(function (im) {
      var h = im.getAttribute('href') || im.getAttribute('xlink:href');
      if (!h || /^data:/.test(h)) return null;
      return toDataURL(new URL(h, location.href).href).then(function (d) { im.setAttribute('href', d); im.removeAttribute('xlink:href'); });
    })).then(function () {
      var s = new XMLSerializer().serializeToString(clone);
      return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
    });
  }
  function bgOf(el) {
    for (var e = el; e && e !== document.documentElement; e = e.parentElement) { var c = getComputedStyle(e).backgroundColor; if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c; }
    return '#ffffff';
  }
  // games drawn with ordinary page elements (no canvas): photograph the page itself
  function domShot() {
    var css = '';
    Array.prototype.forEach.call(document.styleSheets, function (sh) { try { Array.prototype.forEach.call(sh.cssRules, function (r) { css += r.cssText + '\n'; }); } catch (e) { /* other site */ } });
    var W = innerWidth, H = innerHeight, body = document.body.cloneNode(true);
    Array.prototype.forEach.call(body.querySelectorAll('#oezgal-root,.oez-home,#oezc,#oezp,.oezc-back'), function (n) { n.remove(); });
    Array.prototype.forEach.call(body.querySelectorAll('script,noscript,iframe'), function (n) { n.remove(); });
    var imgs = Array.prototype.slice.call(body.querySelectorAll('img'));
    return Promise.all(imgs.map(function (im) { var u = im.getAttribute('src'); if (!u || /^data:/.test(u)) return null; return toDataURL(new URL(u, location.href).href).then(function (d) { im.setAttribute('src', d); }); })).then(function () {
      var bodyBg = getComputedStyle(document.body).background || '#fff';
      var xhtml = new XMLSerializer().serializeToString(body).replace(/^<body/, '<div').replace(/<\/body>$/, '</div>');
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:' + W + 'px;height:' + H + 'px;overflow:hidden;background:' + bodyBg.replace(/"/g, "'") + '"><style>' + css.replace(/<\/style/gi, '') + '</style>' + xhtml + '</div></foreignObject></svg>';
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () { var k = 2, c = document.createElement('canvas'); c.width = W * k; c.height = H * k; var x = c.getContext('2d'); x.scale(k, k); x.drawImage(im, 0, 0); try { c.toBlob(res, 'image/png'); } catch (e) { res(null); } };
        im.onerror = function () { res(null); };
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      });
    });
  }
  function capture() {
    var els = Array.prototype.slice.call(document.querySelectorAll('canvas, svg, img, video'));
    var best = null, bestA = 0;
    els.forEach(function (el) { if (el.ownerSVGElement) return; var r = visible(el); if (!r) return; var a = r.width * r.height * (el.tagName === 'IMG' ? 0.6 : 1); if (a > bestA) { bestA = a; best = el; } });
    if (!best) return domShot();
    var R = best.getBoundingClientRect();
    var layers = els.filter(function (el) { if (el.ownerSVGElement) return false; var r = visible(el); return r && inter(r, R) > 0.25 * r.width * r.height; });
    layers.sort(function (a, b) { return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; });
    var k = Math.min(3, Math.max(1.5, 1600 / Math.max(R.width, R.height)));
    var c = document.createElement('canvas'); c.width = Math.round(R.width * k); c.height = Math.round(R.height * k);
    var x = c.getContext('2d'); x.fillStyle = bgOf(best); x.fillRect(0, 0, c.width, c.height);
    // a CSS background picture behind the scene (some games paint over a picture)
    var bgImg = null;
    for (var e = best.parentElement, n = 0; e && n < 4; e = e.parentElement, n++) { var b = getComputedStyle(e).backgroundImage; var m = b && b.match(/url\(["']?([^"')]+)/); if (m) { bgImg = m[1]; break; } }
    var chain = Promise.resolve();
    if (bgImg) chain = new Promise(function (res) { var im = new Image(); im.onload = function () { var s = Math.max(c.width / im.width, c.height / im.height); x.drawImage(im, (c.width - im.width * s) / 2, (c.height - im.height * s) / 2, im.width * s, im.height * s); res(); }; im.onerror = res; im.src = bgImg; });
    layers.forEach(function (el) {
      chain = chain.then(function () {
        var r = el.getBoundingClientRect(), dx = (r.left - R.left) * k, dy = (r.top - R.top) * k, dw = r.width * k, dh = r.height * k;
        try {
          if (el.tagName.toLowerCase() === 'svg') return svgImage(el, r).then(function (im) { if (im) x.drawImage(im, dx, dy, dw, dh); });
          if (el.tagName === 'IMG' && !el.complete) return;
          x.drawImage(el, dx, dy, dw, dh);
        } catch (err) { /* skip a layer that cannot be read */ }
      });
    });
    return chain.then(function () {
      return new Promise(function (res) { try { c.toBlob(function (bl) { res(bl); }, 'image/png'); } catch (err) { res(null); } });
    });
  }

  // --- 4. helpers: download, share, print, postcard, certificate ---
  function safeName(s) { return (s || 'ozden-studio').replace(/[^\wğüşöçıİĞÜŞÖÇ\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'ozden-studio'; }
  function download(blob, name) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500); }
  function share(blob, name, text) {
    var f = null; try { f = new File([blob], name, { type: 'image/png' }); } catch (e) { /* old browser */ }
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: text, text: text + ' · ozdenozuslu.com' }).catch(function () { });
    download(blob, name); say(S.noShare); return Promise.resolve();
  }
  function loadImg(blob) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.src = URL.createObjectURL(blob); }); }
  function fit(x, im, X, Y, W, H) { var s = Math.min(W / im.width, H / im.height), w = im.width * s, h = im.height * s; x.drawImage(im, X + (W - w) / 2, Y + (H - h) / 2, w, h); }
  function wrap(x, t, cx, y, maxW, lh) { var words = t.split(' '), line = '', lines = []; words.forEach(function (w) { var tt = line ? line + ' ' + w : w; if (x.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }); lines.push(line); lines.forEach(function (l, i) { x.fillText(l, cx, y + i * lh); }); return lines.length; }
  function postcard(w, msg) {
    return loadImg(w.blob).then(function (im) {
      var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
      x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 1080, 1350);
      x.strokeStyle = '#d6a028'; x.lineWidth = 14; x.strokeRect(28, 28, 1024, 1294); x.lineWidth = 3; x.strokeRect(52, 52, 976, 1246);
      x.fillStyle = '#ffffff'; x.fillRect(90, 90, 900, 900); fit(x, im, 100, 100, 880, 880);
      x.fillStyle = '#1b2a4a'; x.textAlign = 'center'; x.font = 'bold 58px Georgia, serif'; wrap(x, msg, 540, 1085, 900, 66);
      x.font = '30px system-ui, sans-serif'; x.fillStyle = '#6b5a45'; x.fillText((localStorage.getItem('oez.gal.name') || '') + (localStorage.getItem('oez.gal.name') ? ' · ' : '') + w.game, 540, 1210);
      x.font = 'italic 30px Georgia, serif'; x.fillStyle = '#a07a1c'; x.fillText('Özden Studio · ozdenozuslu.com', 540, 1262);
      return new Promise(function (res) { c.toBlob(res, 'image/png'); });
    });
  }
  function certificate(w) {
    return loadImg(w.blob).then(function (im) {
      var c = document.createElement('canvas'); c.width = 1754; c.height = 1240; var x = c.getContext('2d');
      x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 1754, 1240);
      x.strokeStyle = '#1b2a4a'; x.lineWidth = 18; x.strokeRect(40, 40, 1674, 1160); x.strokeStyle = '#d6a028'; x.lineWidth = 5; x.strokeRect(74, 74, 1606, 1092);
      x.textAlign = 'center'; x.fillStyle = '#1b2a4a'; x.font = 'bold 92px Georgia, serif'; x.fillText(S.certT, 877, 230);
      var nm = localStorage.getItem('oez.gal.name') || '________________';
      x.font = 'bold 84px Georgia, serif'; x.fillStyle = '#a0341c'; x.fillText(nm, 877, 390);
      x.font = '44px system-ui, sans-serif'; x.fillStyle = '#333'; x.fillText(S.certL, 877, 470);
      x.font = 'bold 54px system-ui, sans-serif'; x.fillStyle = '#1b2a4a'; x.fillText(w.game, 877, 545);
      x.fillStyle = '#fff'; x.fillRect(677, 590, 400, 400); fit(x, im, 687, 600, 380, 380);
      x.font = '34px system-ui, sans-serif'; x.fillStyle = '#333'; x.textAlign = 'left'; x.fillText(S.date + ': ' + today(w.ts), 160, 1080);
      x.textAlign = 'right'; x.font = 'italic 46px Georgia, serif'; x.fillStyle = '#a07a1c'; x.fillText('Özden Studio', 1594, 1060);
      x.font = '28px system-ui, sans-serif'; x.fillStyle = '#555'; x.fillText('by Özden Öz Uslu · ozdenozuslu.com', 1594, 1105);
      return new Promise(function (res) { c.toBlob(res, 'image/png'); });
    });
  }
  function printWork(blob, w, landscape) {
    var u = URL.createObjectURL(blob), yt = L === 'tr' ? 'qr-yt-tr.png' : 'qr-yt-en.png', base = '/games/gallery/';
    var nm = localStorage.getItem('oez.gal.name') || '';
    var html = '<!doctype html><html lang="' + L + '"><head><meta charset="utf-8"><title>' + esc(w.title) + '</title><style>@page{size:A4 ' + (landscape ? 'landscape' : 'portrait') + ';margin:12mm}body{font-family:system-ui,sans-serif;margin:0;color:#1b2a4a;text-align:center}' +
      '.pic{max-width:100%;max-height:' + (landscape ? '150mm' : '200mm') + ';object-fit:contain;display:block;margin:0 auto}h1{font:700 20pt Georgia,serif;margin:6mm 0 2mm}p{margin:1mm 0;font-size:11pt}.foot{display:flex;justify-content:center;align-items:center;gap:8mm;margin-top:6mm;font-size:9pt}.foot img{width:20mm;height:20mm}.sig{font:italic 14pt Georgia,serif;color:#a07a1c}</style></head><body>' +
      '<img class="pic" src="' + u + '" alt="' + esc(w.title) + '">' + (landscape ? '' : '<h1>' + esc(w.title) + '</h1><p>' + (nm ? esc(S.maker) + ': ' + esc(nm) + ' · ' : '') + esc(w.game) + ' · ' + esc(today(w.ts)) + '</p>') +
      '<div class="foot"><div><div class="sig">Özden Studio <small>by</small> Özden Öz Uslu</div><div>info@ozdenozuslu.com · ozdenozuslu.com</div></div><figure style="margin:0"><img src="' + base + yt + '" alt="YouTube"><figcaption>YouTube</figcaption></figure><figure style="margin:0"><img src="' + base + 'qr-ig.png" alt="Instagram"><figcaption>Instagram</figcaption></figure></div></body></html>';
    var f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    document.body.appendChild(f); var d = f.contentWindow.document; d.open(); d.write(html); d.close();
    var go = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { var wn = window.open(''); if (wn) { wn.document.write(html); wn.document.close(); wn.print(); } } setTimeout(function () { f.remove(); URL.revokeObjectURL(u); }, 60000); };
    var imgs = d.images, left = imgs.length; if (!left) go(); else Array.prototype.forEach.call(imgs, function (im) { if (im.complete) { if (--left === 0) go(); } else im.onload = im.onerror = function () { if (--left === 0) go(); }; });
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // --- 5. interface ---
  var root, panel, live, scope = 'game', lastFocus = null;
  function say(t) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 50); } }
  function css() {
    var s = document.createElement('style');
    s.textContent = '#oezgal-root{all:initial;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
      '#oezgal-tab{position:fixed;right:0;top:46%;z-index:2147483000;background:#1b2a4a;color:#fff;border:2px solid #f4d27a;border-right:0;border-radius:14px 0 0 14px;padding:10px 8px 10px 10px;font:700 14px system-ui,sans-serif;min-width:44px;min-height:44px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);opacity:.92}' +
      '#oezgal-tab:focus-visible{outline:3px solid #f4d27a;outline-offset:2px}#oezgal-tab span{display:block;font-size:22px;line-height:1}#oezgal-tab small{display:block;font-size:10px;margin-top:3px;writing-mode:horizontal-tb}' +
      '#oezgal-dlg{position:fixed;inset:0;z-index:2147483001;background:rgba(10,20,40,.55);display:flex;align-items:flex-end;justify-content:center}#oezgal-dlg[hidden]{display:none}' +
      '#oezgal-box{background:#fffaf0;color:#1b2a4a;width:min(720px,100%);max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:16px 16px 28px;box-sizing:border-box}@media(min-width:760px){#oezgal-dlg{align-items:center}#oezgal-box{border-radius:22px}}' +
      '#oezgal-box h2{font:800 22px system-ui,sans-serif;margin:0}#oezgal-box .row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
      '#oezgal-box button{font:700 15px system-ui,sans-serif;min-height:44px;padding:8px 14px;border-radius:999px;border:2px solid #1b2a4a;background:#fff;color:#1b2a4a;cursor:pointer}#oezgal-box button.main{background:#d6a028;border-color:#d6a028;color:#1b2a4a;width:100%;font-size:17px;margin:12px 0 6px}#oezgal-box button[aria-pressed="true"]{background:#1b2a4a;color:#fff}' +
      '#oezgal-box button:focus-visible,#oezgal-box input:focus-visible{outline:3px solid #0f7c86;outline-offset:2px}#oezgal-box label{font:600 14px system-ui,sans-serif;display:block;margin:8px 0 4px}#oezgal-box input{font:16px system-ui,sans-serif;width:100%;box-sizing:border-box;padding:10px 12px;border:2px solid #c9b999;border-radius:12px;background:#fff;color:#1b2a4a}' +
      '#oezgal-box .note{font:13px system-ui,sans-serif;color:#5b4c38;margin:4px 0 10px}#oezgal-list{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}' +
      '#oezgal-list li{background:#fff;border-radius:16px;padding:8px;box-shadow:0 2px 8px rgba(0,0,0,.08)}#oezgal-list img{width:100%;aspect-ratio:1/1;object-fit:contain;background:#f3efe6;border-radius:12px;display:block}#oezgal-list h3{font:700 14px system-ui,sans-serif;margin:6px 2px 2px}#oezgal-list p{font:12px system-ui,sans-serif;color:#6b5a45;margin:0 2px 6px}' +
      '#oezgal-list .acts{display:flex;flex-wrap:wrap;gap:6px}#oezgal-list .acts button{font-size:13px;padding:6px 10px;min-height:40px;flex:1 1 auto}#oezgal-prev{margin-top:8px}#oezgal-prev img{max-width:100%;max-height:40vh;display:block;margin:0 auto;border-radius:12px;background:#f3efe6}' +
      '.oezgal-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
    document.head.appendChild(s);
  }
  function build() {
    css();
    root = document.createElement('div'); root.id = 'oezgal-root';
    root.innerHTML = '<button id="oezgal-tab" type="button" aria-haspopup="dialog" aria-label="' + esc(S.tab) + '"><span aria-hidden="true">🖼️</span><small aria-hidden="true">' + esc(S.tab) + '</small></button>' +
      '<div id="oezgal-dlg" hidden role="dialog" aria-modal="true" aria-labelledby="oezgal-h"><div id="oezgal-box">' +
      '<div class="row"><h2 id="oezgal-h">🖼️ ' + esc(S.title) + '</h2><button type="button" id="oezgal-x">' + esc(S.close) + '</button></div>' +
      '<button type="button" class="main" id="oezgal-save">' + esc(S.save) + '</button><p class="note">' + esc(S.only) + '</p>' +
      '<div id="oezgal-prev" hidden></div>' +
      '<label for="oezgal-name">' + esc(S.name) + '</label><input id="oezgal-name" autocomplete="given-name" placeholder="' + esc(S.namePh) + '">' +
      '<div class="row" role="group" style="margin-top:12px;justify-content:flex-start"><button type="button" data-s="game" aria-pressed="true">' + esc(S.thisGame) + '</button><button type="button" data-s="all" aria-pressed="false">' + esc(S.all) + '</button></div>' +
      '<p id="oezgal-empty" class="note" hidden>' + esc(S.empty) + '</p><ul id="oezgal-list"></ul><p class="oezgal-sr" role="status" aria-live="polite" id="oezgal-live"></p></div></div>';
    document.body.appendChild(root);
    panel = root.querySelector('#oezgal-dlg'); live = root.querySelector('#oezgal-live');
    var nameI = root.querySelector('#oezgal-name'); nameI.value = localStorage.getItem('oez.gal.name') || '';
    nameI.addEventListener('input', function () { try { localStorage.setItem('oez.gal.name', nameI.value.trim().slice(0, 40)); } catch (e) { /* ignore */ } });
    root.querySelector('#oezgal-tab').addEventListener('click', open);
    root.querySelector('#oezgal-x').addEventListener('click', close);
    panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') { var f = panel.querySelectorAll('button,input'); f = Array.prototype.filter.call(f, function (n) { return n.offsetParent !== null; }); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
    });
    root.querySelectorAll('[data-s]').forEach(function (b) { b.addEventListener('click', function () { scope = b.dataset.s; root.querySelectorAll('[data-s]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); render(); }); });
    root.querySelector('#oezgal-save').addEventListener('click', onSave);
    // keep every key press inside the panel away from the game
    ['keydown', 'keyup', 'keypress', 'pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { panel.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
  }
  var hiddenWhileOpen = false;
  function open() {
    lastFocus = document.activeElement; root.querySelector('#oezgal-tab').style.visibility = 'hidden';
    // take the picture before the panel covers the game
    capture().then(function (bl) { pending = bl; panel.hidden = false; render(); setTimeout(function () { root.querySelector('#oezgal-save').focus(); }, 30); });
  }
  function close() { panel.hidden = true; root.querySelector('#oezgal-prev').hidden = true; root.querySelector('#oezgal-tab').style.visibility = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); else root.querySelector('#oezgal-tab').focus(); }
  var pending = null;
  function onSave() {
    var prev = root.querySelector('#oezgal-prev');
    if (!pending) { say(S.nothing); prev.hidden = false; prev.innerHTML = '<p class="note">' + esc(S.nothing) + '</p>'; return; }
    var url = URL.createObjectURL(pending), def = gameName() + ' · ' + today();
    prev.hidden = false;
    prev.innerHTML = '<img src="' + url + '" alt="' + esc(S.preview) + ': ' + esc(gameName()) + '"><label for="oezgal-t">' + esc(S.titleL) + '</label><input id="oezgal-t" value="' + esc(def) + '"><div class="row" style="margin-top:8px"><button type="button" id="oezgal-ok">' + esc(S.keep) + '</button><button type="button" id="oezgal-no">' + esc(S.cancel) + '</button></div>';
    prev.querySelector('#oezgal-t').focus();
    prev.querySelector('#oezgal-no').addEventListener('click', function () { prev.hidden = true; root.querySelector('#oezgal-save').focus(); });
    prev.querySelector('#oezgal-ok').addEventListener('click', function () {
      var w = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), ts: Date.now(), gameId: GAME, game: gameName(), title: (prev.querySelector('#oezgal-t').value || def).slice(0, 80), blob: pending };
      putWork(w).then(function () { prev.hidden = true; say(S.saved); render(); root.querySelector('#oezgal-save').focus(); }).catch(function () { say('Error'); });
    });
  }
  var urls = [];
  function render() {
    urls.forEach(URL.revokeObjectURL); urls = [];
    allWorks().then(function (list) {
      if (scope === 'game') list = list.filter(function (w) { return w.gameId === GAME; });
      var ul = root.querySelector('#oezgal-list'); ul.innerHTML = '';
      root.querySelector('#oezgal-empty').hidden = list.length > 0;
      list.forEach(function (w) {
        var u = URL.createObjectURL(w.blob); urls.push(u);
        var li = document.createElement('li'), d = fmt(S.desc, { t: w.title, g: w.game, d: today(w.ts) });
        li.innerHTML = '<img src="' + u + '" alt="' + esc(d) + '"><h3>' + esc(w.title) + '</h3><p>' + esc(w.game) + ' · ' + esc(today(w.ts)) + '</p><div class="acts" role="group" aria-label="' + esc(w.title) + '">' +
          ['dl', 'share', 'print', 'card', 'cert', 'del'].map(function (k) { return '<button type="button" data-a="' + k + '" aria-label="' + esc(S[k] + ': ' + w.title) + '">' + esc(S[k]) + '</button>'; }).join('') + '</div>';
        li.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () { act(b.dataset.a, w, b); }); });
        ul.appendChild(li);
      });
    }).catch(function () { root.querySelector('#oezgal-empty').hidden = false; });
  }
  function act(a, w, btn) {
    var nm = safeName(w.title) + '.png';
    if (a === 'dl') return download(w.blob, nm);
    if (a === 'share') return share(w.blob, nm, w.title);
    if (a === 'print') return printWork(w.blob, w, false);
    if (a === 'card') { var m = prompt(S.msgQ, S.msgDef); if (m === null) return; return postcard(w, m || S.msgDef).then(function (b) { return share(b, safeName(w.title) + '-postcard.png', w.title); }); }
    if (a === 'cert') return certificate(w).then(function (b) { printWork(b, w, true); });
    if (a === 'del') { if (!confirm(S.delQ)) return; delWork(w.id).then(render); }
  }
  // tiny public hook so a game can save its finished picture itself: OezGallery.save(canvasOrBlob, title)
  window.OezGallery = {
    save: function (src, title) {
      var p = src instanceof Blob ? Promise.resolve(src) : new Promise(function (res) { try { src.toBlob(res, 'image/png'); } catch (e) { res(null); } });
      return p.then(function (bl) { if (!bl) return; return putWork({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), ts: Date.now(), gameId: GAME, game: gameName(), title: title || gameName() + ' · ' + today(), blob: bl }); });
    },
    open: function () { if (root) open(); }
  };
  if (window.top !== window.self) return; // not inside frames
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
