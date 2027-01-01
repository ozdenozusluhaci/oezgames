/* Kart ve müze posteri: SVG olarak kurulur, tuvalde PNG'ye çevrilir. İnternet gerekmez. */
(function (global) {
  'use strict';
  var FONT = 'Arial, Helvetica, sans-serif';
  function x(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]; }); }
  function defsInner(eras) { var d = global.FIG.defs(eras); var m = d.match(/<defs>([\s\S]*)<\/defs>/); return m ? m[1] : ''; }
  function nest(sceneSvg, X, Y, W, H, vb) {
    return sceneSvg.replace(/^<svg[^>]*>/, '<svg x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice">');
  }
  function wrapText(s, max) {
    var words = String(s).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > max) { if (cur) lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) lines.push(cur);
    return lines;
  }
  function starPath(cx, cy, r, on) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1)); }
    return '<path d="M' + p.join(' L') + ' Z" fill="' + (on ? '#e9b52a' : '#e3ddd0') + '" stroke="' + (on ? '#b8871a' : '#cfc7b6') + '" stroke-width="1.5"/>';
  }

  // o: {era, eras, title, war, name, stars, fact, byLabel, factLabel, appName, tex}
  function cardSvg(o) {
    var W = 600, H = 880;
    var sc = global.FIG.scene(o.era, { mode: 'done', still: true, crop: '30 60 340 340', tex: o.tex, label: o.title }).svg;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
    s += '<defs>' + defsInner(o.eras) + '<linearGradient id="cgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc8a"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#a88a22"/></linearGradient>' +
      '<clipPath id="cimg"><rect x="44" y="176" width="512" height="452" rx="22"/></clipPath></defs>';
    s += '<rect width="' + W + '" height="' + H + '" rx="34" fill="url(#cgold)"/>';
    s += '<rect x="14" y="14" width="' + (W - 28) + '" height="' + (H - 28) + '" rx="24" fill="#faf7f2"/>';
    s += '<rect x="26" y="26" width="' + (W - 52) + '" height="' + (H - 52) + '" rx="18" fill="none" stroke="#1b2a4a" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>';
    s += '<text x="44" y="96" font-family="' + FONT + '" font-size="62" font-weight="900" fill="#1b2a4a">' + x(o.era.year) + '</text>';
    s += '<text x="44" y="132" font-family="' + FONT + '" font-size="26" font-weight="800" fill="#2c3e50">' + x(o.title) + '</text>';
    s += '<text x="44" y="160" font-family="' + FONT + '" font-size="18" font-weight="700" fill="#6b7a8a">' + x(o.war) + '</text>';
    for (var i = 0; i < 3; i++) s += starPath(470 + i * 38, 76, 16, i < o.stars);
    s += '<g clip-path="url(#cimg)">' + nest(sc, 44, 176, 512, 452, '30 60 340 300') + '</g>';
    s += '<rect x="44" y="176" width="512" height="452" rx="22" fill="none" stroke="#1b2a4a" stroke-width="3"/>';
    s += '<rect x="44" y="648" width="512" height="152" rx="18" fill="#fff" stroke="#e7e1d6" stroke-width="2"/>';
    s += '<text x="64" y="680" font-family="' + FONT + '" font-size="18" font-weight="900" fill="#6f9e62">' + x(o.factLabel) + '</text>';
    wrapText(o.fact, 50).slice(0, 5).forEach(function (ln, k, arr) {
      var t = ln; if (k === 4 && arr.length >= 5) t = ln.replace(/[.,;:]?$/, '…');
      s += '<text x="64" y="' + (706 + k * 22) + '" font-family="' + FONT + '" font-size="17" font-weight="600" fill="#2c3e50">' + x(t) + '</text>';
    });
    s += '<text x="44" y="836" font-family="' + FONT + '" font-size="19" font-weight="800" fill="#1b2a4a">' + x(o.byLabel + (o.name ? ': ' + o.name : '')) + '</text>';
    s += '<text x="556" y="836" text-anchor="end" font-family="' + FONT + '" font-size="15" font-weight="700" fill="#a88a22">' + x(o.appName) + '</text>';
    s += '</svg>';
    return { svg: s, w: W, h: H };
  }

  // o: {items:[{era,label,stars,tex}], eras, title, name, byLabel, appName, emptyLabel}
  function posterSvg(o) {
    var cols = 3, cw = 340, ch = 420, gap = 24, pad = 48, top = 170;
    var rows = Math.max(1, Math.ceil(o.items.length / cols));
    var W = pad * 2 + cols * cw + (cols - 1) * gap, H = top + rows * (ch + gap) + 90;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
    s += '<defs>' + defsInner(o.eras) + '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ead6"/><stop offset="1" stop-color="#e8d8bb"/></linearGradient>' +
      '<linearGradient id="pgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc8a"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#a88a22"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#wall)"/>';
    s += '<rect y="' + (H - 60) + '" width="' + W + '" height="60" fill="#9b7449"/>';
    s += '<text x="' + W / 2 + '" y="92" text-anchor="middle" font-family="' + FONT + '" font-size="52" font-weight="900" fill="#1b2a4a">' + x(o.title) + '</text>';
    s += '<text x="' + W / 2 + '" y="132" text-anchor="middle" font-family="' + FONT + '" font-size="24" font-weight="700" fill="#6b5a3e">' + x(o.byLabel + (o.name ? ': ' + o.name : '')) + '</text>';
    o.items.forEach(function (it, i) {
      var c = i % cols, r = Math.floor(i / cols), X = pad + c * (cw + gap), Y = top + r * (ch + gap);
      s += '<rect x="' + X + '" y="' + Y + '" width="' + cw + '" height="' + (ch - 70) + '" rx="10" fill="url(#pgold)"/>';
      s += '<rect x="' + (X + 14) + '" y="' + (Y + 14) + '" width="' + (cw - 28) + '" height="' + (ch - 98) + '" fill="#fbf8f1"/>';
      var sc = global.FIG.scene(it.era, { mode: 'done', still: true, crop: '60 70 280 310', tex: it.tex, label: it.label }).svg;
      s += nest(sc, X + 22, Y + 22, cw - 44, ch - 114, '60 70 280 310');
      s += '<rect x="' + (X + 70) + '" y="' + (Y + ch - 60) + '" width="' + (cw - 140) + '" height="48" rx="6" fill="#3a2a1c"/>';
      s += '<text x="' + (X + cw / 2) + '" y="' + (Y + ch - 38) + '" text-anchor="middle" font-family="' + FONT + '" font-size="18" font-weight="900" fill="#f3dc8a">' + x(it.era.year) + '</text>';
      s += '<text x="' + (X + cw / 2) + '" y="' + (Y + ch - 19) + '" text-anchor="middle" font-family="' + FONT + '" font-size="13" font-weight="700" fill="#efe6cf">' + x(it.label) + '</text>';
    });
    s += '<text x="' + (W - pad) + '" y="' + (H - 22) + '" text-anchor="end" font-family="' + FONT + '" font-size="18" font-weight="800" fill="#f3dc8a">' + x(o.appName) + '</text>';
    s += '</svg>';
    return { svg: s, w: W, h: H };
  }

  function toPng(card, scale, cb) {
    // Keep large museum posters within a 4 MP / 4096 px export budget.
    // Card exports retain their existing 1200 x 1760 resolution.
    scale = Math.min(scale, Math.sqrt(4000000 / (card.w * card.h)), 4096 / card.w, 4096 / card.h);
    var img = new Image(), cv = null, finished = false;
    function finish(blob) {
      if (finished) return;
      finished = true;
      img.onload = img.onerror = null;
      img.removeAttribute('src');
      if (cv) { cv.width = 0; cv.height = 0; }
      cb(blob);
    }
    img.onload = function () {
      try {
        cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.floor(card.w * scale)); cv.height = Math.max(1, Math.floor(card.h * scale));
        var g = cv.getContext('2d');
        g.drawImage(img, 0, 0, cv.width, cv.height);
        if (cv.toBlob) cv.toBlob(finish, 'image/png');
        else { var du = cv.toDataURL('image/png'); var bin = atob(du.split(',')[1]), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); finish(new Blob([arr], { type: 'image/png' })); }
      } catch (e) { finish(null); }
    };
    img.onerror = function () { finish(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(card.svg);
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000);
  }
  function canShareFile(blob, name) {
    if (global.NATIVE) return true;
    try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File([blob], name, { type: 'image/png' })] })); } catch (e) { return false; }
  }
  function share(blob, name, title) {
    if (global.NATIVE) return global.NATIVE.shareImage(blob, name, title);
    var file = new File([blob], name, { type: 'image/png' });
    return navigator.share({ files: [file], title: title });
  }
  global.CARD = { cardSvg: cardSvg, posterSvg: posterSvg, toPng: toPng, download: download, canShareFile: canShareFile, share: share };
})(window);
