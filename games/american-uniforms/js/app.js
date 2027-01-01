/* American Battle Uniforms — oyun mantığı · © Özden Öz Uslu */
(function () {
  function startGame(webState) {
  'use strict';
  var ERAS = window.ERAS, UI = window.I18N.UI, LANGS = window.I18N.LANGS, SOURCES = window.I18N.SOURCES, FIG = window.FIG, AUDIO = window.AUDIO, CARD = window.CARD;
  var VERSION = '3.0.0';
  var CONTACT_EMAIL = 'info@ozdenozuslu.com';
  var COPYRIGHT = '© 2026 Özden Öz Uslu';
  var TOOLS = ['brush', 'crayon', 'spray', 'roller', 'marker', 'glitter', 'bucket'];
  var LEVELS = ['easy', 'normal', 'hard'];
  // serbest boyama için ek renkler
  var FREE_COLORS = [['red', '#d93b3b'], ['orange', '#f08a24'], ['yellow', '#f5cc2e'], ['green', '#4caf50'], ['teal', '#1f9e9a'], ['blue', '#2f74d0'],
    ['purple', '#8a4fc7'], ['pink', '#ee7fb5'], ['brown', '#8a5a32'], ['black', '#25252a'], ['white', '#fbfaf5'], ['gray', '#9aa0a8']];
  // rozetler: her biri kayıttan hesaplanır
  var BADGES = [
    { id: 'first', ic: '🎨', ok: function () { return doneCount() >= 1; } },
    { id: 'half', ic: '🧭', ok: function () { return doneCount() >= Math.ceil(ERAS.length / 2); } },
    { id: 'all', ic: '🏆', ok: function () { return doneCount() === ERAS.length; } },
    { id: 'wise', ic: '🦉', ok: function () { return ERAS.filter(function (e) { return S.eras[e.id].stars === 3; }).length >= 5; } },
    { id: 'perfect', ic: '⭐', ok: function () { return ERAS.every(function (e) { return S.eras[e.id].stars === 3; }); } },
    { id: 'brushes', ic: '🖌️', ok: function () { var u = {}; ERAS.forEach(function (e) { var t0 = S.eras[e.id].t; Object.keys(t0).forEach(function (k) { u[t0[k]] = 1; }); }); return Object.keys(u).length >= TOOLS.length; } },
    { id: 'hard', ic: '🔥', ok: function () { return ERAS.some(function (e) { return S.eras[e.id].hard; }); } },
    { id: 'free', ic: '🌈', ok: function () { return ERAS.some(function (e) { return Object.keys(S.eras[e.id].free).length >= 5; }); } },
    { id: 'games', ic: '🎲', ok: function () { return S.gpts >= 20; } },
    { id: 'explorer', ic: '🔍', ok: function () { var n = 0; ERAS.forEach(function (e) { n += S.eras[e.id].seen.length; }); return n >= 15; } }
  ];

  // ---------- dil paketlerini birleştir ----------
  (function mergePacks() {
    var P = window.LANG_PACKS || {};
    Object.keys(P).forEach(function (code) {
      var pk = P[code];
      if (pk.ui) UI[code] = pk.ui;
      if (pk.sources) SOURCES.forEach(function (s, i) { if (pk.sources[i]) s.d[code] = pk.sources[i]; });
      ERAS.forEach(function (e) {
        e.palette.forEach(function (c) { if (pk.colors && pk.colors[c.k]) c.n[code] = pk.colors[c.k]; });
        var x = pk.eras && pk.eras[e.id]; if (!x) return;
        e.name[code] = x.name; e.war[code] = x.war; e.lime[code] = x.lime; e.social[code] = x.social;
        (x.details || []).forEach(function (d, i) { if (e.details[i]) e.details[i][code] = d; });
        (x.quiz || []).forEach(function (q, i) { var Q = e.quiz[i]; if (!Q) return; Q.q[code] = q[0]; Q.o[code] = q[1]; Q.why[code] = q[2]; });
      });
    });
  })();
  (function mergeExtra() {
    var X = window.UI_EXTRA || {};
    Object.keys(X).forEach(function (code) { if (!UI[code]) return; Object.keys(X[code]).forEach(function (k) { if (UI[code][k] === undefined) UI[code][k] = X[code][k]; }); });
  })();
  var SAVE_KEY = window.GAME_STORAGE.key;
  var PAINT_CROP = '55 72 290 318';
  var FULL_CROP = '0 40 400 430';
  var MINI_CROP = '110 78 180 305';

  // ---------- durum ----------
  var REG_IDS = {};
  ERAS.forEach(function (e) { REG_IDS[e.id] = FIG.assemble(e).regions.map(function (r) { return r.id; }); });

  function fresh() {
    var s = { lang: detectLang(), sound: true, music: true, vibe: true, voice: true, name: '', tool: 'brush', eras: {},
      level: 'normal', hc: false, big: false, calm: false, guide: false, list: false, gpts: 0, badges: [] };
    ERAS.forEach(function (e) { s.eras[e.id] = { p: [], t: {}, done: false, stars: 0, hard: false, free: {}, seen: [] }; });
    return s;
  }
  function detectLang() {
    var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || '').slice(0, 2).toLowerCase();
      if (LANGS.some(function (x) { return x.code === l; })) return l;
    }
    return 'en';
  }
  function sanitize(raw) {
    var s = fresh();
    if (!raw || typeof raw !== 'object') return s;
    if (LANGS.some(function (x) { return x.code === raw.lang; })) s.lang = raw.lang;
    s.sound = raw.sound !== false;
    s.music = raw.music !== false;
    s.vibe = raw.vibe !== false;
    s.voice = raw.voice !== false;
    if (typeof raw.name === 'string') s.name = cleanName(raw.name);
    if (TOOLS.indexOf(raw.tool) >= 0) s.tool = raw.tool;
    if (LEVELS.indexOf(raw.level) >= 0) s.level = raw.level;
    ['hc', 'big', 'calm', 'guide', 'list'].forEach(function (k) { s[k] = raw[k] === true; });
    var gp = parseInt(raw.gpts, 10); s.gpts = isFinite(gp) ? Math.max(0, Math.min(99999, gp)) : 0;
    if (Array.isArray(raw.badges)) s.badges = raw.badges.filter(function (b, i, a) { return BADGES.some(function (x) { return x.id === b; }) && a.indexOf(b) === i; });
    if (raw.eras && typeof raw.eras === 'object') {
      ERAS.forEach(function (e) {
        var r = raw.eras[e.id];
        if (!r || typeof r !== 'object') return;
        var ids = REG_IDS[e.id];
        var p = Array.isArray(r.p) ? r.p.filter(function (x) { return typeof x === 'string' && ids.indexOf(x) >= 0; }) : [];
        p = p.filter(function (x, i) { return p.indexOf(x) === i; });
        var done = r.done === true || p.length === ids.length;
        if (done) p = ids.slice();
        var st = parseInt(r.stars, 10), tx = {};
        if (r.t && typeof r.t === 'object') Object.keys(r.t).forEach(function (k) { if (ids.indexOf(k) >= 0 && TOOLS.indexOf(r.t[k]) >= 0) tx[k] = r.t[k]; });
        var fr = {};
        if (r.free && typeof r.free === 'object') Object.keys(r.free).forEach(function (k) { if (ids.indexOf(k) >= 0 && /^#[0-9a-f]{6}$/i.test(r.free[k])) fr[k] = r.free[k]; });
        var seen = Array.isArray(r.seen) ? r.seen.filter(function (x, i, a) { return x === (x | 0) && x >= 0 && x < e.details.length && a.indexOf(x) === i; }) : [];
        s.eras[e.id] = { p: p, t: tx, done: done, stars: isFinite(st) ? Math.max(0, Math.min(3, st)) : 0, hard: done && r.hard === true, free: fr, seen: seen };
      });
    }
    return s;
  }
  function cleanName(n) { return String(n).replace(/[<>&"'`\\{}\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var REDUCED = motionQuery.matches;
  var nativeActive = !window.NATIVE || window.NATIVE.isActive !== false;
  var appActive = !document.hidden && nativeActive;
  var motionIdle = false, idleTimer = null, paintEffects = [];

  function wakeMotion() {
    clearTimeout(idleTimer);
    if (!appActive) return;
    motionIdle = false;
    document.documentElement.classList.remove('motion-idle');
    syncHeroTimer();
    idleTimer = setTimeout(function () {
      motionIdle = true;
      document.documentElement.classList.add('motion-idle');
      syncHeroTimer();
    }, 8000);
  }
  function settlePaintEffects() {
    paintEffects.slice().forEach(function (finish) { finish(); });
  }
  function updateActivity() {
    var active = !document.hidden && nativeActive;
    if (active === appActive) return;
    appActive = active;
    document.documentElement.classList.toggle('app-paused', !active);
    if (active) { setVh(); AUDIO.resume(); wakeMotion(); }
    else {
      AUDIO.suspend(); stopSpeak(); clearTimeout(idleTimer);
      syncHeroTimer(); settlePaintEffects(); save();
    }
  }
  var S;
  try { S = sanitize(JSON.parse((window.NATIVE && window.NATIVE.savedState) || webState || 'null')); } catch (e) { S = fresh(); }
  if (S.calm) REDUCED = true;
  (function quietBadges() { var ch = false; BADGES.forEach(function (b) { if (S.badges.indexOf(b.id) < 0 && b.ok()) { S.badges.push(b.id); ch = true; } }); if (ch) try { save(); } catch (e) { } })();
  function applyPrefs() {
    var h = document.documentElement;
    h.classList.toggle('hc', S.hc); h.classList.toggle('big', S.big); h.classList.toggle('calm', S.calm);
  }
  function save() {
    var value = JSON.stringify(S);
    try { localStorage.setItem(SAVE_KEY, value); } catch (e) { /* depolama kapalı olabilir */ }
    if (window.NATIVE) window.NATIVE.save(value);
  }

  // ---------- yardımcılar ----------
  function t(k, vars) {
    var s = (UI[S.lang] && UI[S.lang][k] !== undefined) ? UI[S.lang][k] : UI.en[k];
    if (typeof s === 'string' && vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  }
  function L(o) { return o ? (o[S.lang] !== undefined ? o[S.lang] : o.en) : ''; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function doneCount() { return ERAS.filter(function (e) { return S.eras[e.id].done; }).length; }
  function unlocked(i) { return i === 0 || S.eras[ERAS[i - 1].id].done || S.eras[ERAS[i].id].done; }
  function buzz(p) {
    if (!S.vibe) return;
    if (window.NATIVE) window.NATIVE.haptic(p);
    else if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { } }
  }
  function eraTitle(e) { return e.year + ' · ' + L(e.name); }

  // ---------- ikonlar ----------
  var IC = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>',
    brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 3.5l6 6-8.5 8.5-6-6z"/><path d="M6 12c-2 0-3 1.5-3 3.5S2 20 2 20s3.5.5 5.5-1.5S9 16 9 15"/></svg>',
    figure: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M8 21v-7l-2-1 1-5h10l1 5-2 1v7M12 14v7"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.3a2.8 2.8 0 115.3 1.2c-.8 1-2.6 1.4-2.6 3"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" stroke="none"/><path d="M8 11V8a4 4 0 118 0v3"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.4 1 1.1 1 1.9V16h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0012 3z"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>',
    unzoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM4 19.5A2.5 2.5 0 006.5 22H20v-5"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 016 4.8"/></svg>',
    album: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4v2a2 2 0 104 0V3h3v7h-2a2 2 0 100 4h2v7h-7v-2a2 2 0 10-4 0v2H3v-7h2a2 2 0 100-4H3V3z"/></svg>',
    sources: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    order: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M4 6h3M4 12h7M4 18h11M18 5v14M15 16l3 3 3-3"/></svg>',
    odd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5M11 8v4M11 14.5v.5"/></svg>',
    shadow: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="3"/><path d="M7 9h10l1.5 6-2.5.8V22h-3v-5h-2v5H8v-6.2L5.5 15z"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>',
    musicOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/><path d="M3 3l18 18" stroke-width="2.6"/></svg>',
    museum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-6 9 6M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M3 18h18"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.4" fill="currentColor"/><circle cx="4.5" cy="12" r="1.4" fill="currentColor"/><circle cx="4.5" cy="18" r="1.4" fill="currentColor"/></svg>',
    palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 100 18c1.4 0 2-1 2-2 0-1.5-1.5-1.7-1.5-3s1-2 2.5-2H18a3 3 0 003-3c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.3" fill="currentColor"/><circle cx="10" cy="7" r="1.3" fill="currentColor"/><circle cx="15" cy="7" r="1.3" fill="currentColor"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M7.5 15l3-3.5 2.5 2.5 1.8-2 2.2 3"/><circle cx="9" cy="8" r="1.5"/></svg>'
  };
  // fırça ikonları (renkli, sevimli)
  var TOOL_IC = {
    brush: '<svg viewBox="0 0 32 32"><path d="M21 3l8 8-11 11-8-8z" fill="#c98a52" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 14l8 8-2 2-8-8z" fill="#cfd4da" stroke="#2b2b33" stroke-width="1.6"/><path d="M8 16l8 8c-2 3-6 5-11 5 1-5 2-9 3-13z" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    crayon: '<svg viewBox="0 0 32 32"><path d="M6 26l4-10 14-12 4 4-12 14z" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 26l4-10 6 6z" fill="#f2d9b8" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 26l1.6-4 2.4 2.4z" fill="var(--tc)"/><path d="M15 12l5 5M18 9l5 5" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/></svg>',
    spray: '<svg viewBox="0 0 32 32"><rect x="9" y="11" width="13" height="18" rx="3" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6"/><rect x="12" y="6" width="7" height="5" rx="1.4" fill="#cfd4da" stroke="#2b2b33" stroke-width="1.6"/><path d="M21 7.5h3" stroke="#2b2b33" stroke-width="1.6" stroke-linecap="round"/><g fill="var(--tc)"><circle cx="27" cy="5" r="1.2"/><circle cx="28.5" cy="8.6" r="1"/><circle cx="26.4" cy="11" r=".9"/></g><rect x="11.5" y="16" width="8" height="6" rx="1" fill="#fff" fill-opacity=".55"/></svg>',
    roller: '<svg viewBox="0 0 32 32"><rect x="5" y="4" width="20" height="9" rx="3.5" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6"/><path d="M25 8.5h3v8H16v4" fill="none" stroke="#2b2b33" stroke-width="1.8" stroke-linejoin="round"/><rect x="13.5" y="20" width="5" height="10" rx="2" fill="#c98a52" stroke="#2b2b33" stroke-width="1.6"/></svg>',
    marker: '<svg viewBox="0 0 32 32"><path d="M8 24l2-6L22 6l4 4-12 12z" fill="#f4efe3" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M19 9l4 4 3-3-4-4z" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 24l2-6 4 4z" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 28c4-1 6-1 9 0" stroke="var(--tc)" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>',
    glitter: '<svg viewBox="0 0 32 32"><path d="M10 13h12l-2 15H12z" fill="var(--tc)" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><rect x="11" y="9" width="10" height="4" rx="1.4" fill="#cfd4da" stroke="#2b2b33" stroke-width="1.6"/><path d="M16 1.5l1.2 2.6 2.6 1.2-2.6 1.2L16 9.1l-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#ffd54a" stroke="#c99a1a" stroke-width=".8"/><circle cx="25" cy="7" r="1.4" fill="#ffd54a"/><circle cx="7" cy="6" r="1.1" fill="#ffd54a"/><g fill="#fff"><circle cx="14" cy="18" r="1"/><circle cx="18" cy="22" r="1"/><circle cx="15" cy="25" r=".8"/></g></svg>',
    bucket: '<svg viewBox="0 0 32 32"><path d="M7 11h16l-2 17H9z" fill="#cfd4da" stroke="#2b2b33" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 11c3-3 13-3 16 0" fill="none" stroke="#2b2b33" stroke-width="1.6"/><path d="M7.4 14h15.2l-.5 4c-4 2-9 0-14.2 0z" fill="var(--tc)"/><path d="M23 13c4 1 5 5 3 9" stroke="var(--tc)" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M10 11C10 5 20 5 20 11" fill="none" stroke="#2b2b33" stroke-width="1.6"/></svg>'
  };
  function star(on) { return '<svg class="star' + (on ? '' : ' off') + '" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z" fill="#e9b52a" stroke="#b8871a" stroke-width="1"/></svg>'; }
  function stars(n) { return star(n > 0) + star(n > 1) + star(n > 2); }

  function lime(mood) {
    var mouth = mood === 'wow' ? '<ellipse cx="32" cy="41" rx="4" ry="4.6" fill="#3a2a1a"/>' :
      mood === 'sad' ? '<path d="M26 43 Q32 38 38 43" stroke="#3a2a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/>' :
        '<path d="M25 39 Q32 46 39 39" stroke="#3a2a1a" stroke-width="2.6" fill="#e86a6a" stroke-linecap="round"/>';
    return '<svg class="lime" viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M34 9 Q44 1 52 6 Q46 14 34 11 Z" fill="#5f9a3e" stroke="#3f6e27" stroke-width="1.5"/>' +
      '<path d="M33 11 Q33 6 30 4" stroke="#6b4c31" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="32" cy="35" r="25" fill="#8cc63f" stroke="#4f8a27" stroke-width="2.5"/>' +
      '<circle cx="32" cy="35" r="19.5" fill="#c9e88a"/>' +
      '<path d="M32 16 L32 54 M13 35 L51 35 M18.5 21.5 L45.5 48.5 M45.5 21.5 L18.5 48.5" stroke="#e7f5c6" stroke-width="2.2"/>' +
      '<circle cx="32" cy="35" r="3" fill="#e7f5c6"/>' +
      '<circle cx="24" cy="30" r="4.2" fill="#fff"/><circle cx="40" cy="30" r="4.2" fill="#fff"/>' +
      '<circle cx="24.8" cy="30.8" r="2.4" fill="#2a2a2a"/><circle cx="40.8" cy="30.8" r="2.4" fill="#2a2a2a"/>' +
      '<circle cx="25.6" cy="29.8" r=".9" fill="#fff"/><circle cx="41.6" cy="29.8" r=".9" fill="#fff"/>' +
      '<ellipse cx="18.5" cy="38.5" rx="3.5" ry="2.2" fill="#f28b8b" opacity=".6"/><ellipse cx="45.5" cy="38.5" rx="3.5" ry="2.2" fill="#f28b8b" opacity=".6"/>' +
      mouth + '</svg>';
  }
  function limeBar(text, mood) {
    return '<div class="lime-bar">' + lime(mood) + '<div class="bubble" id="limeText">' + esc(text) + '</div></div>';
  }
  // ekran okuyucu duyuruları (gizli canlı bölge) + isteğe bağlı sesli rehber
  var SRS = [0, 1].map(function () {
    var d = document.createElement('div');
    d.className = 'sr-only'; d.setAttribute('aria-live', 'polite'); d.setAttribute('aria-atomic', 'true');
    document.body.appendChild(d); return d;
  });
  var srI = 0, lastMsg = '';
  function announce(msg) {
    if (!msg) return;
    // iki bölge sırayla: önceki duyuru kesilmeden yenisi sıraya girer
    srI = 1 - srI; lastMsg = msg;
    var d = SRS[srI], other = SRS[1 - srI];
    d.textContent = '';
    setTimeout(function () { d.textContent = msg; setTimeout(function () { if (other.textContent && d.textContent) other.textContent = ''; }, 1500); }, 60);
    if (S.guide && SPEECH && !speaking) {
      try {
        var synth = window.speechSynthesis; synth.cancel();
        var u = new SpeechSynthesisUtterance(msg);
        u.lang = LANGS.filter(function (l) { return l.code === S.lang; })[0].speech; u.rate = 1;
        synth.speak(u);
      } catch (e) { }
    }
  }
  // parça adları: rol + (sol/sağ ya da sıra)
  var NAME_CACHE = {};
  function partNames(e) {
    var key = e.id + '|' + S.lang;
    if (NAME_CACHE[key]) return NAME_CACHE[key];
    var regs = FIG.assemble(e).regions, by = {}, out = {};
    regs.forEach(function (r) { (by[r.role] = by[r.role] || []).push(r); });
    Object.keys(by).forEach(function (role) {
      var list = by[role], base = roleName(role);
      if (list.length === 1) { out[list[0].id] = base; return; }
      // sol/sağ ekranda görüldüğü gibi; aynı yanda birden fazlaysa üst/alt ya da sıra numarası
      var sides = { L: [], R: [], C: [] };
      list.forEach(function (r) { sides[Math.abs(r.lx - 200) < 10 ? 'C' : (r.lx < 200 ? 'L' : 'R')].push(r); });
      Object.keys(sides).forEach(function (sd) {
        var arr = sides[sd].slice().sort(function (x, y) { return (x.ly - y.ly) || (x.lx - y.lx); });
        arr.forEach(function (r, i) {
          var bits = [];
          if (sd !== 'C') bits.push(t(sd === 'L' ? 'sideL' : 'sideR'));
          if (arr.length === 2) bits.push(t(i === 0 ? 'posUp' : 'posDown'));
          else if (arr.length > 2) bits.push(String(i + 1));
          out[r.id] = base + (bits.length ? ' (' + bits.join(', ') + ')' : '');
        });
      });
      // hâlâ aynı ad varsa numara ekle
      var seenN = {};
      list.forEach(function (r) { var nm = out[r.id]; if (seenN[nm]) { seenN[nm]++; out[r.id] = nm + ' ' + seenN[nm]; } else seenN[nm] = 1; });
    });
    NAME_CACHE[key] = out;
    return out;
  }
  function roleName(role) { var v = t('r_' + role); return v === undefined ? t('r_part') : v; }
  function colorOf(e, num) { var c = e.palette[num - 1]; return c ? L(c.n) : ''; }
  // figürün yazılı betimlemesi (görme engelli oyuncular ve herkes için)
  var ROLE_ORDER = ['hat', 'band', 'flap', 'plume', 'visor', 'hood', 'veil', 'coat', 'lining', 'facing', 'tail', 'collar', 'vcollar', 'vest', 'sleeve', 'cuff', 'pocket', 'patch', 'tie', 'pad',
    'sash', 'belt', 'bandolier', 'susp', 'pouch', 'box', 'canteen', 'apron', 'apronband', 'trousers', 'tpocket', 'gaiter', 'shoe'];
  function describe(e) {
    var regs = FIG.assemble(e).regions, seen = {}, parts = [];
    ROLE_ORDER.concat(Object.keys(e.roles || {})).forEach(function (role) {
      if (seen[role]) return; seen[role] = 1;
      var r = regs.filter(function (x) { return x.role === role; })[0]; if (!r) return;
      parts.push(roleName(role) + ': ' + colorOf(e, r.num).toLocaleLowerCase(S.lang));
    });
    return t('descIntro', { n: L(e.name) }) + ' ' + parts.join(', ') + '.';
  }
  function checkBadges() {
    var fresh2 = BADGES.filter(function (b) { return S.badges.indexOf(b.id) < 0 && b.ok(); });
    if (!fresh2.length) return;
    fresh2.forEach(function (b) { S.badges.push(b.id); });
    save();
    var b = fresh2[0], msg = t('badgeNew', { b: t('b_' + b.id) });
    setTimeout(function () { toast(b.ic + ' ' + msg, true); announce(msg); SFX.good(); }, 900);
  }
  function setLime(text, mood) {
    var b = $('#limeText'); if (!b) return;
    b.textContent = text;
    var bar = b.parentNode, old = $('.lime', bar);
    if (old) { var tmp = document.createElement('div'); tmp.innerHTML = lime(mood); var n = tmp.firstChild; n.classList.add('bounce'); bar.replaceChild(n, old); }
  }

  // ---------- ses ----------
  var SFX = AUDIO;
  AUDIO.set({ sfx: S.sound, music: false });
  function startAudio() { AUDIO.set({ sfx: S.sound, music: S.music }); AUDIO.unlock(); }
  // Keep the gesture handler: iOS may require a new gesture after an interruption.
  document.addEventListener('pointerdown', startAudio, { passive: true });
  document.addEventListener('keydown', startAudio);

  // ---------- seslendirme ----------
  var SPEECH = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  var speaking = false;
  function speak(text, btn) {
    if (!SPEECH) { toast(t('noSpeech')); return; }
    var synth = window.speechSynthesis;
    if (speaking) { synth.cancel(); speaking = false; setSpeakBtn(false); return; }
    synth.cancel();
    var lang = LANGS.filter(function (l) { return l.code === S.lang; })[0].speech;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.95; u.pitch = 1.05;
    var voices = synth.getVoices() || [];
    var v = voices.filter(function (x) { return x.lang && x.lang.replace('_', '-').toLowerCase().indexOf(S.lang) === 0; })[0];
    if (v) u.voice = v;
    u.onend = u.onerror = function () { speaking = false; setSpeakBtn(false); };
    speaking = true; setSpeakBtn(true);
    synth.speak(u);
  }
  function stopSpeak() { if (SPEECH) { try { window.speechSynthesis.cancel(); } catch (e) { } } speaking = false; setSpeakBtn(false); }
  function setSpeakBtn(on) {
    $$('[data-act="speak"]').forEach(function (b) { b.classList.toggle('on', on); b.innerHTML = on ? IC.stop : IC.speaker; b.setAttribute('aria-label', on ? t('stop') : t('speak')); });
  }
  function musicBtn() { return '<button class="ibtn' + (S.music ? ' on' : '') + '" data-act="music" aria-pressed="' + S.music + '" aria-label="' + esc(t('music')) + '">' + (S.music ? IC.music : IC.musicOff) + '</button>'; }
  function syncMusicBtns() { $$('[data-act="music"]').forEach(function (b) { b.classList.toggle('on', S.music); b.setAttribute('aria-pressed', S.music); b.innerHTML = S.music ? IC.music : IC.musicOff; }); }
  function speakBtn() { return (S.voice && SPEECH) ? '<button class="ibtn" data-act="speak" aria-label="' + esc(t('speak')) + '">' + IC.speaker + '</button>' : ''; }

  // ---------- katmanlar ----------
  var toastTimer;
  function toast(msg, good) {
    var old = $('.toast'); if (old) old.remove();
    clearTimeout(toastTimer);
    var d = document.createElement('div'); d.className = 'toast' + (good ? ' good' : ''); d.textContent = msg;
    document.body.appendChild(d);
    toastTimer = setTimeout(function () { d.remove(); }, 2200);
  }
  function closeOverlay() {
    var o = $('.overlay'); if (o) { o.remove(); if (o._ret && o._ret.isConnected) { try { o._ret.focus({ preventScroll: true }); } catch (e) { } } }
    document.documentElement.classList.remove('overlay-open');
    syncHeroTimer();
  }
  function sheet(html, cls) {
    closeOverlay();
    var ret = document.activeElement;
    var o = document.createElement('div'); o.className = 'overlay' + (cls ? ' ' + cls : '');
    o._ret = ret;
    o.innerHTML = html;
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('[data-close]')) { SFX.tap(); closeOverlay(); } });
    document.body.appendChild(o);
    document.documentElement.classList.add('overlay-open');
    syncHeroTimer();
    var f = $('button', o); if (f) f.focus({ preventScroll: true });
    return o;
  }
  function confetti() {
    if (!appActive || REDUCED) return;
    var cols = ['#d4af37', '#6f9e62', '#2c3f73', '#c8553d', '#a2c4c9', '#f3dc8a'];
    for (var i = 0; i < 36; i++) {
      var c = document.createElement('i'); c.className = 'confetti';
      c.style.left = (Math.random() * 100) + 'vw';
      c.style.background = cols[i % cols.length];
      c.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
      c.style.animationDelay = (Math.random() * 0.4) + 's';
      document.body.appendChild(c);
      setTimeout((function (n) { return function () { n.remove(); }; })(c), 4200);
    }
  }
  function stampFx(year) {
    if (!appActive || REDUCED) return;
    var d = document.createElement('div'); d.className = 'stampfx';
    d.innerHTML = '<div class="stp"><div class="y">' + esc(year) + '</div><div class="t">' + esc(t('stampDone')) + '</div></div>';
    document.body.appendChild(d);
    setTimeout(SFX.stamp, 250);
    setTimeout(function () { d.remove(); }, 2200);
  }

  // ---------- gezinme ----------
  var APP = $('#app');
  var cur = { s: 'home', p: {} };
  var focusNext = false;
  function go(s, p, push) {
    settlePaintEffects();
    stopSpeak(); closeOverlay();
    cur = { s: s, p: p || {} };
    if (push !== false) { try { history.pushState(cur, ''); } catch (e) { } }
    render();
  }
  function back() {
    if (history.state && history.state.s && history.state.s !== 'home') history.back();
    else go(parentOf(cur.s), {}, false);
  }
  function parentOf(s) { return s === 'era' ? 'map' : s === 'game' ? 'games' : 'home'; }
  window.addEventListener('popstate', function (e) {
    var st = e.state;
    if ($('.overlay')) { closeOverlay(); try { history.pushState(cur, ''); } catch (x) { } return; }
    if (st && st.s) go(st.s, st.p, false); else go('home', {}, false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($('.overlay')) closeOverlay(); }
    if (e.key === 'Tab') {
      var o = $('.overlay'); if (!o) return;
      var f = $$('button:not([disabled]), input, a[href], [tabindex="0"]', o); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  function render() {
    settlePaintEffects();
    clearInterval(heroTimer); heroTimer = null;
    document.documentElement.lang = S.lang;
    document.title = t('appName');
    var fn = { home: rHome, map: rMap, era: rEra, album: rMuseum, museum: rMuseum, games: rGames, game: rGame, sources: rSources, privacy: rLegal, terms: rLegal }[cur.s] || rHome;
    applyPrefs();
    fn();
    var h = $('#app h1');
    if (h && focusNext) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { } }
    focusNext = true;
    wakeMotion();
    if (window.NATIVE) window.NATIVE.setScreen(cur.s);
  }
  function bar(title, sub, extra) {
    return '<header class="bar"><button class="ibtn" data-act="back" aria-label="' + esc(t('back')) + '">' + IC.back + '</button>' +
      '<h1>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '<span>' + esc(title) + '</span></h1>' + (extra || '') + '</header>';
  }

  // global tıklama yönlendirici
  APP.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-act');
    if (a === 'back') { SFX.tap(); back(); }
    else if (a === 'speak') speak(speakText(), b);
    else if (a === 'settings') { SFX.tap(); openSettings(); }
    else if (a === 'music') { S.music = !S.music; save(); AUDIO.set({ music: S.music }); if (S.music) AUDIO.unlock(); syncMusicBtns(); SFX.tap(); }
    else if (a === 'go') { SFX.tap(); go(b.getAttribute('data-to'), b.getAttribute('data-i') ? { i: +b.getAttribute('data-i') } : (b.getAttribute('data-g') ? { g: b.getAttribute('data-g') } : {})); }
  });

  function speakText() {
    var parts = [];
    var lt = $('#limeText'); if (lt) parts.push(lt.textContent);
    if (cur.s === 'era') {
      var e = ERAS[cur.p.i];
      if (E.tab === 'explore' && S.eras[e.id].done) { parts.push(L(e.social)); e.details.forEach(function (d, i) { parts.push((i + 1) + '. ' + L(d)); }); }
      if (E.tab === 'quiz' && E.q && E.q.qi < 3 && S.eras[e.id].done) {
        var q = e.quiz[E.q.order[E.q.qi]]; parts.push(L(q.q));
        E.q.opts.forEach(function (oi, k) { parts.push(String.fromCharCode(65 + k) + '. ' + L(q.o)[oi]); });
      }
    }
    return parts.join('. ');
  }

  // ---------- ayarlar ----------
  function contactLink() {
    return '<p class="contact"><span>' + esc(t('contact')) + '</span><a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a></p>';
  }
  function legalLink(screen) {
    return '<button class="btn small" data-act="go" data-to="' + screen + '">' + IC.book + esc(t(screen === 'terms' ? 'termsTitle' : 'privacyTitle')) + '</button>';
  }
  function openSettings() {
    var langs = LANGS.map(function (l) { return '<button data-lang="' + l.code + '" class="' + (l.code === S.lang ? 'on' : '') + '" lang="' + l.code + '">' + esc(l.name) + '</button>'; }).join('');
    function tg(k) { return '<div class="segc" data-tg="' + k + '" role="group"><button data-v="1" class="' + (S[k] ? 'on' : '') + '" aria-pressed="' + !!S[k] + '">' + esc(t('on')) + '</button><button data-v="0" class="' + (!S[k] ? 'on' : '') + '" aria-pressed="' + !S[k] + '">' + esc(t('off')) + '</button></div>'; }
    var vib = !!(window.NATIVE || navigator.vibrate);
    var o = sheet('<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(t('settings')) + '"><div class="grab"></div><h2>' + esc(t('settings')) + '</h2>' +
      '<div class="row col"><span>' + esc(t('language')) + '</span><div class="langgrid">' + langs + '</div></div>' +
      '<div class="row"><span>' + esc(t('music')) + '</span>' + tg('music') + '</div>' +
      '<div class="row"><span>' + esc(t('sound')) + '</span>' + tg('sound') + '</div>' +
      (vib ? '<div class="row"><span>' + esc(t('vibration')) + '</span>' + tg('vibe') + '</div>' : '') +
      (SPEECH ? '<div class="row"><span>' + esc(t('narration')) + '</span>' + tg('voice') + '</div>' : '') +
      '<div class="row col"><span>' + esc(t('level')) + '</span><div class="segc lvl" role="group" aria-label="' + esc(t('level')) + '">' +
      LEVELS.map(function (l) { return '<button data-level="' + l + '" class="' + (S.level === l ? 'on' : '') + '" aria-pressed="' + (S.level === l) + '">' + esc(t('lv_' + l)) + '</button>'; }).join('') + '</div>' +
      '<small class="hint">' + esc(t('lvHint_' + S.level)) + '</small></div>' +
      '<h3 class="sub">' + esc(t('access')) + '</h3>' +
      '<div class="row"><span>' + esc(t('partList')) + '</span>' + tg('list') + '</div>' +
      (SPEECH ? '<div class="row"><span>' + esc(t('guide')) + '</span>' + tg('guide') + '</div>' : '') +
      '<div class="row"><span>' + esc(t('contrast')) + '</span>' + tg('hc') + '</div>' +
      '<div class="row"><span>' + esc(t('bigText')) + '</span>' + tg('big') + '</div>' +
      '<div class="row"><span>' + esc(t('calm')) + '</span>' + tg('calm') + '</div>' +
      '<small class="hint">' + esc(t('accessHint')) + '</small>' +
      '<div class="row col"><label for="artistName">' + esc(t('artistName')) + '</label><input id="artistName" class="txt" maxlength="24" autocomplete="off" value="' + esc(S.name) + '" placeholder="' + esc(t('artistPlaceholder')) + '"></div>' +
      legalLink('privacy') + legalLink('terms') +
      '<button class="btn" data-reset>' + esc(t('reset')) + '</button>' +
      '<button class="btn primary" data-close>' + esc(t('close')) + '</button>' +
      contactLink() +
      '<p style="text-align:center;color:var(--muted);font-size:.8rem;margin-top:12px;font-weight:700">' + esc(t('appName')) + ' · ' + esc(t('ver')) + ' ' + VERSION + '<br>' + esc(COPYRIGHT) + '</p></div>');
    var nm = $('#artistName', o);
    nm.addEventListener('input', function () { S.name = cleanName(nm.value); save(); });
    o.addEventListener('click', function (e) {
      var legal = e.target.closest('[data-to="privacy"], [data-to="terms"]');
      if (legal) { SFX.tap(); go(legal.getAttribute('data-to')); return; }
      var lb = e.target.closest('[data-lang]');
      if (lb) { S.lang = lb.getAttribute('data-lang'); save(); SFX.pick(); focusNext = false; render(); openSettings(); var lb2 = $('[data-lang="' + S.lang + '"]'); if (lb2) lb2.focus(); return; }
      var lv = e.target.closest('[data-level]');
      if (lv) { S.level = lv.getAttribute('data-level'); save(); SFX.pick(); focusNext = false; render(); openSettings(); var nb = $('[data-level="' + S.level + '"]'); if (nb) nb.focus(); announce(t('lv_' + S.level) + '. ' + t('lvHint_' + S.level)); return; }
      var tb = e.target.closest('[data-tg] button');
      if (tb) {
        var k = tb.parentNode.getAttribute('data-tg'); S[k] = tb.getAttribute('data-v') === '1'; save();
        if (k === 'calm') { REDUCED = S.calm || motionQuery.matches; if (REDUCED) settlePaintEffects(); }
        AUDIO.set({ sfx: S.sound, music: S.music }); if (S.music) AUDIO.unlock();
        if (k === 'vibe' && S.vibe) buzz(30);
        SFX.pick(); focusNext = false; render(); openSettings();
        var back2 = $('[data-tg="' + k + '"] button[data-v="' + (S[k] ? 1 : 0) + '"]'); if (back2) back2.focus();
        return;
      }
      if (e.target.closest('[data-reset]')) confirmReset();
    });
  }
  function confirmReset() {
    var o = sheet('<div class="box" role="alertdialog" aria-modal="true"><p>' + esc(t('resetConfirm')) + '</p><div class="btnrow"><button class="btn" data-close>' + esc(t('cancel')) + '</button><button class="btn navy" data-yes>' + esc(t('yes')) + '</button></div></div>', 'modal');
    $('[data-yes]', o).addEventListener('click', function () {
      var keep = { lang: S.lang, sound: S.sound, voice: S.voice, music: S.music, vibe: S.vibe, name: S.name, level: S.level, hc: S.hc, big: S.big, calm: S.calm, guide: S.guide, list: S.list };
      S = fresh(); Object.keys(keep).forEach(function (k) { S[k] = keep[k]; }); save();
      closeOverlay(); go('home', {}, false);
    });
  }

  // ---------- ana sayfa ----------
  var heroIdx = 0, heroTimer = null;
  function heroEras() { var d = ERAS.filter(function (e) { return S.eras[e.id].done; }); return d.length ? d : [ERAS[0]]; }
  function syncHeroTimer() {
    var list = heroEras();
    var run = cur && cur.s === 'home' && appActive && !motionIdle && !REDUCED && !$('.overlay') && list.length > 1;
    if (!run) { clearInterval(heroTimer); heroTimer = null; return; }
    if (heroTimer !== null) return;
    heroTimer = setInterval(function () {
      heroIdx = (heroIdx + 1) % list.length;
      var h = $('#hero'); if (!h) return;
      h.innerHTML = FIG.scene(list[heroIdx], { mode: 'done', crop: FULL_CROP, wobble: true, tex: S.eras[list[heroIdx].id].t, label: eraTitle(list[heroIdx]) }).svg;
      $$('.hero-strip i').forEach(function (x, i) { x.classList.toggle('on', i === heroIdx); });
    }, 4500);
  }
  function rHome() {
    var n = doneCount(), list = heroEras();
    heroIdx = heroIdx % list.length;
    APP.innerHTML = '<div class="scr home"><div class="home-inner"><div class="home-header">' +
      '<div class="home-top">' + musicBtn() + speakBtn() + '<button class="ibtn" data-act="settings" aria-label="' + esc(t('settings')) + '">' + IC.gear + '</button></div>' +
      '<div class="title"><h1>' + esc(t('appName')) + '</h1><p>' + esc(t('appSub')) + '</p></div></div><div class="home-showcase">' +
      '<div class="hero" id="hero">' + FIG.scene(list[heroIdx], { mode: 'done', crop: FULL_CROP, wobble: true, tex: S.eras[list[heroIdx].id].t, label: eraTitle(list[heroIdx]) }).svg + '</div>' +
      (list.length > 1 ? '<div class="hero-strip">' + list.map(function (e, i) { return '<i class="' + (i === heroIdx ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '') +
      '</div><div class="home-content">' +
      limeBar(t('welcome')).replace('class="lime-bar"', 'class="lime-bar" style="padding:0"') +
      '<div class="prog">' + esc(t('progress', { n: n, t: ERAS.length })) + '</div><div class="pbar"><i style="width:' + (n / ERAS.length * 100) + '%"></i></div>' +
      '<div class="menu">' +
      '<button class="btn primary" data-act="go" data-to="map">' + IC.brush + esc(n ? t('cont') : t('play')) + '</button>' +
      '<button class="btn" data-act="go" data-to="museum">' + IC.museum + esc(t('museum')) + '</button>' +
      '<button class="btn" data-act="go" data-to="games">' + IC.puzzle + esc(t('games')) + '</button>' +
      '<button class="btn" data-act="go" data-to="sources" style="grid-column:1/-1">' + IC.sources + esc(t('sources')) + '</button>' +
      '</div></div></div></div>';
    syncHeroTimer();
  }

  // ---------- harita ----------
  function rMap() {
    var firstOpen = -1;
    ERAS.forEach(function (e, i) { if (firstOpen < 0 && unlocked(i) && !S.eras[e.id].done) firstOpen = i; });
    var nodes = ERAS.map(function (e, i) {
      var st = S.eras[e.id], ok = unlocked(i);
      var mini = FIG.scene(e, { mode: st.done ? 'done' : 'ghost', crop: MINI_CROP, still: true, noBg: true, tex: st.t, label: eraTitle(e) }).svg;
      var h = '<button class="node' + (ok ? '' : ' locked') + (i === firstOpen ? ' current' : '') + '" ' + (ok ? 'data-act="go" data-to="era" data-i="' + i + '"' : 'data-locked="1"') +
        ' aria-label="' + esc(eraTitle(e) + ', ' + L(e.war) + (ok ? (st.done ? ', ' + t('doneA') + ', ' + t('starsA', { n: st.stars }) : '') : ', ' + t('locked'))) + '">' +
        '<div class="mini">' + mini + '</div><div class="info"><div class="yr">' + esc(e.year) + '</div><div class="nm">' + esc(L(e.name)) + '</div><div class="wr">' + esc(L(e.war)) + '</div>' +
        (st.done ? '<div class="st">' + stars(st.stars) + '</div>' : '') + '</div>' +
        (ok ? '' : '<span class="lock">' + IC.lock + '</span>') +
        (st.done ? '<span class="badge">✓</span>' : '') + '</button>';
      return h + (i < ERAS.length - 1 ? '<div class="link"></div>' : '');
    }).join('');
    APP.innerHTML = '<div class="scr">' + bar(t('mapTitle'), t('progress', { n: doneCount(), t: ERAS.length }), musicBtn() + speakBtn()) +
      '<div class="scroll">' + limeBar(t('mapLime')) + '<div class="wrap"><div class="map">' + nodes + '</div></div></div></div>';
    $$('[data-locked]').forEach(function (b) { b.addEventListener('click', function () { SFX.bad(); toast(t('lockedHint')); }); });
    var c = $('.node.current'); if (c) setTimeout(function () { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
  }

  // ---------- dönem ekranı ----------
  var E = {};
  var BASE_VB = PAINT_CROP.split(' ').map(Number);
  function rEra() {
    var i = cur.p.i;
    if (typeof i !== 'number' || !ERAS[i] || !unlocked(i)) { go('map', {}, false); return; }
    var e = ERAS[i], st = S.eras[e.id];
    if (E.id !== e.id) E = { id: e.id, tab: 'paint', sel: 0, hist: [], vb: BASE_VB.slice(), q: null, free: false, fsel: null, showList: false };
    E.painted = {}; st.p.forEach(function (id) { E.painted[id] = true; });

    APP.innerHTML = '<div class="scr era" data-tab="' + E.tab + '">' +
      bar(eraTitle(e), L(e.war), musicBtn() + speakBtn()) +
      limeBar(L(e.lime), 'happy') +
      '<div class="era-body">' +
      '<section class="pane pane-paint"><div class="stage" id="stage"></div><div class="side-ctrls" id="ctrls"></div></section>' +
      '<section class="pane pane-side">' +
      '<div class="seg segc"><button data-tab="explore">' + esc(t('tabExplore')) + '</button><button data-tab="quiz">' + esc(t('tabQuiz')) + '</button></div>' +
      '<div class="pane-explore" id="explore"></div><div class="pane-quiz" id="quiz"></div></section>' +
      '</div>' +
      '<nav class="tabs" role="tablist">' +
      '<button class="tab" data-tab="paint" role="tab">' + (st.done ? IC.figure : IC.brush) + '<span>' + esc(st.done ? t('tabFigure') : t('tabPaint')) + '</span></button>' +
      '<button class="tab" data-tab="explore" role="tab">' + IC.search + '<span>' + esc(t('tabExplore')) + '</span></button>' +
      '<button class="tab" data-tab="quiz" role="tab">' + IC.quiz + '<span>' + esc(t('tabQuiz')) + '</span></button>' +
      '</nav></div>';
    drawStage(); drawCtrls(); drawExplore(); drawQuiz(); syncTabs();

    $$('.tab, .seg button', APP).forEach(function (b) {
      b.addEventListener('click', function () { SFX.tap(); setTab(b.getAttribute('data-tab')); });
    });
    var stage = $('#stage');
    stage.addEventListener('click', onStage);
    stage.addEventListener('keydown', a11yKey);
    bindZoom(stage);
  }
  function setTab(tab) {
    E.tab = tab; stopSpeak();
    var s = $('.scr.era'); if (s) s.setAttribute('data-tab', tab);
    syncTabs();
    if (tab === 'quiz') drawQuiz();
  }
  function syncTabs() {
    var e = ERAS[cur.p.i], done = S.eras[e.id].done;
    $$('.tab').forEach(function (b) {
      var tb = b.getAttribute('data-tab');
      b.classList.toggle('on', tb === E.tab);
      b.setAttribute('aria-selected', tb === E.tab ? 'true' : 'false');
      b.classList.toggle('lock', tb !== 'paint' && !done);
    });
    var sideTab = E.tab === 'quiz' ? 'quiz' : 'explore';
    $$('.seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === sideTab); });
  }

  // ----- yakınlaştırma ve kaydırma -----
  function applyVB() { var svg = $('#stage svg.scene'); if (svg && E.vb) svg.setAttribute('viewBox', E.vb.map(function (v) { return v.toFixed(2); }).join(' ')); var r = $('#stage [data-tool="fit"]'); if (r) r.classList.toggle('hide', isFit()); }
  function isFit() { return Math.abs(E.vb[2] - BASE_VB[2]) < 0.5; }
  function clampVB() {
    var b = BASE_VB, v = E.vb, minW = b[2] * 0.26;
    if (v[2] > b[2]) { v[2] = b[2]; v[3] = b[3]; }
    if (v[2] < minW) { v[3] = v[3] * minW / v[2]; v[2] = minW; }
    var m = 0.12;
    v[0] = Math.min(Math.max(v[0], b[0] - v[2] * m), b[0] + b[2] - v[2] + v[2] * m);
    v[1] = Math.min(Math.max(v[1], b[1] - v[3] * m), b[1] + b[3] - v[3] + v[3] * m);
    if (Math.abs(v[2] - b[2]) < 0.5) { v[0] = b[0]; v[1] = b[1]; }
  }
  function zoomAt(f, sx, sy) {
    var v = E.vb, nw = v[2] * f, nh = v[3] * f;
    if (sx === undefined) { sx = v[0] + v[2] / 2; sy = v[1] + v[3] / 2; }
    E.vb = [sx - (sx - v[0]) * f, sy - (sy - v[1]) * f, nw, nh];
    clampVB(); applyVB();
  }
  function toSvg(cx, cy) {
    var svg = $('#stage svg.scene'); if (!svg) return null;
    var m = svg.getScreenCTM(); if (!m) return null;
    var p = svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(m.inverse());
  }
  function bindZoom(stage) {
    var pts = {}, start = null;
    E.dragged = false;
    stage.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('.tools')) return;
      pts[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 1) { E.dragged = false; start = { x: ev.clientX, y: ev.clientY, vb: E.vb.slice() }; }
      if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]];
        var mid = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
        start = { pinch: true, d: Math.hypot(a.x - b.x, a.y - b.y), vb: E.vb.slice(), mid: mid };
        E.dragged = true;
      }
    });
    stage.addEventListener('pointermove', function (ev) {
      if (!pts[ev.pointerId] || !start) return;
      pts[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pts);
      if (start.pinch && ids.length >= 2) {
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (!start.mid || d < 1) return;
        var f = start.d / d, v = start.vb;
        E.vb = [start.mid.x - (start.mid.x - v[0]) * f, start.mid.y - (start.mid.y - v[1]) * f, v[2] * f, v[3] * f];
        clampVB(); applyVB();
      } else if (!start.pinch) {
        var dx = ev.clientX - start.x, dy = ev.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 7) E.dragged = true;
        if (E.dragged && !isFit()) {
          var svg = $('#stage svg.scene'), m = svg && svg.getScreenCTM(); if (!m) return;
          E.vb = [start.vb[0] - dx / m.a, start.vb[1] - dy / m.d, start.vb[2], start.vb[3]];
          clampVB(); applyVB();
        }
      }
    });
    function up(ev) { delete pts[ev.pointerId]; if (!Object.keys(pts).length) start = null; else if (start && start.pinch) start = null; }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('pointerleave', up);
    stage.addEventListener('wheel', function (ev) {
      if (S.eras[ERAS[cur.p.i].id].done) return;
      ev.preventDefault();
      var p = toSvg(ev.clientX, ev.clientY); if (!p) return;
      zoomAt(ev.deltaY > 0 ? 1.12 : 1 / 1.12, p.x, p.y);
    }, { passive: false });
    stage.addEventListener('dblclick', function (ev) {
      if (S.eras[ERAS[cur.p.i].id].done) return;
      var p = toSvg(ev.clientX, ev.clientY); if (!p) return;
      if (isFit()) zoomAt(0.5, p.x, p.y); else { E.vb = BASE_VB.slice(); applyVB(); }
    });
  }

  function drawStage(reveal) {
    settlePaintEffects();
    var e = ERAS[cur.p.i], st = S.eras[e.id], stage = $('#stage');
    var hot = null;
    if (st.done && !E.free) { hot = e.details.map(function (d) { return FIG.anchor(e, d.at); }); E.vb = BASE_VB.slice(); }
    var sc;
    if (st.done && E.free) {
      var all = {}; REG_IDS[e.id].forEach(function (id) { all[id] = true; });
      sc = FIG.scene(e, { mode: 'paint', painted: all, tex: st.t, crop: PAINT_CROP, still: true, label: eraTitle(e) });
    } else sc = FIG.scene(e, { mode: st.done ? 'done' : 'paint', painted: E.painted, tex: st.t, selected: E.sel, crop: PAINT_CROP, hotspots: hot, wobble: st.done, label: st.done ? describe(e) : eraTitle(e) });
    E.regions = sc.regions;
    var ref = (!st.done && S.level === 'hard') ? '<div class="ref" aria-hidden="true"><small>' + esc(t('refImg')) + '</small>' + FIG.scene(e, { mode: 'done', crop: MINI_CROP, still: true, noBg: true, tex: st.t, label: '' }).svg + '</div>' : '';
    var tools = st.done ? '' : ref + '<div class="tools">' +
      '<button class="tbtn" data-tool="zin" aria-label="' + esc(t('zoomIn')) + '">' + IC.plus + '</button>' +
      '<button class="tbtn" data-tool="zout" aria-label="' + esc(t('zoomOut')) + '">' + IC.minus + '</button>' +
      '<button class="tbtn hide" data-tool="fit" aria-label="' + esc(t('zoomReset')) + '">' + IC.fit + '</button>' +
      '<button class="tbtn" data-tool="hint" aria-label="' + esc(t('hint')) + '">' + IC.bulb + '</button>' +
      '<button class="tbtn" data-tool="undo" aria-label="' + esc(t('undo')) + '"' + (E.hist.length ? '' : ' disabled style="opacity:.4"') + '>' + IC.undo + '</button></div>';
    stage.innerHTML = sc.svg + tools;
    stage.classList.toggle('lv-easy', !st.done && S.level === 'easy');
    stage.classList.toggle('lv-hard', !st.done && S.level === 'hard');
    stage.classList.toggle('free', !!(st.done && E.free));
    if (st.done && E.free) Object.keys(st.free).forEach(function (rid) { var pth = $('#stage .reg[data-rid="' + rid + '"]'); if (pth) pth.style.fill = st.free[rid]; });
    a11yStage(e, st);
    if (!st.done) applyVB();
    if (!st.done && S.level === 'easy' && E.sel) $$('#stage .num').forEach(function (n) { n.classList.toggle('match', +n.getAttribute('data-num') === E.sel); });
    if (!reveal) $$('.reveal', stage).forEach(function (n) { n.classList.remove('reveal'); });
  }
  // ekran okuyucu (VoiceOver/TalkBack) ve klavye: numaralar ve keşif noktaları düğme olarak okunur
  function a11yStage(e, st) {
    var svg = $('#stage svg.scene'); if (!svg) return;
    if (st.done && !E.free) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', describe(e)); }
    else svg.setAttribute('role', 'group');
    var names = partNames(e);
    $$('#stage .num').forEach(function (n) {
      var k = +n.getAttribute('data-num');
      n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
      n.setAttribute('aria-label', (names[n.getAttribute('data-rid')] || '') + ' · ' + k + ' ' + colorOf(e, k));
    });
    if (st.done && !E.free) $$('#stage .hot').forEach(function (h) { h.removeAttribute('aria-hidden'); });
    $$('#stage .hot').forEach(function (h, i) {
      h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
      h.setAttribute('aria-label', t('look') + ' ' + (i + 1));
    });
    rove();
  }
  // numaralar arasında ok tuşlarıyla gezinme (tek sekme durağı)
  function rove() {
    var items = $$('#stage .num, #stage .hot:not([aria-hidden])');
    if (!items.length) return;
    var act = items.filter(function (x) { return x.getAttribute('tabindex') === '0'; })[0] || items[0];
    items.forEach(function (x) { x.setAttribute('tabindex', x === act ? '0' : '-1'); });
  }
  function a11yKey(ev) {
    var arrows = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (arrows[ev.key] || ev.key === 'Home' || ev.key === 'End') {
      var cur0 = ev.target.closest && ev.target.closest('#stage .num, #stage .hot'); if (!cur0) return;
      var items = $$('#stage .num, #stage .hot:not([aria-hidden])'), k = items.indexOf(cur0);
      var nk = ev.key === 'Home' ? 0 : ev.key === 'End' ? items.length - 1 : (k + arrows[ev.key] + items.length) % items.length;
      ev.preventDefault();
      items.forEach(function (x, i) { x.setAttribute('tabindex', i === nk ? '0' : '-1'); });
      items[nk].focus();
      return;
    }
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    var el = ev.target.closest && ev.target.closest('#stage .num, #stage .hot');
    if (!el) return;
    ev.preventDefault();
    var r = el.getBoundingClientRect();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  }
  function toolName(k) { return t('t_' + k); }
  function drawCtrls() {
    var e = ERAS[cur.p.i], st = S.eras[e.id], c = $('#ctrls');
    if (st.done && E.free) { drawFreeCtrls(e, st, c); return; }
    if (st.done) {
      c.innerHTML = '<div class="donebar"><div class="stars" role="img" aria-label="' + esc(t('starsA', { n: st.stars })) + '">' + stars(st.stars) + '</div>' +
        '<button class="btn small" data-tab-go="explore">' + IC.search + esc(t('tabExplore')) + '</button>' +
        '<button class="btn small" data-card="1">' + IC.card + esc(t('cardMake')) + '</button>' +
        '<button class="btn small" data-free="1">' + IC.palette + esc(t('free')) + '</button>' +
        '<button class="btn small primary" data-tab-go="quiz">' + IC.quiz + esc(t('tabQuiz')) + '</button></div>';
      $$('[data-tab-go]', c).forEach(function (b) { b.addEventListener('click', function () { SFX.tap(); setTab(b.getAttribute('data-tab-go')); }); });
      $('[data-card]', c).addEventListener('click', function () { SFX.tap(); openCard(e); });
      $('[data-free]', c).addEventListener('click', function () { SFX.tap(); E.free = true; E.fsel = null; setLime(t('freeLime'), 'happy'); announce(t('freeLime')); drawStage(); drawCtrls(); var f = $('#ctrls .sw'); if (f) f.focus(); });
      return;
    }
    var total = E.regions.length, got = E.regions.filter(function (r) { return E.painted[r.id]; }).length;
    var selHex = E.sel ? e.palette[E.sel - 1].hex : '#d4af37';
    var tl = TOOLS.map(function (k) {
      return '<button class="tool' + (S.tool === k ? ' on' : '') + '" data-tl="' + k + '" aria-pressed="' + (S.tool === k) + '" aria-label="' + esc(toolName(k)) + '" title="' + esc(toolName(k)) + '" style="--tc:' + selHex + '">' + TOOL_IC[k] + '<span>' + esc(toolName(k)) + '</span></button>';
    }).join('');
    var sw = e.palette.map(function (p, k) {
      var num = k + 1;
      var left = E.regions.filter(function (r) { return r.num === num && !E.painted[r.id]; }).length;
      var light = isLight(p.hex);
      return '<button class="sw' + (E.sel === num ? ' sel' : '') + (left ? '' : ' used') + '" data-num="' + num + '" style="background:' + p.hex + ';color:' + (light ? '#1b2a4a' : '#fff') + '" aria-label="' + num + ' ' + esc(L(p.n)) + '" aria-pressed="' + (E.sel === num) + '"><b>' + num + '</b><small>' + esc(L(p.n)) + '</small><i class="left">' + left + '</i></button>';
    }).join('');
    var showList = S.list || S.level === 'easy' || E.showList;
    c.innerHTML = '<div class="pgs"><span>' + got + '/' + total + '</span><div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + got + '" aria-label="' + esc(t('aProgress', { g: got, t: total })) + '"><i style="width:' + (got / total * 100) + '%"></i></div>' +
      '<button class="chip' + (showList ? ' on' : '') + '" data-plist aria-pressed="' + showList + '">' + IC.list + esc(t('parts')) + '</button></div>' +
      '<div class="toolrow" role="toolbar" aria-label="' + esc(t('tools')) + '">' + tl + '</div><div class="palette" role="group" aria-label="' + esc(t('colors')) + '">' + sw + '</div>' +
      (showList ? partListHtml(e) : '');
    $$('.sw', c).forEach(function (b) {
      b.addEventListener('click', function () {
        E.sel = +b.getAttribute('data-num'); SFX.pick(); buzz(8);
        $$('.sw', c).forEach(function (x) { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); });
        $$('#stage .num').forEach(function (n) { n.classList.toggle('match', +n.getAttribute('data-num') === E.sel); });
        $$('.tool', c).forEach(function (x) { x.style.setProperty('--tc', e.palette[E.sel - 1].hex); });
        var left = E.regions.filter(function (r) { return r.num === E.sel && !E.painted[r.id]; }).length;
        announce(t('aColor', { c: colorOf(e, E.sel), n: left }));
        var pl = $('#plist'); if (pl) { pl.outerHTML = partListHtml(e); bindPartList(e); }
      });
    });
    var pb = $('[data-plist]', c);
    pb.addEventListener('click', function () { SFX.tap(); E.showList = !showList; if (!E.showList && (S.list || S.level === 'easy')) { S.list = false; save(); } drawCtrlsKeepSel(); var nb = $('[data-plist]'); if (nb) nb.focus(); });
    bindPartList(e);
    $$('.tool', c).forEach(function (b) {
      b.addEventListener('click', function () {
        S.tool = b.getAttribute('data-tl'); save(); AUDIO.brush(S.tool); buzz(8);
        $$('.tool', c).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      });
    });
  }
  function partListHtml(e) {
    var names = partNames(e);
    if (!E.sel) return '<div class="plist" id="plist"><p>' + esc(t('partsPick')) + '</p></div>';
    var left = E.regions.filter(function (r) { return r.num === E.sel && !E.painted[r.id]; });
    if (!left.length) return '<div class="plist" id="plist"><p>' + esc(t('colorDone', { c: colorOf(e, E.sel) })) + '</p></div>';
    return '<div class="plist" id="plist" role="group" aria-label="' + esc(t('partsTitle', { c: colorOf(e, E.sel) })) + '"><p>' + esc(t('partsTitle', { c: colorOf(e, E.sel) })) + '</p>' +
      left.map(function (r) { return '<button class="pbtn" data-prid="' + r.id + '" style="--pc:' + r.hex + '"><i></i>' + esc(names[r.id]) + '</button>'; }).join('') + '</div>';
  }
  function bindPartList(e) {
    $$('#plist [data-prid]').forEach(function (b) {
      b.addEventListener('click', function () {
        var rid = b.getAttribute('data-prid'), reg = E.regions.filter(function (r) { return r.id === rid; })[0];
        if (!reg || E.painted[rid]) return;
        var svg = $('#stage svg');
        paintRegion(e, reg, svg, { x: reg.lx, y: reg.ly }, true);
      });
    });
  }
  function drawFreeCtrls(e, st, c) {
    var names = partNames(e);
    var cols = e.palette.map(function (p) { return [L(p.n), p.hex]; }).concat(FREE_COLORS.map(function (x) { return [t('c_' + x[0]), x[1]]; }));
    c.innerHTML = '<div class="palette free" role="group" aria-label="' + esc(t('colors')) + '">' + cols.map(function (x, i) {
      var light = isLight(x[1]);
      return '<button class="sw' + (E.fsel === x[1] ? ' sel' : '') + '" data-fc="' + x[1] + '" style="background:' + x[1] + ';color:' + (light ? '#1b2a4a' : '#fff') + '" aria-pressed="' + (E.fsel === x[1]) + '" aria-label="' + esc(x[0]) + '"><small>' + esc(x[0]) + '</small></button>';
    }).join('') + '</div>' +
      '<div class="btnrow free-btns"><button class="btn small" data-forig>' + esc(t('original')) + '</button><button class="btn small primary" data-fdone>' + esc(t('freeDone')) + '</button></div>' +
      ((S.list || E.showList || S.level === 'easy') ? '<div class="plist" id="flist" role="group" aria-label="' + esc(t('parts')) + '">' + (E.fsel ? E.regions.map(function (r) { return '<button class="pbtn" data-frid="' + r.id + '" style="--pc:' + (st.free[r.id] || r.hex) + '"><i></i>' + esc(names[r.id]) + '</button>'; }).join('') : '<p>' + esc(t('partsPick')) + '</p>') + '</div>'
        : '<button class="chip" data-fl>' + IC.list + esc(t('parts')) + '</button>');
    $$('[data-fc]', c).forEach(function (b) { b.addEventListener('click', function () { E.fsel = b.getAttribute('data-fc'); SFX.pick(); announce(b.getAttribute('aria-label')); $$('[data-fc]', c).forEach(function (x) { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); if ($('#flist')) { drawFreeCtrls(e, st, c); var nb = $('[data-fc="' + E.fsel + '"]'); if (nb) nb.focus(); } }); });
    var fl = $('[data-fl]', c); if (fl) fl.addEventListener('click', function () { E.showList = true; drawFreeCtrls(e, st, c); });
    $$('[data-frid]', c).forEach(function (b) { b.addEventListener('click', function () { freePaint(e, st, b.getAttribute('data-frid')); drawFreeCtrls(e, st, c); var nb = $('[data-frid="' + b.getAttribute('data-frid') + '"]'); if (nb) nb.focus(); }); });
    $('[data-forig]', c).addEventListener('click', function () { st.free = {}; save(); SFX.tap(); drawStage(); drawFreeCtrls(e, st, c); announce(t('original')); });
    $('[data-fdone]', c).addEventListener('click', function () { E.free = false; SFX.tap(); setLime(L(e.lime), 'happy'); drawStage(); drawCtrls(); checkBadges(); var f = $('[data-free]'); if (f) f.focus(); });
  }
  function freePaint(e, st, rid) {
    if (!E.fsel) { toast(t('pickColor')); announce(t('pickColor')); return; }
    st.free[rid] = E.fsel; save();
    var pth = $('#stage .reg[data-rid="' + rid + '"]'); if (pth) pth.style.fill = E.fsel;
    AUDIO.brush(S.tool); buzz(10);
    announce(t('aFree', { p: partNames(e)[rid] }));
  }
  function isLight(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150;
  }
  function svgPoint(svg, ev) {
    var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    var m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 200, y: 200 };
  }
  var NS = 'http://www.w3.org/2000/svg';
  // boyama animasyonu: bölgenin kırpma grubunun içinde, gölgelerin altında çalışır
  function paintFx(base, hex, tool, p, done) {
    var clip = base.nextElementSibling, grp = clip && clip.nextElementSibling;
    function finish() {
      base.style.fill = hex; base.classList.add('painted');
      if (grp && tool !== 'bucket') {
        var tx = document.createElementNS(NS, 'path');
        tx.setAttribute('d', base.getAttribute('d')); tx.setAttribute('fill', 'url(#tx-' + tool + ')'); tx.setAttribute('class', 'tx');
        grp.insertBefore(tx, grp.firstChild);
      }
      if (done) done();
    }
    if (!grp || REDUCED || !appActive) { finish(); return; }
    var bb; try { bb = base.getBBox(); } catch (e) { finish(); return; }
    var g = document.createElementNS(NS, 'g'); grp.insertBefore(g, grp.firstChild);
    var dur = { bucket: 260, spray: 520, crayon: 560, roller: 480, marker: 420, glitter: 520, brush: 440 }[tool] || 440;
    var R = Math.hypot(bb.width, bb.height) + 4, els = [];
    if (tool === 'roller' || tool === 'marker') {
      var r = document.createElementNS(NS, 'rect');
      r.setAttribute('fill', hex); g.appendChild(r); els.push(r);
    } else if (tool === 'spray' || tool === 'glitter') {
      for (var i = 0; i < 26; i++) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', (bb.x + Math.random() * bb.width).toFixed(1)); c.setAttribute('cy', (bb.y + Math.random() * bb.height).toFixed(1));
        c.setAttribute('r', 0); c.setAttribute('fill', hex); c._d = Math.random() * 0.5; c._s = 4 + Math.random() * (Math.max(bb.width, bb.height) / 3);
        g.appendChild(c); els.push(c);
      }
    } else if (tool === 'crayon') {
      var path = document.createElementNS(NS, 'path'), d = 'M' + bb.x.toFixed(1) + ',' + bb.y.toFixed(1), rows = Math.max(3, Math.ceil(bb.height / 5));
      for (var k = 0; k <= rows; k++) { var yy = bb.y + k * bb.height / rows; d += ' L' + (k % 2 ? bb.x : bb.x + bb.width).toFixed(1) + ',' + yy.toFixed(1); }
      path.setAttribute('d', d); path.setAttribute('fill', 'none'); path.setAttribute('stroke', hex); path.setAttribute('stroke-width', (bb.height / rows * 1.9).toFixed(1));
      path.setAttribute('stroke-linejoin', 'round'); path.setAttribute('stroke-linecap', 'round');
      g.appendChild(path); els.push(path);
      var L = path.getTotalLength ? path.getTotalLength() : 1000; path.setAttribute('stroke-dasharray', L); path.setAttribute('stroke-dashoffset', L); path._L = L;
    } else {
      var cc = document.createElementNS(NS, 'circle'); cc.setAttribute('cx', p.x); cc.setAttribute('cy', p.y); cc.setAttribute('r', 0); cc.setAttribute('fill', hex);
      g.appendChild(cc); els.push(cc);
    }
    var t0 = performance.now(), raf = null, finished = false;
    function complete() {
      if (finished) return;
      finished = true; cancelAnimationFrame(raf); g.remove();
      paintEffects = paintEffects.filter(function (f) { return f !== complete; });
      finish();
    }
    paintEffects.push(complete);
    (function frame(now) {
      if (!base.isConnected) { complete(); return; }
      var u = Math.max(0, Math.min(1, (now - t0) / dur)), ease = 1 - Math.pow(1 - u, 3);
      if (tool === 'roller') { els[0].setAttribute('x', bb.x - 2); els[0].setAttribute('y', bb.y - 2); els[0].setAttribute('width', bb.width + 4); els[0].setAttribute('height', ((bb.height + 4) * ease).toFixed(1)); }
      else if (tool === 'marker') { els[0].setAttribute('x', bb.x - 2); els[0].setAttribute('y', bb.y - 2); els[0].setAttribute('height', bb.height + 4); els[0].setAttribute('width', ((bb.width + 4) * ease).toFixed(1)); }
      else if (tool === 'spray' || tool === 'glitter') els.forEach(function (c) { var v = Math.max(0, Math.min(1, (u - c._d) / 0.5)); c.setAttribute('r', (c._s * v).toFixed(1)); });
      else if (tool === 'crayon') els[0].setAttribute('stroke-dashoffset', (els[0]._L * (1 - ease)).toFixed(1));
      else els[0].setAttribute('r', (R * ease).toFixed(1));
      if (u < 1) raf = requestAnimationFrame(frame); else complete();
    })(t0);
  }
  function onStage(ev) {
    var e = ERAS[cur.p.i], st = S.eras[e.id];
    var tool = ev.target.closest('[data-tool]');
    if (tool) {
      var tk = tool.getAttribute('data-tool');
      if (tk === 'zin') { SFX.tap(); zoomAt(0.7); }
      if (tk === 'zout') { SFX.tap(); zoomAt(1 / 0.7); }
      if (tk === 'fit') { SFX.tap(); E.vb = BASE_VB.slice(); applyVB(); }
      if (tk === 'hint') {
        SFX.tap();
        if (!E.sel) { toast(t('pickColor')); return; }
        $$('#stage .reg').forEach(function (r) {
          if (+r.getAttribute('data-num') === E.sel && !E.painted[r.getAttribute('data-rid')]) { r.classList.remove('glow'); void r.getBBox(); r.classList.add('glow'); }
        });
      }
      if (tk === 'undo' && E.hist.length) {
        var last = E.hist.pop(); delete E.painted[last]; delete st.t[last];
        st.p = st.p.filter(function (x) { return x !== last; }); save(); SFX.tap();
        drawStage(); drawCtrls();
      }
      return;
    }
    if (E.dragged) { E.dragged = false; return; }
    var hot = ev.target.closest('.hot');
    if (hot && !E.free) { openDetail(+hot.getAttribute('data-hot')); return; }
    if (st.done && E.free) { var fr = ev.target.closest('[data-rid]'); if (fr) freePaint(e, st, fr.getAttribute('data-rid')); return; }
    if (st.done) return;
    var el = ev.target.closest('[data-rid]');
    if (!el) return;
    var rid = el.getAttribute('data-rid');
    if (E.painted[rid]) return;
    var reg = E.regions.filter(function (r) { return r.id === rid; })[0];
    if (!reg) return;
    if (!E.sel) { SFX.bad(); buzz([20, 40, 20]); toast(t('pickColor')); announce(t('pickColor')); bounceSwatches(); return; }
    var svg = $('#stage svg');
    if (reg.num !== E.sel) {
      var wmsg = t('wrongPart', { n: reg.num, c: colorOf(e, reg.num) });
      if (S.level === 'easy') {
        SFX.tap();
        $$('#stage .reg').forEach(function (r) { if (+r.getAttribute('data-num') === E.sel && !E.painted[r.getAttribute('data-rid')]) { r.classList.remove('glow'); void r.getBBox(); r.classList.add('glow'); } });
        setLime(wmsg, 'happy'); announce(wmsg);
        return;
      }
      SFX.bad(); buzz([20, 40, 20]);
      var path = $('#stage .reg[data-rid="' + rid + '"]'); if (path) { path.classList.remove('shake'); void path.getBBox(); path.classList.add('shake'); }
      var badge = $('#stage .num[data-rid="' + rid + '"]'); if (badge) { badge.classList.add('match'); setTimeout(function () { if (badge.isConnected && +badge.getAttribute('data-num') !== E.sel) badge.classList.remove('match'); }, 1600); }
      setLime(wmsg, 'sad'); announce(wmsg);
      return;
    }
    paintRegion(e, reg, svg, svgPoint(svg, ev), false);
  }
  // doğru parçayı boyar (dokunuş, klavye ya da parça listesi)
  function paintRegion(e, reg, svg, p, fromList) {
    var st = S.eras[e.id], rid = reg.id;
    E.painted[rid] = true; E.hist.push(rid);
    if (st.p.indexOf(rid) < 0) st.p.push(rid);
    st.t[rid] = S.tool;
    var path2 = $('#stage .reg[data-rid="' + rid + '"]');
    var b2 = $('#stage .num[data-rid="' + rid + '"]');
    var focusWasBadge = b2 && document.activeElement === b2;
    if (b2) { b2.remove(); rove(); }
    AUDIO.brush(S.tool); buzz(12);
    var total = E.regions.length, got = E.regions.filter(function (r) { return E.painted[r.id]; }).length;
    var last2 = got >= total;
    var leftC = E.regions.filter(function (r) { return r.num === E.sel && !E.painted[r.id]; }).length;
    if (!last2) announce(t('aPainted', { p: partNames(e)[rid], c: colorOf(e, reg.num) }) + ' ' + (leftC ? t('aLeft', { n: leftC, c: colorOf(e, reg.num) }) : t('colorDone', { c: colorOf(e, reg.num) })) + ' ' + t('aProgress', { g: got, t: total }));
    if (path2) paintFx(path2, reg.hex, S.tool, p, function () {
      if (!svg.isConnected || !E.painted[rid]) return;
      if (!appActive || REDUCED) { if (last2) finishEra(); return; }
      var sp = document.createElementNS(NS, 'g');
      sp.setAttribute('class', 'spark');
      sp.innerHTML = [0, 60, 120, 180, 240, 300].map(function (a) { var r = a * Math.PI / 180; return '<circle cx="' + (p.x + Math.cos(r) * 8).toFixed(1) + '" cy="' + (p.y + Math.sin(r) * 8).toFixed(1) + '" r="2.4" fill="#f3c542"/>'; }).join('') + '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.5" fill="#fff"/>';
      svg.appendChild(sp); setTimeout(function () { sp.remove(); }, 650);
      SFX.good();
      if (last2) finishEra();
    });
    if (last2) { save(); return; }
    save();
    if (Math.random() < 0.3) setLime(pick(t('goodJob')) + ' ' + got + '/' + total, 'happy');
    drawCtrlsKeepSel();
    var ub = $('#stage [data-tool="undo"]'); if (ub) { ub.disabled = false; ub.style.opacity = ''; }
    // odağı kaybetme: listede sıradaki parçaya, yoksa sıradaki renge, sahnede sıradaki numaraya
    if (fromList) {
      var nx = $('#plist [data-prid]') || $('#ctrls .sw:not(.used)');
      if (nx) nx.focus();
    } else if (focusWasBadge) {
      var nb = $('#stage .num[data-num="' + E.sel + '"]') || $('#stage .num'); if (nb) { $$('#stage .num').forEach(function (x) { x.setAttribute('tabindex', x === nb ? '0' : '-1'); }); nb.focus(); }
    }
  }
  function drawCtrlsKeepSel() {
    var a = $('#ctrls .palette'), b = $('#ctrls .toolrow'), y = a ? a.scrollLeft : 0, z = b ? b.scrollLeft : 0;
    drawCtrls();
    if ($('#ctrls .palette')) $('#ctrls .palette').scrollLeft = y;
    if ($('#ctrls .toolrow')) $('#ctrls .toolrow').scrollLeft = z;
  }
  function bounceSwatches() { $$('.sw').forEach(function (s, i) { s.animate && s.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 380, delay: i * 50 }); }); }
  function finishEra() {
    var e = ERAS[cur.p.i], st = S.eras[e.id];
    if (st.done) return;
    st.done = true; st.p = REG_IDS[e.id].slice();
    if (S.level === 'hard') st.hard = true;
    save();
    E.hist = []; E.vb = BASE_VB.slice(); E.showList = false;
    SFX.done(); stampFx(e.year); confetti();
    buzz([70, 50, 120, 50, 220]);
    setLime(t('done'), 'wow');
    drawStage(true); drawCtrls(); drawExplore(); drawQuiz(); syncTabs();
    var tb = $('.tab[data-tab="paint"]'); if (tb) tb.innerHTML = IC.figure + '<span>' + esc(t('tabFigure')) + '</span>';
    announce(t('done') + ' ' + describe(e));
    var fb = $('#ctrls [data-tab-go="explore"]'); if (fb) fb.focus({ preventScroll: true });
    checkBadges();
  }
  function openDetail(k) {
    var e = ERAS[cur.p.i], d = e.details[k]; if (!d) return;
    SFX.pick();
    var sst = S.eras[e.id]; if (sst.seen.indexOf(k) < 0) { sst.seen.push(k); save(); checkBadges(); }
    var o = sheet('<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><h2><span class="dnum">' + (k + 1) + '</span>' + esc(t('look')) + '</h2><p>' + esc(L(d)) + '</p>' +
      '<div class="btnrow">' + ((S.voice && SPEECH) ? '<button class="btn small" data-say>' + IC.speaker + esc(t('speak')) + '</button>' : '') +
      (k < e.details.length - 1 ? '<button class="btn small" data-nextd>' + esc(t('next')) + '</button>' : '') +
      '<button class="btn small primary" data-close>' + esc(t('close')) + '</button></div></div>');
    var say = $('[data-say]', o); if (say) say.addEventListener('click', function () { speak(L(d)); });
    var nx = $('[data-nextd]', o); if (nx) nx.addEventListener('click', function () { stopSpeak(); openDetail(k + 1); });
  }
  function drawExplore() {
    var e = ERAS[cur.p.i], st = S.eras[e.id], box = $('#explore');
    if (!st.done) { box.innerHTML = '<div class="card lockbox">' + IC.lock + '<div>' + esc(t('lockedExplore')) + '</div></div>'; return; }
    box.innerHTML = '<div class="card desc"><h3>' + IC.figure + esc(t('descTitle')) + '</h3><p>' + esc(describe(e)) + '</p></div>' +
      '<div class="card"><h3>' + IC.search + esc(t('look')) + '</h3><ul class="dlist">' +
      e.details.map(function (d, k) { return '<li><button class="dnum" data-d="' + k + '" aria-label="' + (k + 1) + '">' + (k + 1) + '</button><span>' + esc(L(d)) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h3>' + IC.people + esc(t('social')) + '</h3><p>' + esc(L(e.social)) + '</p></div>' +
      '<div class="card" style="display:flex;gap:12px;align-items:center">' + lime('happy') + '<p style="flex:1">' + esc(L(e.lime)) + '</p></div>';
    $$('[data-d]', box).forEach(function (b) { b.addEventListener('click', function () { openDetail(+b.getAttribute('data-d')); }); });
  }

  // ---------- sınav ----------
  function newQuiz() {
    return { order: shuffle([0, 1, 2]), qi: 0, answers: [], opts: shuffle([0, 1, 2]), answered: -1 };
  }
  function drawQuiz() {
    var e = ERAS[cur.p.i], st = S.eras[e.id], box = $('#quiz');
    if (!box) return;
    if (!st.done) { box.innerHTML = '<div class="card lockbox">' + IC.lock + '<div>' + esc(t('lockedQuiz')) + '</div></div>'; return; }
    if (!E.q) E.q = newQuiz();
    var Q = E.q;
    if (Q.qi >= 3) {
      var n = Q.answers.filter(Boolean).length;
      if (n > st.stars) { st.stars = n; save(); }
      checkBadges();
      var idx = cur.p.i, nextOk = idx < ERAS.length - 1;
      box.innerHTML = '<div class="card result">' + lime(n >= 2 ? 'wow' : 'happy') + '<div class="big">' + esc(t('quizResult', { n: n })) + '</div><div class="stars3">' + stars(n) + '</div>' +
        '<p style="margin-top:8px;color:var(--muted);font-weight:700">' + esc(t('bestStars', { n: st.stars })) + '</p>' +
        '<div class="btnrow"><button class="btn small" data-q="retry">' + esc(t('retry')) + '</button>' +
        (nextOk ? '<button class="btn small primary" data-q="next">' + esc(t('nextEra')) + '</button>' : '<button class="btn small primary" data-q="album">' + esc(t('museum')) + '</button>') + '</div>' +
        (nextOk ? '' : '<p style="margin-top:12px;font-weight:800;color:var(--navy)">' + esc(t('allDone')) + '</p>') + '</div>';
      $('[data-q="retry"]', box).addEventListener('click', function () { SFX.tap(); E.q = newQuiz(); drawQuiz(); });
      var nb = $('[data-q="next"]', box); if (nb) nb.addEventListener('click', function () { SFX.tap(); E = {}; go('era', { i: idx + 1 }, false); try { history.replaceState(cur, ''); } catch (x) { } });
      var ab = $('[data-q="album"]', box); if (ab) ab.addEventListener('click', function () { SFX.tap(); go('museum'); });
      if (n === 3) { SFX.done(); confetti(); }
      drawCtrls();
      return;
    }
    var q = e.quiz[Q.order[Q.qi]], opts = L(q.o);
    var dots = [0, 1, 2].map(function (k) { return '<i class="' + (k < Q.answers.length ? (Q.answers[k] ? 'ok' : 'no') : (k === Q.qi ? 'cur' : '')) + '"></i>'; }).join('');
    var ans = Q.answered;
    var html = '<div class="card"><div class="qhead"><span>' + esc(t('question', { i: Q.qi + 1, n: 3 })) + '</span><span class="qdots">' + dots + '</span></div>' +
      '<div class="qtext">' + esc(L(q.q)) + '</div>' +
      Q.opts.map(function (oi, k) {
        var cls = '';
        if (ans >= 0) { if (oi === q.a) cls = ' ok'; else if (oi === ans) cls = ' no'; }
        return '<button class="opt' + cls + '" data-o="' + oi + '"' + (ans >= 0 ? ' disabled' : '') + '><span class="l">' + String.fromCharCode(65 + k) + '</span>' + esc(opts[oi]) + '</button>';
      }).join('');
    if (ans >= 0) {
      var ok = ans === q.a;
      html += '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + esc(ok ? t('correct') : t('wrong', { a: opts[q.a] })) + ' ' + esc(L(q.why)) + '</div>' +
        '<button class="btn primary" style="width:100%" data-q="next">' + esc(Q.qi < 2 ? t('next') : t('finish')) + '</button>';
    }
    html += '</div>';
    box.innerHTML = html;
    $$('.opt', box).forEach(function (b) {
      b.addEventListener('click', function () {
        if (Q.answered >= 0) return;
        var oi = +b.getAttribute('data-o'); Q.answered = oi;
        var ok = oi === q.a; Q.answers.push(ok);
        if (ok) SFX.good(); else SFX.bad();
        setLime(ok ? pick(t('goodJob')) : L(q.why), ok ? 'wow' : 'sad');
        drawQuiz();
        announce((ok ? t('correct') : t('wrong', { a: opts[q.a] })) + ' ' + L(q.why));
        var nq2 = $('#quiz [data-q="next"]'); if (nq2) nq2.focus({ preventScroll: true });
      });
    });
    var nq = $('[data-q="next"]', box);
    if (nq) nq.addEventListener('click', function () { SFX.tap(); Q.qi++; Q.answered = -1; Q.opts = shuffle([0, 1, 2]); drawQuiz(); var sp = $('.pane-side'); if (sp) sp.scrollTop = 0; var f = $('#quiz .qtext') || $('#quiz .big'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } });
  }

  // ---------- müzem ----------
  function frameHtml(e, i) {
    var st = S.eras[e.id];
    var mini = FIG.scene(e, { mode: st.done ? 'done' : 'silhouette', crop: '72 76 256 304', still: true, noBg: !st.done, tex: st.t, label: eraTitle(e) }).svg;
    return '<button class="frame' + (st.done ? '' : ' empty') + '" ' + (st.done ? 'data-frame="' + i + '"' : (unlocked(i) ? 'data-act="go" data-to="era" data-i="' + i + '"' : 'data-locked="1"')) + ' aria-label="' + esc(eraTitle(e)) + '">' +
      '<span class="spot"></span><span class="gold"><span class="mat">' + mini + (st.done ? '' : '<b class="q">?</b>') + '</span></span>' +
      '<span class="plaque"><b>' + esc(e.year) + '</b><small>' + esc(st.done ? L(e.name) : t('albumEmpty')) + '</small>' + (st.done ? '<span class="st">' + stars(st.stars) + '</span>' : '') + '</span></button>';
  }
  function rMuseum() {
    var n = doneCount();
    APP.innerHTML = '<div class="scr museum">' + bar(t('museumTitle'), t('progress', { n: n, t: ERAS.length }), musicBtn() + speakBtn()) +
      '<div class="scroll"><div class="wall">' + limeBar(n ? t('museumLime') : t('museumEmpty')) +
      '<div class="mtools"><button class="btn small primary" data-poster' + (n ? '' : ' disabled') + '>' + (window.NATIVE ? IC.share + esc(t('cardShare') + ' · ' + t('museumTitle')) : IC.download + esc(t('posterDownload'))) + '</button></div>' +
      '<div class="frames">' + ERAS.map(frameHtml).join('') + '</div>' + badgesHtml() + '</div><div class="floor"></div></div></div>';
    $$('[data-frame]').forEach(function (b) { b.addEventListener('click', function () { SFX.pick(); openCard(ERAS[+b.getAttribute('data-frame')]); }); });
    $$('[data-locked]').forEach(function (b) { b.addEventListener('click', function () { SFX.bad(); toast(t('lockedHint')); }); });
    var pb = $('[data-poster]'); if (pb) pb.addEventListener('click', function () { SFX.tap(); makePoster(); });
  }
  function badgesHtml() {
    return '<section class="badges" aria-label="' + esc(t('badges')) + '"><h2>' + esc(t('badges')) + ' <small>' + S.badges.length + '/' + BADGES.length + '</small></h2><ul>' +
      BADGES.map(function (b) {
        var on = S.badges.indexOf(b.id) >= 0;
        return '<li class="' + (on ? 'on' : '') + '"><span class="bic" aria-hidden="true">' + (on ? b.ic : '🔒') + '</span><b>' + esc(t('b_' + b.id)) + '</b><small>' + esc(t('bd_' + b.id)) + '</small>' +
          '<span class="sr-only">' + esc(on ? t('badgeGot') : t('badgeNot')) + '</span></li>';
      }).join('') + '</ul></section>';
  }
  function cardData(e) {
    var st = S.eras[e.id];
    return { era: e, eras: ERAS, title: L(e.name), war: L(e.war), name: S.name, stars: st.stars, fact: L(e.details[0]), byLabel: t('cardBy'), factLabel: t('cardFact'), appName: t('appName'), tex: st.t };
  }
  function fileName(e) { return 'uniform-' + e.year.replace(/[^0-9]/g, '') + '-' + e.id + '.png'; }
  function openCard(e) {
    var card = CARD.cardSvg(cardData(e));
    var o = sheet('<div class="sheet cardsheet" role="dialog" aria-modal="true" aria-label="' + esc(eraTitle(e)) + '"><div class="grab"></div>' +
      '<div class="cardprev">' + card.svg.replace('<svg ', '<svg class="cardimg" ') + '</div>' +
      '<label class="lbl" for="cardName">' + esc(t('artistName')) + '</label><input id="cardName" class="txt" maxlength="24" autocomplete="off" value="' + esc(S.name) + '" placeholder="' + esc(t('artistPlaceholder')) + '">' +
      '<div class="btnrow">' + (window.NATIVE ? '' : '<button class="btn primary" data-dl>' + IC.download + esc(t('cardDownload')) + '</button>') +
      '<button class="btn' + (window.NATIVE ? ' primary' : ' hide') + '" data-sh>' + IC.share + esc(t('cardShare')) + '</button>' +
      '<button class="btn" data-close>' + esc(t('close')) + '</button></div></div>');
    var inp = $('#cardName', o), prev = $('.cardprev', o), timer;
    function redraw() { prev.innerHTML = CARD.cardSvg(cardData(e)).svg.replace('<svg ', '<svg class="cardimg" '); }
    inp.addEventListener('input', function () { S.name = cleanName(inp.value); save(); clearTimeout(timer); timer = setTimeout(redraw, 250); });
    var blobCache = null, blobKey = null;
    function getBlob(cb) {
      var cacheKey = JSON.stringify([S.name, S.lang, S.eras[e.id].stars, S.eras[e.id].t]);
      if (blobCache && blobKey === cacheKey) { cb(blobCache); return; }
      var card = CARD.cardSvg(cardData(e));
      CARD.toPng(card, 2, function (b) { blobCache = b; blobKey = cacheKey; cb(b); });
    }
    if (!window.NATIVE) getBlob(function (b) { if (b && CARD.canShareFile(b, fileName(e))) $('[data-sh]', o).classList.remove('hide'); });
    var dl = $('[data-dl]', o);
    if (dl) dl.addEventListener('click', function () {
      SFX.camera(); buzz(20);
      getBlob(function (b) { if (!b) { toast(t('cardFail')); return; } CARD.download(b, fileName(e)); toast(t('cardSaved'), true); });
    });
    $('[data-sh]', o).addEventListener('click', function () {
      SFX.tap();
      getBlob(function (b) { if (!b) { toast(t('cardFail')); return; } CARD.share(b, fileName(e), eraTitle(e)).catch(function (err) { if (!shareCancelled(err)) toast(t('cardFail')); }); });
    });
  }
  function makePoster() {
    var items = ERAS.filter(function (e) { return S.eras[e.id].done; }).map(function (e) { return { era: e, label: L(e.name), stars: S.eras[e.id].stars, tex: S.eras[e.id].t }; });
    if (!items.length) return;
    toast(t('preparing'));
    var p = CARD.posterSvg({ items: items, eras: ERAS, title: t('museumTitle'), name: S.name, byLabel: t('cardBy'), appName: t('appName') });
    CARD.toPng(p, 1.5, function (b) {
      if (!b) { toast(t('cardFail')); return; }
      SFX.camera(); buzz(20);
      if (window.NATIVE) CARD.share(b, 'uniform-museum.png', t('museumTitle')).catch(function (err) { if (!shareCancelled(err)) toast(t('cardFail')); });
      else if (CARD.canShareFile(b, 'uniform-museum.png') && /iPhone|iPad|Android/i.test(navigator.userAgent)) CARD.share(b, 'uniform-museum.png', t('museumTitle')).catch(function (err) { if (!shareCancelled(err)) CARD.download(b, 'uniform-museum.png'); });
      else { CARD.download(b, 'uniform-museum.png'); toast(t('cardSaved'), true); }
    });
  }
  function shareCancelled(err) { return err && (err.name === 'AbortError' || /cancel|dismiss/i.test(err.message || '')); }

  // ---------- mini oyunlar ----------
  function rGames() {
    var n = doneCount(), ok = n >= 3;
    var g = [['mix', IC.quiz, t('gMix'), t('gMixD'), '#f3e3ea'], ['timeline', IC.order, t('gTimeline'), t('gTimelineD'), '#e7efe3'], ['odd', IC.odd, t('gOdd'), t('gOddD') + ' (' + t('visual') + ')', '#f7ecd2'], ['sil', IC.shadow, t('gSil'), t('gSilD'), '#e3ecf2']];
    APP.innerHTML = '<div class="scr">' + bar(t('games'), '', musicBtn() + speakBtn()) + '<div class="scroll">' + limeBar(ok ? t('gamesLime') : t('gamesLocked', { n: Math.min(n, 3) })) +
      '<div class="wrap"><div class="glist">' + g.map(function (x) {
        return '<button class="gcard" ' + (ok ? 'data-act="go" data-to="game" data-g="' + x[0] + '"' : 'disabled') + '><span class="ic" style="background:' + x[4] + ';color:var(--navy)">' + x[1] + '</span><span><h3>' + esc(x[2]) + '</h3><p>' + esc(x[3]) + '</p></span>' + (ok ? '' : '<span class="lock" style="margin-left:auto;color:var(--navy)">' + IC.lock.replace('<svg', '<svg width="22" height="22"') + '</span>') + '</button>';
      }).join('') + '</div></div></div></div>';
  }
  var G = { score: 0 };
  function doneEras() { return ERAS.filter(function (e) { return S.eras[e.id].done; }); }
  function rGame() {
    var g = cur.p.g;
    if (doneCount() < 3) { go('games', {}, false); return; }
    var title = { mix: t('gMix'), timeline: t('gTimeline'), odd: t('gOdd'), sil: t('gSil') }[g];
    if (!title) { go('games', {}, false); return; }
    if (G.g !== g) G = { g: g, score: 0 };
    APP.innerHTML = '<div class="scr">' + bar(title, t('games'), '') + '<div class="scroll"><div class="wrap" id="gwrap"></div></div></div>';
    ({ mix: gMix, timeline: gTimeline, odd: gOdd, sil: gSil })[g]();
  }
  function addPts(n) { G.score += n; S.gpts += n; save(); checkBadges(); }
  function gMix() {
    var e = pick(doneEras()), qi = Math.floor(Math.random() * e.quiz.length), q = e.quiz[qi], opts = L(q.o), order = shuffle([0, 1, 2]);
    var w = $('#gwrap'), done = false;
    w.innerHTML = '<div class="gscore" aria-live="off">' + esc(t('score', { n: G.score })) + '</div>' +
      '<div class="gq"><small>' + esc(eraTitle(e) + ' · ' + L(e.war)) + '</small><br>' + esc(L(q.q)) + '</div>' +
      order.map(function (oi, k) { return '<button class="opt" data-o="' + oi + '"><span class="l">' + String.fromCharCode(65 + k) + '</span>' + esc(opts[oi]) + '</button>'; }).join('') + '<div id="gfb"></div>';
    var g0 = $('.gq', w); g0.setAttribute('tabindex', '-1'); g0.focus({ preventScroll: true });
    $$('.opt', w).forEach(function (b) {
      b.addEventListener('click', function () {
        if (done) return; done = true;
        var oi = +b.getAttribute('data-o'), ok = oi === q.a;
        $$('.opt', w).forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-o') === q.a) x.classList.add('ok'); });
        if (!ok) b.classList.add('no');
        if (ok) { SFX.good(); addPts(2); } else SFX.bad();
        $('.gscore', w).textContent = t('score', { n: G.score });
        var msg = (ok ? t('correct') : t('wrong', { a: opts[q.a] })) + ' ' + L(q.why);
        $('#gfb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + esc(msg) + '</div><button class="btn primary" style="width:100%">' + esc(t('newRound')) + '</button>';
        announce(msg);
        var nb = $('#gfb button'); nb.addEventListener('click', function () { SFX.tap(); gMix(); }); nb.focus({ preventScroll: true });
      });
    });
  }
  function gTimeline() {
    var pool = [], years = {};
    shuffle(doneEras()).forEach(function (e) { if (pool.length < 4 && !years[e.year]) { years[e.year] = 1; pool.push(e); } });
    var sorted = pool.slice().sort(function (a, b) { return ERAS.indexOf(a) - ERAS.indexOf(b); });
    var step = 0, mistakes = 0, w = $('#gwrap');
    w.innerHTML = '<div class="gscore">' + esc(t('score', { n: G.score })) + '</div>' + limeBar(t('tapOldest')).replace('class="lime-bar"', 'class="lime-bar" style="padding:0 0 12px"') +
      '<div class="tgrid">' + pool.map(function (e) {
        return '<button class="tcard" data-id="' + e.id + '" aria-label="' + esc(L(e.name) + ' · ' + L(e.war)) + '"><div class="mini" aria-hidden="true">' + FIG.scene(e, { mode: 'done', crop: MINI_CROP, still: true, noBg: true, label: L(e.name) }).svg + '</div><div class="lbl">' + esc(L(e.name)) + '</div></button>';
      }).join('') + '</div><div class="btnrow" id="gnext"></div>';
    $$('.tcard', w).forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.classList.contains('done') || step >= sorted.length) return;
        var id = c.getAttribute('data-id');
        if (id === sorted[step].id) {
          step++; SFX.good(); c.classList.add('done');
          var e = ERAS.filter(function (x) { return x.id === id; })[0];
          c.insertAdjacentHTML('beforeend', '<span class="ord">' + step + '</span>');
          $('.lbl', c).textContent = e.year + ' · ' + L(e.war);
          c.setAttribute('aria-label', step + '. ' + e.year + ' · ' + L(e.name)); announce(step + '. ' + e.year + ' · ' + L(e.name));
          if (step === sorted.length) {
            addPts(Math.max(1, 3 - mistakes)); SFX.done(); announce(t('timelineWin', { m: mistakes }));
            setLime(t('timelineWin', { m: mistakes }), 'wow'); $('.gscore', w).textContent = t('score', { n: G.score });
            $('#gnext').innerHTML = '<button class="btn primary">' + esc(t('newRound')) + '</button>';
            $('#gnext button').addEventListener('click', function () { SFX.tap(); gTimeline(); });
          }
        } else {
          mistakes++; SFX.bad(); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no');
          setLime(t('timelineWrong'), 'sad'); announce(t('timelineWrong'));
        }
      });
    });
  }
  function sameSpec(a, b) { var x = Array.isArray(a) ? a[0] : a, y = Array.isArray(b) ? b[0] : b; return x === y; }
  function gOdd() {
    var parts = ['hat', 'jacket', 'trousers', 'boots'];
    var target, donor, part, tries = 0;
    do {
      target = pick(doneEras()); donor = pick(ERAS); part = pick(parts); tries++;
    } while ((donor === target || donor.year === target.year || sameSpec(target.parts[part], donor.parts[part]) || Math.abs(ERAS.indexOf(donor) - ERAS.indexOf(target)) < 2) && tries < 300);
    var names = { hat: t('partHat'), jacket: t('partJacket'), trousers: t('partTrousers'), boots: t('partBoots') };
    var w = $('#gwrap'), solved = false;
    w.innerHTML = '<div class="gscore">' + esc(t('score', { n: G.score })) + '</div>' +
      '<div class="gstage">' + FIG.scene(target, { mode: 'done', crop: PAINT_CROP, swap: { part: part, era: donor }, label: eraTitle(target) }).svg + '</div>' +
      '<div class="gq">' + esc(target.year + ' · ' + L(target.war)) + '<br><span style="font-weight:700;color:var(--muted);font-size:.92rem">' + esc(t('whichPart')) + '</span></div>' +
      parts.map(function (p, k) { return '<button class="opt" data-p="' + p + '"><span class="l">' + String.fromCharCode(65 + k) + '</span>' + esc(names[p]) + '</button>'; }).join('') +
      '<div id="gfb"></div>';
    var wrong = 0;
    $$('.opt', w).forEach(function (b) {
      b.addEventListener('click', function () {
        if (solved) return;
        var p = b.getAttribute('data-p');
        if (p === part) {
          solved = true; b.classList.add('ok'); SFX.good(); addPts(wrong ? 1 : 2); announce(t('fromEra', { y: donor.year }));
          $('.gscore', w).textContent = t('score', { n: G.score });
          $('#gfb').innerHTML = '<div class="feedback ok">' + esc(t('fromEra', { y: donor.year })) + '</div><button class="btn primary" style="width:100%">' + esc(t('newRound')) + '</button>';
          $('#gfb button').addEventListener('click', function () { SFX.tap(); gOdd(); });
          $('#gwrap .gstage').innerHTML = FIG.scene(target, { mode: 'done', crop: PAINT_CROP, label: eraTitle(target) }).svg;
          $('.scroll').scrollTop = 0;
        } else {
          wrong++; b.classList.add('no'); b.disabled = true; SFX.bad();
          $('#gfb').innerHTML = '<div class="feedback no">' + esc(t('notThis')) + '</div>'; announce(t('notThis'));
        }
      });
    });
  }
  function gSil() {
    var target = pick(doneEras());
    var others = shuffle(ERAS.filter(function (e) { return e !== target && e.year !== target.year; })).slice(0, 2);
    var opts = shuffle([target].concat(others));
    var w = $('#gwrap'), done = false;
    w.innerHTML = '<div class="gscore">' + esc(t('score', { n: G.score })) + '</div>' +
      '<div class="gstage">' + FIG.scene(target, { mode: 'silhouette', crop: PAINT_CROP, noProps: true, label: t('silAlt') }).svg + '</div>' +
      '<div class="gq">' + esc(t('whichEra')) + '</div>' +
      '<button class="btn small" data-hint style="margin:0 auto 10px;display:flex">' + IC.bulb + esc(t('hint')) + '</button><p class="ghint" id="ghint" hidden></p>' +
      opts.map(function (e, k) { return '<button class="opt" data-id="' + e.id + '"><span class="l">' + String.fromCharCode(65 + k) + '</span>' + esc(eraTitle(e) + ' · ' + L(e.war)) + '</button>'; }).join('') +
      '<div id="gfb"></div>';
    $('[data-hint]', w).addEventListener('click', function () { SFX.tap(); var h = $('#ghint'); h.hidden = false; h.textContent = L(target.details[0]); announce(h.textContent); });
    $$('.opt', w).forEach(function (b) {
      b.addEventListener('click', function () {
        if (done) return; done = true;
        var ok = b.getAttribute('data-id') === target.id;
        $$('.opt', w).forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === target.id) x.classList.add('ok'); });
        if (!ok) b.classList.add('no');
        if (ok) { SFX.good(); addPts(2); } else SFX.bad();
        announce(t(ok ? 'silWin' : 'silWrong', { y: target.year }));
        $('.gscore', w).textContent = t('score', { n: G.score });
        $('#gwrap .gstage').innerHTML = FIG.scene(target, { mode: 'done', crop: PAINT_CROP, label: eraTitle(target) }).svg;
        $('#gfb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + esc(t(ok ? 'silWin' : 'silWrong', { y: target.year })) + '</div><button class="btn primary" style="width:100%">' + esc(t('newRound')) + '</button>';
        $('#gfb button').addEventListener('click', function () { SFX.tap(); gSil(); });
      });
    });
  }

  // ---------- kaynaklar ----------
  function rSources() {
    APP.innerHTML = '<div class="scr">' + bar(t('sourcesTitle'), '', '') + '<div class="scroll"><div class="wrap" style="max-width:720px">' +
      '<div class="card"><p>' + esc(t('sourcesIntro')) + '</p></div>' +
      '<div class="card"><ul class="src">' + SOURCES.map(function (s) { return '<li><b>' + esc(s.n) + '</b><span>' + esc(L(s.d)) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="card"><p>' + esc(t('privacy')) + '</p><div class="legal-links">' + legalLink('privacy') + legalLink('terms') + '</div></div>' +
      contactLink() +
      '<p style="text-align:center;color:var(--muted);font-size:.8rem;font-weight:700">' + esc(t('appName')) + ' · ' + esc(t('ver')) + ' ' + VERSION + '<br>' + esc(COPYRIGHT) + '</p>' +
      '</div></div></div>';
  }

  function rLegal() {
    var title = t(cur.s === 'terms' ? 'termsTitle' : 'privacyTitle');
    var prefix = cur.s === 'terms' ? 'terms-of-use' : 'privacy-policy';
    var file = prefix + (S.lang === 'en' ? '' : '-' + S.lang) + '.html';
    APP.innerHTML = '<div class="scr">' + bar(title, '', '') +
      '<iframe class="privacy-frame" src="' + file + '" title="' + esc(title) + '"></iframe></div>';
  }

  // ---------- başlat ----------
  function setVh() { document.documentElement.style.setProperty('--vh', (window.innerHeight * 0.01) + 'px'); }
  setVh();
  window.addEventListener('resize', setVh);
  window.addEventListener('orientationchange', function () { setTimeout(setVh, 250); });
  document.body.insertAdjacentHTML('afterbegin', FIG.defs(ERAS));
  document.addEventListener('visibilitychange', updateActivity);
  document.addEventListener('pointerdown', wakeMotion, { passive: true });
  document.addEventListener('pointerup', wakeMotion, { passive: true });
  document.addEventListener('keydown', wakeMotion);
  motionQuery.addEventListener('change', function (event) {
    REDUCED = event.matches || S.calm;
    if (REDUCED) settlePaintEffects();
    syncHeroTimer();
  });
  if (window.NATIVE) {
    window.NATIVE.onBack = function () {
      if ($('.overlay')) { closeOverlay(); return true; }
      if (cur.s === 'home') return false;
      back(); return true;
    };
    window.NATIVE.onState = function (active) {
      nativeActive = active; updateActivity();
    };
  }
  try { history.replaceState(cur, ''); } catch (e) { }
  render();
  document.documentElement.classList.toggle('app-paused', !appActive);
  if (!appActive) AUDIO.suspend();

  if (!window.NATIVE && 'serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
  }
  function boot() { return window.GAME_STORAGE.readWeb().then(startGame); }
  if (window.NATIVE) window.NATIVE.ready.then(boot);
  else boot();
})();
