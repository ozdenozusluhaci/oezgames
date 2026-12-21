/* Barınak Şövalyesi / Shelter Knight — game logic v1.2 */
(function () {
  'use strict';

  // ====== CONFIG ======
  const CFG = window.SK_CONFIG || {};
  const VERSION = CFG.VERSION || '1.3.1';
  const CONTACT_EMAIL = CFG.CONTACT_EMAIL || '';
  const SAVE_KEY = 'shelterKnight.save.v2';
  const TICK_MS = 1000;
  const KENNELS = 6;
  const READY = 75;                 // shelter dog: all 4 stats ≥ this → can find a family
  const MAX_OFFLINE_SEC = 3 * 3600;
  const OFFLINE_FLOOR = 15;
  const HEALTH_CAP_UNVACCINATED = 60;
  const DAILY_GIFT = 50;
  const BOWL_COST = 5;
  const PHOTO_COINS = 10, PHOTO_COOLDOWN = 3 * 60 * 1000;
  const NAME_MAX = 14;

  const NAMES = ['Karamel', 'Buz', 'Pamuk', 'Zeytin', 'Benek', 'Tarçın', 'Fıstık', 'Duman', 'Bal', 'Kömür', 'Boncuk', 'Poyraz',
    'Limon', 'Maya', 'Lokum', 'Paşa', 'Şeker', 'Çakıl', 'Kurabiye', 'Tosun', 'Sütlaç', 'Pofuduk', 'Mısır', 'Badem'];

  const PET_STATS = [
    { k: 'love', ico: '❤️', c: '#ff6b8b' }, { k: 'food', ico: '🍖', c: '#ff9f43' }, { k: 'water', ico: '💧', c: '#4aa3df' },
    { k: 'energy', ico: '⚡', c: '#e0a800' }, { k: 'social', ico: '🎾', c: '#8c7ae6' }, { k: 'clean', ico: '🫧', c: '#00b8b0' },
    { k: 'coat', ico: '🪮', c: '#c0843d' }, { k: 'nails', ico: '✂️', c: '#7f8c8d' }, { k: 'health', ico: '🩺', c: '#ff6b6b' }
  ];
  const K_STATS = [
    { k: 'love', ico: '❤️', c: '#ff6b8b' }, { k: 'food', ico: '🍖', c: '#ff9f43' },
    { k: 'water', ico: '💧', c: '#4aa3df' }, { k: 'clean', ico: '🧹', c: '#00b8b0' }
  ];

  const SCREENS = [
    { k: 'room', e: '🏠', pet: true, actions: ['whistle', 'pbowl', 'pwater', 'photo'] },
    { k: 'park', e: '🌳', pet: true, actions: ['whistle', 'fetch', 'photo'] },
    { k: 'shelter', e: '🏢', actions: ['kpet', 'kbowl', 'kwater', 'kclean'] },
    { k: 'camera', e: '🖥️', actions: ['feedall', 'waterall'] },
    { k: 'bath', e: '🛁', pet: true, actions: ['tshampoo', 'trinse', 'tnails', 'tbrush'] },
    { k: 'vet', e: '🩺', pet: true, actions: ['checkup', 'vaccine'] },
    { k: 'train', e: '🎓', pet: true, actions: ['treat'] }
  ];

  const ACTIONS = {
    whistle:  { e: '🎵', l: 'act_whistle',   c: '#8c7ae6', d: '#6c5ce7', big: true },
    pbowl:    { e: '🍖', l: 'act_food_bowl', c: '#ff9f43', d: '#e67e22', cost: BOWL_COST },
    pwater:   { e: '💧', l: 'act_water',     c: '#4aa3df', d: '#2d7fb8' },
    photo:    { e: '📸', l: 'act_photo',     c: '#ff6b8b', d: '#e84a6e' },
    kpet:     { e: '🫳', l: 'act_pet',       c: '#ff6b8b', d: '#e84a6e', cd: 600 },
    kbowl:    { e: '🍖', l: 'act_food_bowl', c: '#ff9f43', d: '#e67e22', cost: BOWL_COST },
    kwater:   { e: '💧', l: 'act_water',     c: '#4aa3df', d: '#2d7fb8' },
    kclean:   { e: '🧹', l: 'act_clean',     c: '#00b8b0', d: '#008f89', cd: 1200 },
    feedall:  { e: '🍖', l: 'act_feed_all',  c: '#ff9f43', d: '#e67e22' },
    waterall: { e: '💧', l: 'act_water_all', c: '#4aa3df', d: '#2d7fb8' },
    tshampoo: { e: '🧴', l: 'tool_shampoo',  c: '#ff8fb1', d: '#e0668e', cost: 5, tool: true },
    trinse:   { e: '🚿', l: 'tool_rinse',    c: '#4aa3df', d: '#2d7fb8', tool: true },
    tnails:   { e: '✂️', l: 'tool_nails',    c: '#95a5a6', d: '#6f7f80', tool: true },
    tbrush:   { e: '🪮', l: 'tool_brush',    c: '#e0a24a', d: '#b87d2a', tool: true },
    fetch:    { e: '🎾', l: 'act_fetch',     c: '#27ae60', d: '#1e8449' },
    treat:    { e: '🦴', l: 'act_treat',     c: '#e0a24a', d: '#b87d2a', cost: 1, big: true },
    checkup:  { e: '🩺', l: 'act_checkup',   c: '#ff7675', d: '#d63031', cd: 12000 },
    vaccine:  { e: '💉', l: 'act_vaccine',   c: '#e17055', d: '#b8543c', cost: 25 },
  };
  // Training: 9 commands in 3 levels (10 / 20 / 30 repetitions). A treat right after a success counts the rep twice.
  const TRAIN = [
    { k: 'sit', tier: 1 }, { k: 'up', tier: 1 }, { k: 'down', tier: 1 },
    { k: 'spin', tier: 2 }, { k: 'drop', tier: 2 }, { k: 'fetch', tier: 2 },
    { k: 'take', tier: 3 }, { k: 'roll', tier: 3 }, { k: 'crawl', tier: 3 }
  ];
  const TIER_REPS = { 1: 10, 2: 20, 3: 30 };
  const TRAIN_NEEDS = ['energy', 'clean', 'social', 'love'];
  const TRAIN_MIN = 40;
  const LEARN_COINS = 15;

  // Grooming spots on the sitting dog (percent of the dog box)
  const P = (x, y) => [x / 2, y / 2.12];
  const FOAM_SPOTS = [P(100, 52), P(74, 66), P(126, 66), P(62, 96), P(138, 96), P(100, 128), P(72, 138), P(128, 138),
    P(100, 150), P(82, 170), P(118, 170), P(62, 186), P(138, 186), P(88, 192), P(112, 192), P(162, 130)];
  const TANGLE_SPOTS = [P(70, 150), P(130, 152), P(98, 140), P(62, 184), P(138, 184), P(86, 56), P(116, 58), P(160, 134)];

  // Room layout (percent of scene): x = centre, b = bottom, w = width
  const CUSHION = { x: 21, b: 4, w: 38 };
  const BOWL_F = { x: 72, b: 3, w: 13 };
  const BOWL_W = { x: 87, b: 3, w: 13 };
  const TOYS = [
    { id: 'teddy', e: '🧸', x: 31, b: 27, back: true }, { id: 'bone', e: '🦴', x: 58, b: 27, back: true },
    { id: 'duck', e: '🦆', x: 79, b: 25, back: true }, { id: 'frisbee', e: '🥏', x: 95, b: 29, back: true },
    { id: 'ball', e: '🎾', x: 45, b: 1 }
  ];

  const t = (k, v) => I18N.t(k, v);
  const $ = (id) => document.getElementById(id);
  const clamp = (n) => Math.max(0, Math.min(100, n));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const design = (d) => ART.DOGS[((d % ART.DOGS.length) + ART.DOGS.length) % ART.DOGS.length];

  // ====== STATE ======
  function makeDog(n) {
    return {
      d: (n * 5 + 1) % ART.DOGS.length, name: NAMES[n % NAMES.length],
      stats: { love: Math.round(rnd(25, 45)), food: Math.round(rnd(25, 50)), water: Math.round(rnd(25, 50)), clean: Math.round(rnd(20, 45)) }
    };
  }
  function makeKennel(n) { return { dog: makeDog(n), bowls: { food: Math.round(rnd(0, 30)), water: Math.round(rnd(0, 30)) } }; }

  function freshState(lang) {
    return {
      v: 2, lang, sound: true, haptics: true, coins: 50, rehomed: 0, album: [], photos: [],
      nextDog: KENNELS, kennels: Array.from({ length: KENNELS }, (_, i) => makeKennel(i)),
      pet: null, screen: 'shelter', sel: 0, lastSeen: Date.now(), lastDaily: '', lastPhotoCoin: 0
    };
  }

  function validate(s) {
    try {
      if (!s || s.v !== 2 || !Array.isArray(s.kennels) || s.kennels.length !== KENNELS) return null;
      s.kennels.forEach(k => { K_STATS.forEach(({ k: key }) => { k.dog.stats[key] = clamp(+k.dog.stats[key] || 0); }); k.bowls.food = clamp(+k.bowls.food || 0); k.bowls.water = clamp(+k.bowls.water || 0); k.dog.name = cleanName(k.dog.name) || 'Dost'; });
      if (s.pet) {
        const defaults = { social: 50, coat: 45, nails: 40 };   // new in v1.2
        PET_STATS.forEach(({ k }) => { const v = s.pet.stats[k]; s.pet.stats[k] = clamp(v === undefined ? (defaults[k] || 50) : (+v || 0)); });
        s.pet.name = cleanName(s.pet.name) || 'Dost';
        s.pet.bowls = s.pet.bowls || { food: 50, water: 50, fresh: 100 };
        if (!s.pet.train) {
          const old = s.pet.tricks || {};
          s.pet.train = {};
          TRAIN.forEach(({ k }) => { s.pet.train[k] = 0; });
          if (old.sit) s.pet.train.sit = Math.round(old.sit / 10);
          if (old.down) s.pet.train.down = Math.round(old.down / 10);
          delete s.pet.tricks;
        }
        TRAIN.forEach(({ k }) => { s.pet.train[k] = Math.max(0, Math.min(TIER_REPS[3], s.pet.train[k] | 0)); });
      }
      if (s.screen === 'garden') s.screen = 'train';
      s.coins = Math.min(999999, Math.max(0, Math.floor(+s.coins || 0)));
      s.rehomed = Math.max(0, Math.floor(+s.rehomed || 0));
      if (!Array.isArray(s.album)) s.album = [];
      if (!Array.isArray(s.photos)) s.photos = [];
      if (!SCREENS.some(x => x.k === s.screen)) s.screen = 'shelter';
      s.sel = Math.max(0, Math.min(KENNELS - 1, s.sel | 0));
      return s;
    } catch (e) { return null; }
  }

  // Saves go to WebView storage and, inside the native app, also to Capacitor Preferences
  // (iOS may clear WebView storage under low disk space; Preferences survive).
  const Pref = () => { try { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences; } catch (e) { return null; } };
  function load() { try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function save() {
    state.lastSeen = Date.now();
    let json = '';
    try { json = JSON.stringify(state); } catch (e) { return; }
    try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* in-memory only */ }
    try { const P = Pref(); if (P) P.set({ key: SAVE_KEY, value: json }); } catch (e) { /* ignore */ }
  }
  function wipe() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    try { const P = Pref(); if (P) P.remove({ key: SAVE_KEY }); } catch (e) { /* ignore */ }
  }

  function cleanName(s) {
    return String(s || '').replace(/[\u0000-\u001f\u007f<>&"'`\\{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  }

  let state = validate(load());
  let firstRun = !state;
  if (!state) state = freshState(I18N.pickInitial(null));
  I18N.setLang(I18N.pickInitial(state.lang));
  state.lang = I18N.lang;

  // Local hour (a debug override lets store screenshots be taken in daylight)
  function hourNow() { return (window.__SK_HOUR !== undefined && /[?&]debug=1/.test(location.search)) ? window.__SK_HOUR : new Date().getHours(); }

  // ====== SIMULATION ======
  function napping(i) {
    const h = hourNow();
    if (h >= 22 || h < 7) return true;
    return ((Math.floor(Date.now() / 60000) + i * 7) % 20) < 6;
  }

  function simulate(dt, offline) {
    const floorOr = (before, after) => offline ? Math.max(Math.min(before, OFFLINE_FLOOR), after) : after;
    const slow = offline ? 0.3 : 1; // while the app is closed the dogs mostly rest
    const dec = (obj, k, amt) => { obj[k] = clamp(floorOr(obj[k], obj[k] - amt * slow)); };

    state.kennels.forEach((kn, i) => {
      const s = kn.dog.stats, nap = napping(i);
      dec(s, 'love', (nap ? 0.006 : 0.014) * dt);
      dec(s, 'food', 0.026 * dt); dec(s, 'water', 0.03 * dt); dec(s, 'clean', 0.009 * dt);
      if (s.food < 85) { const a = Math.min(0.9 * dt, kn.bowls.food, 100 - s.food); s.food += a; kn.bowls.food -= a; }
      if (s.water < 85) { const a = Math.min(0.9 * dt, kn.bowls.water, 100 - s.water); s.water += a; kn.bowls.water -= a; }
    });

    const p = state.pet;
    if (!p) return;
    const s = p.stats;
    dec(s, 'love', (p.asleep ? 0.004 : 0.016) * dt);
    dec(s, 'food', 0.026 * dt); dec(s, 'water', 0.032 * dt); dec(s, 'clean', 0.009 * dt);
    dec(s, 'social', (p.asleep ? 0.004 : 0.012) * dt); dec(s, 'coat', 0.006 * dt); dec(s, 'nails', 0.003 * dt);
    let hr = 0.003; if (!offline && (s.food < 20 || s.water < 20 || s.clean < 20)) hr += 0.03;
    dec(s, 'health', hr * dt);
    if (offline) { s.energy = Math.max(s.energy, 90); p.asleep = false; }
    else if (p.asleep) s.energy = clamp(s.energy + 1.1 * dt);
    else dec(s, 'energy', 0.03 * dt);
    if (p.bowls.water > 0) p.bowls.fresh = clamp(p.bowls.fresh - 0.02 * dt);
    if (!p.vaccinated) s.health = Math.min(s.health, HEALTH_CAP_UNVACCINATED);

    // Off-screen (or offline) the dog looks after itself using its bowls
    if (!offline && state.screen === 'park' && !document.hidden && !park.exhausted) {
      s.energy = clamp(s.energy - 0.1 * dt); s.social = clamp(s.social + 0.06 * dt); s.love = clamp(s.love + 0.02 * dt);
      s.clean = clamp(s.clean - (park.weather === 'rain' ? 0.07 : 0.035) * dt); s.coat = clamp(s.coat - 0.02 * dt);
    }
    const roomActive = !offline && (state.screen === 'room' || state.screen === 'park') && !document.hidden;
    if (!roomActive) {
      if (s.food < 55 && p.bowls.food > 0) { const a = Math.min(offline ? 100 : 0.8 * dt, p.bowls.food, 100 - s.food); s.food += a; p.bowls.food -= a; }
      if (s.water < 55 && p.bowls.water > 0) { const a = Math.min(offline ? 100 : 0.8 * dt, p.bowls.water, 100 - s.water) * (p.bowls.fresh < 30 ? 0.5 : 1); s.water += a; p.bowls.water -= a; }
      if (!offline && !p.asleep && s.energy < 15) { p.asleep = true; p.sleepMin = Date.now() + 20000; }
      if (!offline && p.asleep && s.energy >= 95) p.asleep = false;
    }
  }

  function kReady(i) { const s = state.kennels[i].dog.stats; return K_STATS.every(({ k }) => s[k] >= READY); }
  function kMood(i) {
    const s = state.kennels[i].dog.stats;
    const v = K_STATS.map(({ k }) => s[k]); const min = Math.min(...v), avg = v.reduce((a, b) => a + b) / v.length;
    return min < 25 ? 'sad' : avg >= 70 ? 'happy' : 'ok';
  }
  function petMood() {
    const p = state.pet; if (!p) return 'ok';
    if (p.asleep) return 'sleep';
    if (p.grumpyUntil && Date.now() < p.grumpyUntil) return 'grumpy';
    const s = p.stats; const v = [s.love, s.food, s.water, s.clean, s.energy, s.social];
    const min = Math.min(...v), avg = v.reduce((a, b) => a + b) / v.length;
    return min < 22 ? 'sad' : avg >= 68 ? 'happy' : 'ok';
  }
  function petNeed() {
    const p = state.pet; if (!p || p.asleep) return '';
    const s = p.stats;
    if (s.food < 30) return '🍖'; if (s.water < 30 || p.bowls.fresh < 25) return '💧';
    if (s.energy < 20) return '💤'; if (s.clean < 30) return '🛁'; if (s.health < 30) return '🩺'; if (s.love < 30) return '❤️';
    if (s.social < 25) return '🎾'; if (s.coat < 25) return '🪮'; if (s.nails < 25) return '✂️';
    return '';
  }
  function titleKey() { const n = state.rehomed; return n >= 10 ? 'title_3' : n >= 5 ? 'title_2' : n >= 2 ? 'title_1' : 'title_0'; }

  // ====== AUDIO / HAPTICS ======
  let actx = null;
  function ac() { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
  function beep(type) {
    if (!state.sound) return;
    try {
      const a = ac();
      if (type === 'whistle') {
        const o = a.createOscillator(), g = a.createGain(), at = a.currentTime;
        o.type = 'sine'; o.frequency.setValueAtTime(1400, at); o.frequency.exponentialRampToValueAtTime(2300, at + 0.18); o.frequency.exponentialRampToValueAtTime(1700, at + 0.3);
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.16, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
        o.connect(g).connect(a.destination); o.start(at); o.stop(at + 0.34); return;
      }
      const seq = {
        pet: [[660, .08], [880, .1]], coin: [[988, .07], [1319, .12]], ok: [[523, .08], [659, .08], [784, .14]],
        fail: [[330, .12], [262, .16]], splash: [[400, .05], [300, .05], [500, .07]], tap: [[600, .04]],
        boop: [[520, .06], [390, .08]], clip: [[2200, .025], [1600, .03]],
        splat: [[260, .04], [180, .06], [320, .03]], siren: [[880, .16], [660, .16], [880, .16], [660, .16], [880, .2]], bark: [[420, .06], [300, .09]], fanfare: [[523, .12], [659, .12], [784, .12], [1047, .3]]
      }[type] || [[600, .05]];
      let at = a.currentTime;
      seq.forEach(([f, d]) => {
        const o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.16, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
        o.connect(g).connect(a.destination); o.start(at); o.stop(at + d + 0.02); at += d;
      });
    } catch (e) { /* audio unavailable */ }
  }
  function buzz(pattern) {
    if (!state.haptics) return;
    try {
      const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
      if (H) { H.impact({ style: 'LIGHT' }); return; }
      if (navigator.vibrate) navigator.vibrate(pattern || 15);
    } catch (e) { /* ignore */ }
  }

  // ====== UI HELPERS ======
  let toastTimer = 0;
  function toast(msg, ms) {
    const el = $('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2400);
  }
  const animTimers = {};
  function anim(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    const key = cls + (el.id || '');
    clearTimeout(animTimers[key]); animTimers[key] = setTimeout(() => el.classList.remove(cls), ms || 800);
  }
  function particlesAt(x, y, emojis, n) {
    const fx = $('fx');
    for (let i = 0; i < (n || 5); i++) {
      const p = document.createElement('span');
      p.className = 'particle'; p.textContent = emojis[i % emojis.length];
      p.style.left = (x + rnd(-24, 24)) + 'px'; p.style.top = (y + rnd(-10, 10)) + 'px';
      p.style.setProperty('--dx', rnd(-50, 50) + 'px'); p.style.animationDelay = (i * 60) + 'ms';
      fx.appendChild(p); setTimeout(() => p.remove(), 1600 + i * 60);
    }
  }
  function particlesOn(el, emojis, n) {
    if (!el) return;
    const r = el.getBoundingClientRect(), s = $('scene').getBoundingClientRect();
    particlesAt(r.left - s.left + r.width / 2, r.top - s.top + r.height * 0.35, emojis, n);
  }
  function coinBump() { anim($('coinChip'), 'bump', 400); }
  function spend(cost, freeIfBroke) {
    if (!cost) return true;
    if (state.coins >= cost) { state.coins -= cost; return true; }
    return !!freeIfBroke;
  }
  const cur = () => SCREENS.find(x => x.k === state.screen);
  const modalOpen = () => !$('modal').classList.contains('hidden');

  // ====== RENDER: TOP / TABS / STATS / INFO / ACTIONS ======
  function renderTop() {
    $('uiTitle').textContent = t(titleKey());
    $('uiCoins').textContent = state.coins;
    $('uiAdopted').textContent = state.rehomed;
    $('coinChip').setAttribute('aria-label', t('coins') + ': ' + state.coins);
    $('btnAlbum').setAttribute('aria-label', t('album'));
    $('btnSettings').setAttribute('aria-label', t('settings'));
  }

  // ---- Bottom strip: small live previews of every place. Tap one → it grows into the big view.
  let thumbKeys = {};
  function thumbPic(k) {
    const p = state.pet, hr = hourNow();
    const lock = (SCREENS.find(x => x.k === k).pet && !p);
    const dogSit = (x, h, b) => p ? `<div class="th-dog" style="left:${x}%;height:${h}%;bottom:${b}%">${ART.dogSVG(design(p.d), petMood() === 'sleep' ? 'ok' : petMood(), 0)}</div>` : '';
    let html = '', key = k + I18N.lang;
    if (k === 'room') {
      key += p ? [p.d, p.asleep, petMood()].join() : 'x';
      html = ART.roomSVG(hr) + (p ? (p.asleep
        ? `<div class="th-dog lie" style="left:${CUSHION.x}%;height:46%;bottom:3%">${ART.dogLieSVG(design(p.d), 0)}</div>`
        : dogSit(50, 48, 5)) : '');
    } else if (k === 'park') {
      key += p ? [p.d, petMood()].join() : 'x';
      html = ART.parkBgSVG('sun') + `<div class="th-path">${ART.parkPathSVG('sun')}</div><div class="th-tree">${ART.treeSVG('sun')}</div>` + dogSit(52, 40, 8);
    } else if (k === 'shelter') {
      const kn = state.kennels[state.sel];
      key += [kn.dog.d, napping(state.sel), state.sel].join();
      html = ART.corridorSVG() + `<div class="th-kennel">${ART.kennelSVG(kn, state.sel, { sleeping: napping(state.sel), mood: kMood(state.sel) })}</div>`;
    } else if (k === 'camera') {
      html = `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice"><rect width="120" height="80" fill="#1d2230"/>
        ${[[6, 8], [62, 8], [6, 44], [62, 44]].map(([x, y]) => `<rect x="${x}" y="${y}" width="52" height="30" rx="3" fill="#39485a"/><rect x="${x + 4}" y="${y + 18}" width="44" height="10" fill="#566b61"/><circle cx="${x + 26}" cy="${y + 16}" r="6" fill="#8a9a8f"/>`).join('')}
        <circle cx="112" cy="6" r="3" fill="#ff4757"/></svg>`;
    } else {
      key += p ? [p.d, petMood()].join() : 'x';
      html = ART.sceneSVG(k === 'train' ? 'garden' : k) + dogSit(50, 62, 6);
    }
    if (lock) { html += '<span class="th-lock">🔒</span>'; key += 'L'; }
    if (k === 'shelter' || k === 'camera') { const n = shelterAlerts().length; if (n) { html += '<span class="th-badge">!</span>'; } key += 'A' + (n ? 1 : 0); }
    return { html, key };
  }
  function renderStrip(force) {
    const nav = $('strip');
    if (!nav.children.length || force) {
      nav.innerHTML = SCREENS.map(r => `<button class="thumb" role="tab" data-screen="${r.k}" id="th-${r.k}">
        <span class="th-pic"></span><span class="th-lb th-t"></span></button>`).join('');
      thumbKeys = {};
    }
    SCREENS.forEach(r => {
      const el = $('th-' + r.k);
      el.setAttribute('aria-selected', r.k === state.screen);
      el.setAttribute('aria-label', t('scr_' + r.k));
      el.classList.toggle('locked', !!(r.pet && !state.pet));
      el.querySelector('.th-t').textContent = t('tab_' + r.k);
      const { html, key } = thumbPic(r.k);
      if (thumbKeys[r.k] !== key) { thumbKeys[r.k] = key; el.querySelector('.th-pic').innerHTML = html; }
    });
  }
  function renderTabs() { renderStrip(false); }

  // ---- Stats: slim ring bar; tap to open the full sheet
  let statsKey = '', sheetOpen = false;
  function statsSource() {
    const sc = cur();
    if (sc.pet) return state.pet ? { list: PET_STATS, s: state.pet.stats, head: '' } : null;
    if (sc.k === 'shelter') { const kn = state.kennels[state.sel]; return { list: K_STATS, s: kn.dog.stats, head: `🏢 ${state.sel + 1} · ${kn.dog.name}` }; }
    return null;
  }
  function renderStats() {
    const src = statsSource(), bar = $('statsBar'), sheet = $('statsSheet');
    bar.classList.toggle('hidden', !src);
    if (!src) { sheet.classList.add('hidden'); return; }
    sheet.classList.toggle('hidden', !sheetOpen);
    bar.setAttribute('aria-expanded', sheetOpen);
    bar.setAttribute('aria-label', t('stats_title'));
    const key = src.list.map(x => x.k).join() + I18N.lang + src.head;
    if (key !== statsKey) {
      statsKey = key;
      bar.innerHTML = (src.head ? `<span class="sb-head">${esc(src.head)}</span>` : '') +
        src.list.map(({ k, ico, c }) => `<span class="ring" data-k="${k}" style="--c:${c}" title="${esc(t('stat_' + k))}"><i aria-hidden="true">${ico}</i></span>`).join('') +
        `<span class="sb-more" aria-hidden="true">▴</span>`;
      sheet.innerHTML = `<div class="sh-title">${esc(t('stats_title'))}${src.head ? ' · ' + esc(src.head) : ''}</div><div class="sh-grid">` + src.list.map(({ k, ico, c }) => `
        <div class="stat" data-k="${k}">
          <span class="ico" aria-hidden="true">${ico}</span>
          <div class="lbl"><span class="name">${esc(t('stat_' + k))}</span><span class="val"></span></div>
          <div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t('stat_' + k))}"><div class="fill" style="background:${c}"></div></div>
        </div>`).join('') + '</div>';
    }
    bar.querySelectorAll('.ring').forEach(el => {
      const v = Math.round(src.s[el.dataset.k]);
      el.style.setProperty('--v', v);
      el.classList.toggle('low', v < 25);
    });
    sheet.querySelectorAll('.stat').forEach(el => {
      const v = Math.round(src.s[el.dataset.k]);
      el.querySelector('.val').textContent = v;
      el.querySelector('.fill').style.width = v + '%';
      el.querySelector('.track').setAttribute('aria-valuenow', v);
      el.classList.toggle('low', v < 25);
      el.classList.toggle('ok', v >= READY);
    });
  }

  // ---- One-time hints per place (shown as a toast when you arrive)
  const hinted = {};
  function renderInfo() { /* v1.2: hints are shown as toasts when entering a place */ }
  function hintFor(k) {
    const p = state.pet;
    if (k === 'room') return p ? t('hint_whistle') : '';
    if (k === 'shelter') return p ? t('hint_kennel') : t('hint_pick');
    if (k === 'camera') return t('hint_camera');
    if (k === 'bath') return p ? t('hint_bath') : '';
    if (k === 'vet') return p ? t('hint_vet') : '';
    if (k === 'train') return p ? t('hint_train') : '';
    return '';
  }
  function showHintOnce(k) {
    const h = hintFor(k);
    if (!h || hinted[k + (state.pet ? 1 : 0)]) return;
    hinted[k + (state.pet ? 1 : 0)] = true;
    setTimeout(() => { if (state.screen === k) toast(h, 3600); }, 450);
  }

  function renderActions() {
    const box = $('actions'), sc = cur();
    if (sc.pet && !state.pet) { box.innerHTML = ''; return; }
    box.innerHTML = sc.actions.map(a => {
      const A = ACTIONS[a];
      const done = a === 'vaccine' && state.pet && state.pet.vaccinated;
      const sel = A.tool && groom.tool === a;
      const glow = a === 'treat' && Date.now() < trainState.rewardUntil;
      return `<button class="act${A.big ? ' big' : ''}${done ? ' done' : ''}${A.tool ? ' tool' : ''}${sel ? ' sel' : ''}${glow ? ' glow' : ''}" data-act="${a}" style="--c:${A.c};--cd:${A.d}" ${A.tool ? `aria-pressed="${sel}"` : ''}>
        ${done ? '<span aria-hidden="true">✅</span>' : ''}<span class="e" aria-hidden="true">${A.e}</span><span class="lb">${esc(t(A.l))}</span>${A.cost && !done ? `<span class="cost">🪙${A.cost}</span>` : ''}
      </button>`;
    }).join('') + (state.screen === 'bath' && groom.tool && state.pet ? `<button class="sr-only" data-srapply="1">${esc(t(ACTIONS[groom.tool].l))} · ${esc(state.pet.name)}</button>` : '');
  }

  function renderNameplate() {
    const np = $('nameplate'), sc = cur();
    const show = sc.pet && state.pet;
    np.classList.toggle('hidden', !show);
    if (!show) return;
    $('dogName').textContent = state.pet.name;
    $('dogMood').textContent = state.screen === 'park' && park.exhausted ? '😮‍💨 ' + t('mood_sad') : t('mood_' + petMood());
  }

  // ====== SCREENS ======
  function renderScreen() {
    const sc = cur();
    interruptAI();
    closeCloseup(true);
    resetGroom(); closePaw();
    trainState.busy = false; trainState.rewardUntil = 0;
    $('stage').innerHTML = '';
    $('dogWrap').classList.add('hidden');
    $('needBubble').classList.add('hidden');
    $('scene').dataset.screen = sc.k;

    if (sc.pet && !state.pet) {
      $('sceneBg').innerHTML = ART.roomSVG(hourNow());
      $('stage').innerHTML = `<div class="lock-card"><div class="lock-dog">${ART.dogSVG(design(1), 'sad', 0)}</div>
        <h3>${esc(t('need_pet_title'))}</h3><p>${esc(t('need_pet_text'))}</p>
        <button class="big-btn small" data-go="shelter">🏢 ${esc(t('go_shelter'))}</button></div>`;
    } else if (sc.k === 'room') {
      buildRoom();
    } else if (sc.k === 'shelter') {
      $('sceneBg').innerHTML = ART.corridorSVG();
      $('stage').innerHTML = `<div class="corridor" id="corridor">${state.kennels.map((_, i) => `<div class="kennel" data-k="${i}" id="kn${i}"></div>`).join('')}</div>`;
      kennelKeys = [];
      renderKennels();
      requestAnimationFrame(() => { const el = $('kn' + state.sel); if (el) el.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    } else if (sc.k === 'camera') {
      $('sceneBg').innerHTML = '';
      $('stage').innerHTML = `<div class="monitor"><div class="mon-head"><span><span class="rec-dot"></span> REC</span><span id="camClock"></span></div><div class="cam-grid" id="camGrid"></div></div>`;
      camKeys = {};
      renderCams(); camClock();
    } else if (sc.k === 'park') {
      if (state.pet.asleep) { state.pet.asleep = false; }
      if (!park.entered) park.entered = Date.now();
      buildPark();
    } else if (sc.k === 'train' && state.pet.asleep) {
      $('sceneBg').innerHTML = ART.sceneSVG('garden');
      $('stage').innerHTML = `<div class="lock-card"><div class="lock-dog wide">${ART.dogLieSVG(design(state.pet.d), 0)}</div>
        <h3>${esc(t('train_sleep_title', { name: state.pet.name }))}</h3><p>${esc(t('train_sleep_text'))}</p>
        <button class="big-btn small" data-go="room">🏠 ${esc(t('go_room'))}</button></div>`;
    } else {
      $('sceneBg').innerHTML = ART.sceneSVG(sc.k === 'train' ? 'garden' : sc.k);
      $('dogWrap').classList.remove('hidden');
      if (state.pet.asleep) { state.pet.asleep = false; toast(t('t_wake', { name: state.pet.name })); }
      careKey = '';
      renderCareDog();
      if (sc.k === 'train') { $('stage').innerHTML = '<div class="train-board" id="trainBoard"></div>'; renderBoard(); }
    }
    renderTabs(); renderStats(); renderActions(); renderNameplate(); renderTop();
    showHintOnce(sc.k);
  }

  // ---- Care rooms (bath / vet / garden)
  let careKey = '';
  function renderCareDog() {
    if (!state.pet || $('dogWrap').classList.contains('hidden')) return;
    const p = state.pet, m = petMood() === 'sleep' ? 'ok' : petMood();
    const dirt = p.stats.clean < 45 ? (45 - p.stats.clean) / 45 : 0;
    const key = p.d + m + dirt.toFixed(1);
    if (key !== careKey) { $('dogHolder').innerHTML = ART.dogSVG(design(p.d), m, dirt); careKey = key; }
    const nb = petNeed(); $('needBubble').textContent = nb; $('needBubble').classList.toggle('hidden', !nb);
    $('dogWrap').setAttribute('aria-label', t('act_pet') + ' — ' + p.name);
  }

  // ---- Shelter corridor
  let kennelKeys = [];
  function kIcons(i) {
    const kn = state.kennels[i], s = kn.dog.stats; const ic = [];
    if (napping(i)) ic.push('💤');
    if (kn.bowls.food < 15) ic.push('🍖'); if (kn.bowls.water < 15) ic.push('💧'); if (s.clean < 35) ic.push('🧹');
    if (kReady(i)) ic.push('✅');
    return ic.join('');
  }
  function renderKennels() {
    state.kennels.forEach((kn, i) => {
      const el = $('kn' + i); if (!el) return;
      const nap = napping(i), mood = kMood(i), s = kn.dog.stats;
      const dirt = s.clean < 40 ? (40 - s.clean) / 40 : 0;
      const btn = !state.pet ? 'adopt' : kReady(i) ? 'rehome' : '';
      const key = [kn.dog.d, kn.dog.name, nap, mood, dirt.toFixed(1), Math.round(kn.bowls.food / 10), Math.round(kn.bowls.water / 10), btn, kIcons(i), i === state.sel, I18N.lang].join('|');
      if (kennelKeys[i] === key) return;
      kennelKeys[i] = key;
      el.classList.toggle('sel', i === state.sel);
      el.innerHTML = `<div class="kpic">${ART.kennelSVG(kn, i, { sleeping: nap, mood, dirtLevel: dirt })}</div>
        <div class="kfoot"><b>${esc(kn.dog.name)}</b><span class="kicons">${kIcons(i)}</span></div>
        ${btn === 'adopt' ? `<button class="kbtn adopt" data-adopt="${i}" aria-label="${esc(t('act_adopt'))}: ${esc(kn.dog.name)}">🏡 ${esc(t('act_adopt'))}</button>` : ''}
        ${btn === 'rehome' ? `<button class="kbtn rehome" data-rehome="${i}" aria-label="${esc(t('act_rehome'))}: ${esc(kn.dog.name)}">🏡 ${esc(t('act_rehome'))}</button>` : ''}`;
      el.setAttribute('aria-label', kn.dog.name);
    });
  }
  function selectKennel(i) {
    if (i === state.sel) return false;
    state.sel = i; renderKennels(); renderStats(); renderInfo();
    const el = $('kn' + i); if (el) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    beep('tap');
    return true;
  }

  // ---- Cameras
  let camKeys = {};
  function renderCams() {
    const g = $('camGrid'); if (!g) return;
    const cells = [];
    if (state.pet) cells.push({ id: 'room', go: 'room' });
    state.kennels.forEach((_, i) => cells.push({ id: 'k' + i, k: i }));
    if (!g.children.length) {
      g.innerHTML = cells.map((c, n) => `<button class="cam-cell" id="cam-${c.id}" ${c.go ? `data-go="${c.go}"` : `data-camk="${c.k}"`}>
        <div class="cam-pic"></div><span class="cam-label">CAM ${String(n + 1).padStart(2, '0')} · <b></b></span><span class="cam-ico"></span></button>`).join('');
    }
    cells.forEach(c => {
      const el = $('cam-' + c.id); if (!el) return;
      let key, pic, label, icons;
      if (c.go) {
        const p = state.pet, m = petMood();
        key = [p.d, m, p.asleep, Math.round(ai.x / 5), Math.round(p.bowls.food / 20), Math.round(p.bowls.water / 20), p.name].join('|');
        const dogHtml = p.asleep
          ? `<div class="cam-dog lie" style="left:${CUSHION.x}%">${ART.dogLieSVG(design(p.d), 0)}</div>`
          : `<div class="cam-dog" style="left:${ai.x}%">${ART.dogSVG(design(p.d), m, 0)}</div>`;
        pic = ART.roomSVG(hourNow()) + `<div class="cam-cushion">${ART.cushionSVG()}</div>` + dogHtml;
        label = p.name + ' · ' + t('cam_room');
        icons = (p.asleep ? '💤' : '') + (p.bowls.food < 15 ? '🍖' : '') + (p.bowls.water < 15 || p.bowls.fresh < 25 ? '💧' : '');
      } else {
        const i = c.k, kn = state.kennels[i], nap = napping(i), mood = kMood(i), s = kn.dog.stats;
        const dirt = s.clean < 40 ? (40 - s.clean) / 40 : 0;
        key = [kn.dog.d, kn.dog.name, nap, mood, dirt.toFixed(1), Math.round(kn.bowls.food / 10), Math.round(kn.bowls.water / 10), kIcons(i)].join('|');
        pic = ART.kennelSVG(kn, i, { sleeping: nap, mood, dirtLevel: dirt });
        label = kn.dog.name; icons = kIcons(i);
      }
      if (camKeys[c.id] === key) return;
      camKeys[c.id] = key;
      el.querySelector('.cam-pic').innerHTML = pic;
      el.querySelector('.cam-label b').textContent = label;
      el.querySelector('.cam-ico').textContent = icons;
    });
  }
  function camClock() {
    const el = $('camClock'); if (!el) return;
    const d = new Date(); el.textContent = today() + ' ' + d.toTimeString().slice(0, 8);
  }

  // ====== MY ROOM + DOG AI ======
  const ai = { token: 0, timers: [], x: 50 };
  let closeupOpen = false;

  function later(fn, ms) {
    const tk = ai.token;
    const id = setTimeout(() => { if (tk === ai.token) fn(); }, ms);
    ai.timers.push(id);
  }
  function interruptAI() { ai.token++; ai.timers.forEach(clearTimeout); ai.timers = []; const d = $('petDog'); if (d) d.classList.remove('walking', 'eating', 'playing'); document.querySelectorAll('.toy.playing').forEach(x => x.classList.remove('playing')); }

  function buildRoom() {
    const p = state.pet;
    $('sceneBg').innerHTML = ART.roomSVG(hourNow());
    $('stage').innerHTML = `
      <button class="room-obj cushion" data-obj="bed" style="left:${CUSHION.x}%;bottom:${CUSHION.b}%;width:${CUSHION.w}%" aria-label="bed">${ART.cushionSVG()}</button>
      <button class="room-obj bowl" id="bowlF" data-obj="food" style="left:${BOWL_F.x}%;bottom:${BOWL_F.b}%;width:${BOWL_F.w}%" aria-label="${esc(t('act_food_bowl'))}"></button>
      <button class="room-obj bowl" id="bowlW" data-obj="water" style="left:${BOWL_W.x}%;bottom:${BOWL_W.b}%;width:${BOWL_W.w}%" aria-label="${esc(t('act_water'))}"></button>
       ${TOYS.map(ty => `<button class="room-obj toy${ty.back ? ' back' : ''}" id="toy-${ty.id}" data-toy="${ty.id}" style="left:${ty.x}%;bottom:${ty.b}%" aria-label="toy">${ty.e}</button>`).join('')}
      <div class="pet-dog" id="petDog" role="button" tabindex="0" aria-label="${esc(p.name)}"><div class="pd-inner" id="petInner"></div><div class="need-bubble pd-need hidden" id="petNeed"></div></div>`;
    bowlKey = ''; petKey = '';
    const d = $('petDog');
    if (p.asleep) ai.x = CUSHION.x;
    d.style.transitionDuration = '0ms';
    d.style.left = ai.x + '%';
    renderBowls(); renderPet();
    later(decide, 1500);
  }

  let bowlKey = '';
  function renderBowls() {
    const p = state.pet; if (!p || !$('bowlF')) return;
    const key = Math.round(p.bowls.food / 5) + '|' + Math.round(p.bowls.water / 5) + '|' + Math.round(p.bowls.fresh / 10);
    if (key === bowlKey) return; bowlKey = key;
    $('bowlF').innerHTML = ART.bowlSVG('food', p.bowls.food);
    $('bowlW').innerHTML = ART.bowlSVG('water', p.bowls.water, p.bowls.fresh);
  }

  let petKey = '';
  function renderPet() {
    const p = state.pet, d = $('petDog'); if (!p || !d) return;
    const dirt = p.stats.clean < 45 ? (45 - p.stats.clean) / 45 : 0;
    const m = petMood();
    const key = p.d + m + dirt.toFixed(1);
    if (key !== petKey) {
      petKey = key;
      $('petInner').innerHTML = p.asleep ? ART.dogLieSVG(design(p.d), dirt) : ART.dogSVG(design(p.d), m, dirt);
      d.classList.toggle('lying', !!p.asleep);
    }
    const nb = petNeed(); $('petNeed').textContent = nb; $('petNeed').classList.toggle('hidden', !nb);
  }

  function moveTo(x, cb) {
    const d = $('petDog'); if (!d) return;
    const dist = Math.abs(x - ai.x);
    const dur = Math.max(200, dist * 32);
    d.style.transitionDuration = dur + 'ms';
    d.classList.toggle('face-left', x < ai.x);
    d.classList.add('walking');
    d.style.left = x + '%';
    ai.x = x;
    later(() => { d.classList.remove('walking'); if (cb) cb(); }, dur);
  }

  function decide() {
    const p = state.pet;
    if (!p || state.screen !== 'room' || !$('petDog')) return;
    if (closeupOpen || modalOpen() || document.hidden) { later(decide, 2000); return; }
    const s = p.stats;
    if (p.asleep) {
      if (s.energy >= 95 && Date.now() > (p.sleepMin || 0)) { wake(false); later(decide, 1500); }
      else later(decide, 3000);
      return;
    }
    if (s.energy < 15) { toast(t('t_sleep_auto', { name: p.name })); goBed(); return; }
    if (s.food < 60 && p.bowls.food >= 8) { eat(); return; }
    if (s.water < 60 && p.bowls.water >= 8) { drink(); return; }
    const r = Math.random();
    if (r < 0.5) play(TOYS[Math.floor(Math.random() * TOYS.length)], false);
    else if (r < 0.8) moveTo(Math.round(rnd(30, 66)), () => later(decide, rnd(2500, 5000)));
    else { anim($('petDog'), 'sniff', 1200); later(decide, rnd(3000, 5500)); }
  }

  function eat() {
    const p = state.pet;
    moveTo(BOWL_F.x - 8, () => {
      $('petDog').classList.add('eating');
      if (state.screen === 'room') toast(t('t_eat', { name: p.name }));
      later(() => {
        const a = Math.min(35, p.bowls.food, 100 - p.stats.food);
        p.stats.food = clamp(p.stats.food + a); p.bowls.food = clamp(p.bowls.food - a);
        $('petDog').classList.remove('eating'); particlesOn($('petDog'), ['😋'], 2);
        commit(); later(decide, rnd(2000, 3500));
      }, 2400);
    });
  }
  function drink() {
    const p = state.pet;
    moveTo(BOWL_W.x - 8, () => {
      $('petDog').classList.add('eating');
      const stale = p.bowls.fresh < 30;
      toast(stale ? t('t_stale') : t('t_drink', { name: p.name }));
      later(() => {
        const a = Math.min(35, p.bowls.water, 100 - p.stats.water);
        p.stats.water = clamp(p.stats.water + a * (stale ? 0.4 : 1)); p.bowls.water = clamp(p.bowls.water - a);
        $('petDog').classList.remove('eating'); particlesOn($('petDog'), ['💦'], 2);
        commit(); later(decide, rnd(2000, 3500));
      }, 2200);
    });
  }
  function play(toy, byUser) {
    const p = state.pet;
    if (p.stats.energy < 12) { if (byUser) toast(t('t_tired', { name: p.name })); later(decide, 2000); return; }
    const tx = Math.max(10, Math.min(90, toy.x + (toy.x > 50 ? -7 : 7)));
    moveTo(tx, () => {
      const te = $('toy-' + toy.id), d = $('petDog');
      if (te) te.classList.add('playing');
      d.classList.add('playing');
      if (byUser) toast(t('t_play', { name: p.name }));
      particlesOn(d, [toy.e, '✨'], 3); beep('bark');
      later(() => {
        if (te) te.classList.remove('playing');
        d.classList.remove('playing');
        p.stats.love = clamp(p.stats.love + (byUser ? 4 : 2));
        p.stats.social = clamp(p.stats.social + (byUser ? 5 : 3));
        p.stats.energy = clamp(p.stats.energy - 4);
        commit(); later(decide, rnd(2500, 4500));
      }, 2600);
    });
  }
  function goBed() {
    const p = state.pet;
    moveTo(CUSHION.x, () => {
      p.asleep = true; p.sleepMin = Date.now() + 20000;
      renderPet(); renderNameplate(); save();
      later(decide, 3000);
    });
  }
  function wake(showToast) {
    const p = state.pet; if (!p || !p.asleep) return;
    p.asleep = false; renderPet(); renderNameplate(); save();
    if (showToast) toast(t('t_wake', { name: p.name }));
  }

  // ---- Whistle: once = come & nose to screen, twice = go to bed
  let whistleTimer = 0;
  function whistle() {
    beep('whistle'); buzz(10);
    const b = document.querySelector('[data-act="whistle"]'); if (b) particlesOn(b, ['🎵'], 1);
    if (whistleTimer) { clearTimeout(whistleTimer); whistleTimer = 0; whistleDouble(); }
    else whistleTimer = setTimeout(() => { whistleTimer = 0; whistleSingle(); }, 420);
  }
  function whistleSingle() {
    const p = state.pet; if (!p) return;
    if (state.screen === 'park') {
      if (park.exhausted) { toast(t('t_too_tired_move', { name: p.name })); return; }
      interruptAI(); park.heelUntil = 0; toast(t('t_come', { name: p.name }));
      parkMove(OWNER.x, OWNER.b + 1, 'run', () => { anim($('parkDog'), 'hop', 500); later(openCloseup, 300); });
      return;
    }
    if (state.screen !== 'room') return;
    interruptAI();
    if (p.asleep) { p.asleep = false; renderPet(); renderNameplate(); }
    toast(t('t_come', { name: p.name }));
    moveTo(50, () => { anim($('petDog'), 'hop', 500); later(openCloseup, 350); });
  }
  function whistleDouble() {
    const p = state.pet; if (!p) return;
    if (state.screen === 'park') {
      closeCloseup(true);
      if (park.exhausted) { toast(t('t_too_tired_move', { name: p.name })); return; }
      interruptAI(); park.heelUntil = Date.now() + 7000;
      parkMove(OWNER.x + 12, OWNER.b + 2, 'run', () => { anim($('parkDog'), 'hop', 500); toast(t('t_heel', { name: p.name })); later(parkDecide, 7000); });
      return;
    }
    if (state.screen !== 'room') return;
    closeCloseup(true); interruptAI();
    toast(t('t_bed', { name: p.name }));
    if (p.asleep) { later(decide, 3000); return; }
    goBed();
  }

  // ---- Close-up: nose on the glass, rub to pet
  let cu = { dist: 0, idle: 0, happyT: 0, moved: 0, lastX: 0, lastY: 0, down: false, rubs: 0 };
  function openCloseup() {
    const p = state.pet; if (!p) return;
    closeupOpen = true;
    const el = $('closeup');
    $('cuFace').innerHTML = ART.closeupSVG(design(p.d), 'ok');
    $('cuHint').textContent = t('hint_rub', { name: p.name });
    $('cuFace').setAttribute('role', 'button'); $('cuFace').setAttribute('aria-label', t('act_pet') + ' · ' + p.name);
    toast(t('hint_rub', { name: p.name }), 4000);
    $('cuClose').setAttribute('aria-label', t('close'));
    el.classList.remove('hidden'); el.classList.remove('rubbing');
    void el.offsetWidth; el.classList.add('in');
    beep('bark'); buzz([10, 30, 10]);
    cuIdle();
  }
  function cuIdle() { clearTimeout(cu.idle); cu.idle = setTimeout(() => closeCloseup(false), 9000); }
  function closeCloseup(silent) {
    if (!closeupOpen) return;
    closeupOpen = false;
    clearTimeout(cu.idle); clearTimeout(cu.happyT);
    const el = $('closeup'); el.classList.add('hidden'); el.classList.remove('in', 'rubbing');
    if (!silent) { commit(); later(state.screen === 'park' ? parkDecide : decide, 1200); }
  }
  function cuSetHappy() {
    const p = state.pet, el = $('closeup');
    if (!el.classList.contains('rubbing')) { el.classList.add('rubbing'); $('cuFace').innerHTML = ART.closeupSVG(design(p.d), 'happy'); }
    clearTimeout(cu.happyT);
    cu.happyT = setTimeout(() => { el.classList.remove('rubbing'); if (closeupOpen) $('cuFace').innerHTML = ART.closeupSVG(design(p.d), 'ok'); }, 700);
  }
  function bindCloseup() {
    const el = $('closeup');
    const pos = (e) => { const r = $('scene').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('#cuClose')) return;
      cu.down = true; cu.moved = 0; [cu.lastX, cu.lastY] = pos(e);
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      cuIdle();
    });
    el.addEventListener('pointermove', e => {
      if (!cu.down) return;
      const [x, y] = pos(e);
      const d = Math.hypot(x - cu.lastX, y - cu.lastY);
      cu.lastX = x; cu.lastY = y; cu.dist += d; cu.moved += d;
      if (cu.dist >= 55) {
        cu.dist = 0; cu.rubs++;
        const p = state.pet; p.stats.love = clamp(p.stats.love + 2);
        particlesAt(x, y, ['❤️', '💕', '💖'], 1);
        cuSetHappy();
        if (cu.rubs % 3 === 0) { beep('pet'); buzz(8); }
        renderStats();
        cuIdle();
      }
    });
    const up = (e) => {
      if (!cu.down) return; cu.down = false;
      if (cu.moved < 10 && !e.target.closest('#cuClose')) {
        // tap: boop the nose
        const p = state.pet; p.stats.love = clamp(p.stats.love + 1);
        const [x, y] = pos(e);
        anim($('closeup'), 'boop', 500); beep('boop'); buzz(20);
        particlesAt(x, y, ['👃', '✨'], 2); toast(t('t_boop'));
        cuSetHappy(); renderStats();
      }
      if (cu.rubs) save();
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', () => { cu.down = false; });
    $('cuClose').addEventListener('click', (e) => { e.stopPropagation(); closeCloseup(false); });
  }


  // ====== PARK ======
  const PARK_DECOR = [
    { t: 'tree', x: 14, b: 50, w: 22 }, { t: 'tree', x: 86, b: 48, w: 24, v: 1 }, { t: 'lamp', x: 68, b: 43, w: 4 },
    { t: 'bush', x: 61, b: 52, w: 10 }, { t: 'flowers', x: 40, b: 45, w: 6 }, { t: 'flowers', x: 92, b: 40, w: 7 },
    { t: 'bush', x: 78, b: 36, w: 15 }, { t: 'bush', x: 22, b: 31, w: 17 }, { t: 'bench', x: 84, b: 25, w: 20 },
    { t: 'flowers', x: 5, b: 28, w: 9 }, { t: 'flowers', x: 32, b: 21, w: 10 }, { t: 'tree', x: 97, b: 12, w: 32 },
    { t: 'flowers', x: 70, b: 11, w: 10 }, { t: 'bench', x: 12, b: 8, w: 28 }
  ];
  const HIDE_SPOTS = [{ x: 25, b: 28 }, { x: 74, b: 33 }, { x: 58, b: 49 }];
  const FINDS = ['🦴', '🎾', '🧸', '🥏', '🪵'];
  const OWNER = { x: 50, b: 6 };
  const park = { weather: 'sun', entered: 0, exhausted: false, carrying: null, x: 50, b: 10, lastSplash: 0, heelUntil: 0 };
  const parkH = (b) => Math.max(14, 46 * (1 - (b - 4) / 62));

  function pickWeather() {
    const m = new Date().getMonth(), r = Math.random();
    const winter = m === 11 || m <= 1;
    return winter ? (r < 0.4 ? 'snow' : r < 0.65 ? 'rain' : 'sun') : (r < 0.55 ? 'sun' : r < 0.85 ? 'rain' : 'snow');
  }
  const W_ICON = { sun: '☀️', rain: '🌧️', snow: '❄️' };

  function buildPark() {
    const w = park.weather, p = state.pet;
    $('sceneBg').innerHTML = ART.parkBgSVG(w);
    const deco = PARK_DECOR.map(d => {
      const svg = d.t === 'tree' ? ART.treeSVG(w, d.v) : d.t === 'bush' ? ART.bushSVG(w) : d.t === 'bench' ? ART.benchSVG(w) : d.t === 'lamp' ? ART.lampSVG(w) : ART.flowersSVG(w);
      return `<div class="pk-obj pk-${d.t}" style="left:${d.x}%;bottom:${d.b}%;width:${d.w}%;z-index:${100 - Math.round(d.b)}">${svg}</div>`;
    }).join('');
    const fx = w === 'rain' ? Array.from({ length: 46 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 0.131) % 1}s;animation-duration:${0.55 + (i % 5) * 0.08}s"></i>`).join('')
      : w === 'snow' ? Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 29) % 100}%;animation-delay:${-(i * 0.37) % 6}s;animation-duration:${5 + (i % 6)}s;--sz:${3 + (i % 4)}px"></i>`).join('') : '';
    $('stage').innerHTML = `<div class="park-path">${ART.parkPathSVG(w)}</div>${deco}
      ${w === 'rain' ? ART.PUDDLES.map((pd, i) => `<span class="ripple" style="left:${pd.x}%;bottom:${100 - pd.y}%;width:${pd.rx * 1.4}%;animation-delay:${i * 0.7}s"></span>`).join('') : ''}
      <div id="parkItems"></div>
      <div class="park-dog" id="parkDog" role="button" tabindex="0" aria-label="${esc(p.name)}"><div class="pd-inner" id="parkInner"></div><span class="carry hidden" id="parkCarry"></span></div>
      <div class="owner" aria-hidden="true">${ART.ownerSVG(w)}</div>
      <div class="weather-fx w-${w}" aria-hidden="true">${fx}</div>
      <button class="weather-chip" id="weatherChip" aria-label="${esc(t('t_weather_tap'))}">${W_ICON[w]} ${esc(t('w_' + w))}</button>`;
    const d = $('parkDog');
    d.style.transitionDuration = '0ms';
    placeParkDog(park.x, park.b);
    parkKey = ''; renderParkDog();
    if (!park.exhausted && p.stats.energy <= 15) { park.exhausted = true; renderParkDog(); setTimeout(() => toast(t('t_too_tired_move', { name: p.name })), 500); }
    if (!park.exhausted) later(parkDecide, 1200);
  }
  function placeParkDog(x, b) {
    const d = $('parkDog'); if (!d) return;
    d.style.left = x + '%'; d.style.bottom = b + '%'; d.style.height = parkH(b) + '%';
    d.style.zIndex = 100 - Math.round(b);
    park.x = x; park.b = b;
  }
  let parkKey = '';
  function renderParkDog() {
    const p = state.pet, d = $('parkDog'); if (!p || !d) return;
    const dirt = p.stats.clean < 45 ? (45 - p.stats.clean) / 45 : 0;
    const m = park.exhausted ? 'sleep' : petMood() === 'sleep' ? 'ok' : petMood();
    const key = [p.d, m, dirt.toFixed(1), park.exhausted].join();
    if (key !== parkKey) {
      parkKey = key;
      $('parkInner').innerHTML = park.exhausted ? ART.dogLieSVG(design(p.d), dirt).replace('<g class="zzz"', '<g class="zzz" opacity=".0"') : ART.dogSVG(design(p.d), m, dirt);
      d.classList.toggle('lying', park.exhausted);
    }
    const c = $('parkCarry'); c.textContent = park.carrying || ''; c.classList.toggle('hidden', !park.carrying);
  }

  function parkMove(x, b, mode, cb) {
    const d = $('parkDog'); if (!d) return;
    const dist = Math.hypot(x - park.x, (b - park.b) * 1.6);
    const per = mode === 'run' ? 13 : 30;
    const dur = Math.max(250, dist * per);
    const p = state.pet;
    p.stats.energy = clamp(p.stats.energy - dist * (mode === 'run' ? 0.05 : 0.018));
    // splash in puddles when it rains
    if (park.weather === 'rain') {
      ART.PUDDLES.forEach(pd => {
        const pb = 100 - pd.y;
        for (let s = 0.05; s <= 1; s += 0.05) {
          const cx = park.x + (x - park.x) * s, cb2 = park.b + (b - park.b) * s;
          if (Math.abs(cx - pd.x) < pd.rx && Math.abs(cb2 - pb) < pd.ry + 2) { later(() => splash(pd.x, pb), dur * s); break; }
        }
      });
    }
    d.style.transitionDuration = dur + 'ms';
    d.classList.toggle('face-left', x < park.x);
    d.classList.remove('walking', 'running');
    d.classList.add(mode === 'run' ? 'running' : 'walking');
    placeParkDog(x, b);
    later(() => { d.classList.remove('walking', 'running'); if (cb) cb(); }, dur);
  }
  function splash(x, b) {
    const st = $('stage'); if (!st) return;
    const s = document.createElement('span'); s.className = 'splash'; s.style.left = x + '%'; s.style.bottom = b + '%';
    s.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    st.appendChild(s); setTimeout(() => s.remove(), 700);
    beep('splat'); buzz(10);
    if (Date.now() - park.lastSplash > 6000) { park.lastSplash = Date.now(); toast(t('t_splash')); }
  }
  const pnext = (a, b2) => later(parkDecide, rnd(a || 900, b2 || 2200));
  function parkDecide() {
    const p = state.pet;
    if (!p || state.screen !== 'park' || !$('parkDog') || park.exhausted) return;
    if (closeupOpen || modalOpen() || document.hidden) { later(parkDecide, 2000); return; }
    if (p.stats.energy <= 15) { exhaust(); return; }
    if (Date.now() < park.heelUntil) { later(parkDecide, 1000); return; }
    const r = Math.random();
    if (r < 0.2) parkMove(rnd(20, 80), rnd(12, 46), 'run', () => { anim($('parkDog'), 'spin', 900); pnext(1000, 1800); });
    else if (r < 0.38) parkMove(rnd(25, 75), rnd(10, 44), 'walk', () => pnext());
    else if (r < 0.55) parkMove(OWNER.x + rnd(-6, 6), OWNER.b + 2, 'walk', () => { anim($('parkDog'), 'hop', 500); beep('bark'); p.stats.love = clamp(p.stats.love + 1); pnext(1500, 2600); });
    else if (r < 0.75) findObject();
    else if (r < 0.87) { anim($('parkDog'), 'spin', 900); p.stats.energy = clamp(p.stats.energy - 1.5); pnext(1000, 1600); }
    else { anim($('parkDog'), 'sniff', 1200); pnext(1400, 2400); }
  }
  function findObject() {
    const p = state.pet, spot = HIDE_SPOTS[Math.floor(Math.random() * HIDE_SPOTS.length)];
    parkMove(spot.x, spot.b, 'run', () => {
      anim($('parkDog'), 'sniff', 1200);
      later(() => {
        park.carrying = FINDS[Math.floor(Math.random() * FINDS.length)];
        renderParkDog(); particlesOn($('parkDog'), ['❗'], 1); beep('bark');
        parkMove(OWNER.x + rnd(-4, 4), OWNER.b + 3, 'run', () => dropItem());
      }, 1200);
    });
  }
  function dropItem() {
    const p = state.pet, obj = park.carrying; if (!obj) return;
    park.carrying = null; renderParkDog();
    const box = $('parkItems'); if (box) {
      const it = document.createElement('span'); it.className = 'find-item'; it.textContent = obj;
      it.style.left = (park.x + rnd(-8, 8)) + '%'; it.style.bottom = '2%';
      box.appendChild(it); setTimeout(() => it.classList.add('fade'), 5200); setTimeout(() => it.remove(), 6000);
    }
    p.stats.love = clamp(p.stats.love + 3); p.stats.social = clamp(p.stats.social + 4);
    anim($('parkDog'), 'hop', 500); beep('ok'); buzz(12);
    toast(t('t_found', { name: p.name, obj }));
    commit(); pnext(1600, 2800);
  }
  function parkFetch() {
    const p = state.pet;
    if (park.exhausted) { toast(t('t_too_tired_move', { name: p.name })); return; }
    interruptAI(); closeCloseup(true); park.heelUntil = 0;
    const tx = rnd(28, 72), tb = rnd(34, 48);
    const st = $('stage'), ball = document.createElement('span');
    ball.className = 'thrown'; ball.textContent = '🎾'; st.appendChild(ball);
    const sr = st.getBoundingClientRect();
    const from = { x: sr.width * 0.5, y: sr.height * 0.9 }, to = { x: sr.width * tx / 100, y: sr.height * (1 - tb / 100) };
    ball.animate([{ transform: `translate(${from.x}px, ${from.y}px) scale(1.4)` }, { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - sr.height * 0.3}px) scale(1)` }, { transform: `translate(${to.x}px, ${to.y}px) scale(.7)` }], { duration: 800, easing: 'ease-out', fill: 'forwards' });
    beep('whistle');
    setTimeout(() => ball.remove(), 1500);
    later(() => parkMove(tx, tb, 'run', () => { park.carrying = '🎾'; renderParkDog(); parkMove(OWNER.x + rnd(-4, 4), OWNER.b + 3, 'run', () => { p.stats.social = clamp(p.stats.social + 3); dropItem(); }); }), 350);
  }
  function exhaust() {
    const p = state.pet;
    interruptAI(); closeCloseup(true);
    park.exhausted = true; park.carrying = null;
    const d = $('parkDog'); if (d) d.classList.remove('walking', 'running');
    renderParkDog(); renderNameplate(); buzz([40, 60, 40]); beep('fail');
    toast(t('t_park_tired', { name: p.name }), 5000);
  }
  function leavePark() {
    const p = state.pet; if (!p) return;
    interruptAI();
    const stayed = Date.now() - park.entered;
    if (park.exhausted) { p.asleep = true; p.sleepMin = Date.now() + 20000; ai.x = CUSHION.x; }  // carried home, sleeps on its cushion
    park.exhausted = false; park.carrying = null; park.heelUntil = 0;
    if (stayed > 8000) {
      const dirt = park.weather === 'rain' ? 45 : 30;
      p.stats.clean = clamp(p.stats.clean - dirt); p.stats.coat = clamp(p.stats.coat - 15);
      setTimeout(() => toast(t('t_park_dirty', { name: p.name }), 3200), 700);
    }
  }

  // ====== SHELTER ALARM ======
  let nextAlarm = Date.now() + 40000, alarmTimer = 0;
  function shelterAlerts() {
    return state.kennels.map((kn, i) => {
      const s = kn.dog.stats, r = [];
      if (kn.bowls.food < 5 && s.food < 35) r.push('food');
      if (kn.bowls.water < 5 && s.water < 35) r.push('water');
      if (s.clean < 25) r.push('clean');
      if (s.love < 20) r.push('love');
      return r.length ? { i, name: kn.dog.name, r } : null;
    }).filter(Boolean);
  }
  function checkAlarm() {
    if (state.screen === 'shelter' || state.screen === 'camera') { hideAlarm(); return; }
    const al = shelterAlerts();
    if (!al.length) { hideAlarm(); return; }
    if (Date.now() < nextAlarm || modalOpen() || closeupOpen || paw) return;
    nextAlarm = Date.now() + 75000;
    const el = $('alarm');
    el.innerHTML = `<div class="al-title">🚨 ${esc(t('alarm_title'))}</div>
      <div class="al-btns"><button class="al-go">🖥️ ${esc(t('alarm_go'))}</button><button class="al-later">${esc(t('alarm_later'))}</button></div>`;
    el.classList.remove('hidden');
    beep('siren'); buzz([120, 80, 120, 80, 120]);
    clearTimeout(alarmTimer); alarmTimer = setTimeout(hideAlarm, 14000);
  }
  function hideAlarm() { const el = $('alarm'); if (el) el.classList.add('hidden'); }

  // ====== ACTIONS ======
  const lastUse = {};
  function doAction(a) {
    const A = ACTIONS[a]; const now = Date.now();
    const p = state.pet, kn = state.kennels[state.sel];
    const pname = p ? p.name : '';
    if (A.cd && lastUse[a] && now - lastUse[a] < A.cd) { toast(t('t_wait', { name: a[0] === 'k' ? kn.dog.name : pname })); return; }

    switch (a) {
      case 'whistle': whistle(); return;
      case 'pbowl':
        if (p.bowls.food >= 95) { toast(t('t_bowl_full')); return; }
        if (!spend(BOWL_COST, true)) return;
        p.bowls.food = 100; anim($('bowlF'), 'pop', 500); particlesOn($('bowlF'), ['🍖'], 3); beep('ok');
        toast(t('t_bowl_food'));
        if (!p.asleep && p.stats.food < 80 && !closeupOpen) { interruptAI(); eat(); }
        break;
      case 'pwater':
        if (p.bowls.water >= 95 && p.bowls.fresh >= 95) { toast(t('t_bowl_full')); return; }
        p.bowls.water = 100; p.bowls.fresh = 100; anim($('bowlW'), 'pop', 500); particlesOn($('bowlW'), ['💧', '✨'], 3); beep('splash');
        toast(t('t_water'));
        if (!p.asleep && p.stats.water < 80 && !closeupOpen) { interruptAI(); drink(); }
        break;
      case 'photo': {
        const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
        state.photos.unshift({ d: p.d, n: p.name, m: petMood(), dt: today() });
        if (state.photos.length > 24) state.photos.length = 24;
        if (now - (state.lastPhotoCoin || 0) > PHOTO_COOLDOWN) {
          state.lastPhotoCoin = now; state.coins += PHOTO_COINS; coinBump(); toast(t('t_photo_coins', { coins: PHOTO_COINS }));
        } else toast(t('t_photo'));
        beep('coin'); buzz(30);
        break;
      }
      case 'kpet': {
        const s = kn.dog.stats; s.love = clamp(s.love + (napping(state.sel) ? 4 : 8));
        particlesOn(document.querySelector(`#kn${state.sel} .kpic`), ['❤️', '💕'], 4); beep('pet'); buzz([10, 20, 10]);
        toast(t('t_pet', { name: kn.dog.name })); break;
      }
      case 'kbowl':
        if (kn.bowls.food >= 95) { toast(t('t_bowl_full')); return; }
        if (!spend(BOWL_COST, true)) return;
        kn.bowls.food = 100; particlesOn(document.querySelector(`#kn${state.sel} .kpic`), ['🍖'], 3); beep('ok');
        toast(t('t_bowl_food')); break;
      case 'kwater':
        if (kn.bowls.water >= 95) { toast(t('t_bowl_full')); return; }
        kn.bowls.water = 100; particlesOn(document.querySelector(`#kn${state.sel} .kpic`), ['💧'], 3); beep('splash');
        toast(t('t_water')); break;
      case 'kclean': {
        const s = kn.dog.stats;
        if (s.clean >= 92) { toast(t('t_clean_skip')); return; }
        s.clean = clamp(s.clean + 50); particlesOn(document.querySelector(`#kn${state.sel} .kpic`), ['🧹', '✨', '🫧'], 5); beep('splash');
        toast(t('t_clean')); break;
      }
      case 'feedall': {
        const targets = state.kennels.map(k => k.bowls).concat(p ? [p.bowls] : []).filter(b => b.food < 60);
        if (!targets.length) { toast(t('t_nothing')); return; }
        // Pay for as many bowls as coins allow; if the player can't afford even one, the shelter pantry fills them for free.
        let paid = 0;
        const broke = state.coins < BOWL_COST;
        targets.forEach(b => {
          if (broke) b.food = 100;
          else if (state.coins >= BOWL_COST) { state.coins -= BOWL_COST; paid += BOWL_COST; b.food = 100; }
        });
        coinBump(); beep('ok'); toast(t('t_feed_all', { coins: paid })); camKeys = {}; break;
      }
      case 'waterall': {
        const targets = state.kennels.map(k => k.bowls).filter(b => b.water < 60);
        const petStale = p && (p.bowls.water < 60 || p.bowls.fresh < 60);
        if (!targets.length && !petStale) { toast(t('t_nothing')); return; }
        targets.forEach(b => { b.water = 100; });
        if (p) { p.bowls.water = 100; p.bowls.fresh = 100; }
        beep('splash'); toast(t('t_water_all')); camKeys = {}; break;
      }
      case 'tshampoo': case 'trinse': case 'tnails': case 'tbrush':
        selectTool(a); return;
      case 'checkup':
        addHealth(15); anim($('dogWrap'), 'a-nod', 600); particlesOn($('dogWrap'), ['🩺', '💚'], 3); beep('ok');
        toast(t('t_checkup')); break;
      case 'vaccine':
        if (p.vaccinated) { toast(t('t_vaccine_done', { name: pname })); return; }
        if (!spend(A.cost)) { toast(t('t_no_coins')); beep('fail'); return; }
        p.vaccinated = true; addHealth(35); anim($('dogWrap'), 'a-shake', 500); particlesOn($('dogWrap'), ['💉', '⭐', '💪'], 4); beep('ok'); buzz(30);
        toast(t('t_vaccine', { name: pname })); break;
      case 'treat': giveTreat(); return;
      case 'fetch': parkFetch(); return;
    }
    lastUse[a] = now;
    commit();
  }
  function addHealth(n) { const p = state.pet; p.stats.health = clamp(p.stats.health + n); if (!p.vaccinated) p.stats.health = Math.min(p.stats.health, HEALTH_CAP_UNVACCINATED); }

  // ====== GROOMING (bath screen): shampoo → rinse, nail trimming, brushing ======
  const groom = { tool: null, foam: [], hadFoam: false, paid: false, tangles: [], down: false, lastHint: 0 };
  let paw = null; // { idx, lens: [4] }

  function resetGroom() {
    groom.tool = null; groom.foam = []; groom.hadFoam = false; groom.paid = false; groom.tangles = []; groom.down = false;
    const gl = $('groomLayer'); if (gl) gl.innerHTML = '';
    const tc = $('toolCursor'); if (tc) tc.classList.add('hidden');
    $('scene').classList.remove('tooling');
  }
  function renderGroomLayer() {
    const gl = $('groomLayer'); if (!gl) return;
    gl.innerHTML = FOAM_SPOTS.map(([x, y], i) => groom.foam[i] ? `<span class="foam" style="left:${x}%;top:${y}%"></span>` : '').join('') +
      TANGLE_SPOTS.map(([x, y], i) => groom.tangles[i] ? `<span class="tangle" style="left:${x}%;top:${y}%"><svg viewBox="0 0 30 30"><path d="M4 16 q5 -12 10 0 t10 0 M6 22 q6 -10 12 0 t8 -2 M8 10 q5 -6 12 2" stroke="${design(state.pet.d).earC}" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg></span>` : '').join('');
  }
  function selectTool(a) {
    const p = state.pet, name = p.name;
    if (groom.tool === a) { groom.tool = null; $('scene').classList.remove('tooling'); renderActions(); return; }
    if (a === 'tnails') {
      if (p.stats.nails >= 85) { toast(t('t_nails_ok')); return; }
      groom.tool = null; renderActions(); openPaw(); return;
    }
    if (a === 'tbrush') {
      if (p.stats.coat >= 85) { toast(t('t_coat_ok')); return; }
      const n = p.stats.coat < 30 ? 8 : p.stats.coat < 60 ? 6 : 4;
      groom.tangles = TANGLE_SPOTS.map((_, i) => i < n);
      toast(t('hint_brush'));
    }
    if (a === 'tshampoo') {
      if (p.stats.clean >= 90 && !groom.hadFoam) { toast(t('t_bath_skip', { name })); return; }
      toast(t('hint_shampoo'));
    }
    if (a === 'trinse') {
      if (!groom.foam.some(Boolean)) { toast(t('t_rinse_first')); return; }
      toast(t('hint_rinse'));
    }
    groom.tool = a;
    $('scene').classList.add('tooling');
    const tc = $('toolCursor'); tc.textContent = ACTIONS[a].e;
    renderGroomLayer(); renderActions(); beep('tap');
  }
  function groomPointer(e, phase) {
    if (state.screen !== 'bath' || !groom.tool || paw) return;
    const tc = $('toolCursor'), sr = $('scene').getBoundingClientRect();
    if (phase === 'down') groom.down = true;
    if (phase === 'up') { groom.down = false; tc.classList.add('hidden'); return; }
    if (!groom.down) return;
    tc.classList.remove('hidden');
    tc.style.left = (e.clientX - sr.left) + 'px'; tc.style.top = (e.clientY - sr.top) + 'px';
    const r = $('dogWrap').getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    if (x < -5 || x > 105 || y < -5 || y > 105) return;
    const near = ([sx, sy]) => Math.hypot(sx - x, (sy - y) * r.height / r.width) < 12;
    const p = state.pet;
    let changed = false;
    if (groom.tool === 'tshampoo') {
      FOAM_SPOTS.forEach((sp, i) => {
        if (!groom.foam[i] && near(sp)) {
          if (!groom.paid) {
            if (!spend(ACTIONS.tshampoo.cost, false)) { if (Date.now() - groom.lastHint > 2000) { groom.lastHint = Date.now(); toast(t('t_no_coins')); beep('fail'); } return; }
            groom.paid = true; renderTop();
          }
          groom.foam[i] = true; groom.hadFoam = true; changed = true;
        }
      });
      if (changed) {
        if (Math.random() < 0.5) particlesAt(e.clientX - sr.left, e.clientY - sr.top, ['🫧'], 1);
        if (Math.random() < 0.3) beep('tap');
        if (FOAM_SPOTS.every((_, i) => groom.foam[i])) {
          toast(t('t_shampoo_done')); beep('ok'); buzz(20);
          groom.tool = null; setTimeout(() => { if (state.screen === 'bath') selectTool('trinse'); }, 500);
        }
      }
    } else if (groom.tool === 'trinse') {
      if (Math.random() < 0.6) particlesAt(e.clientX - sr.left, e.clientY - sr.top, ['💧'], 1);
      FOAM_SPOTS.forEach((sp, i) => { if (groom.foam[i] && near(sp)) { groom.foam[i] = false; changed = true; } });
      if (changed && groom.hadFoam && !groom.foam.some(Boolean)) {
        p.stats.clean = 100; addHealth(3); p.stats.love = clamp(p.stats.love + 2);
        groom.hadFoam = false; groom.paid = false; groom.tool = null; groom.down = false; tc.classList.add('hidden');
        $('scene').classList.remove('tooling');
        anim($('dogWrap'), 'a-shake', 800); particlesOn($('dogWrap'), ['💦', '💧', '✨', '💦'], 10); beep('splash'); buzz([10, 20, 10, 20]);
        toast(t('t_bath', { name: p.name }));
        careKey = ''; commit();
      }
    } else if (groom.tool === 'tbrush') {
      TANGLE_SPOTS.forEach((sp, i) => { if (groom.tangles[i] && near(sp)) { groom.tangles[i] = false; changed = true; } });
      if (changed) {
        particlesAt(e.clientX - sr.left, e.clientY - sr.top, ['✨'], 2); beep('pet');
        p.stats.coat = clamp(p.stats.coat + 6);
        if (!groom.tangles.some(Boolean)) {
          p.stats.coat = 100; p.stats.love = clamp(p.stats.love + 3);
          groom.tool = null; groom.down = false; tc.classList.add('hidden'); $('scene').classList.remove('tooling');
          anim($('dogWrap'), 'a-pet', 650); particlesOn($('dogWrap'), ['✨', '🌟', '💖'], 6); beep('ok');
          toast(t('t_brush_done'));
        }
        commit();
      }
    }
    if (changed) renderGroomLayer();
  }

  // Screen-reader friendly grooming: each activation works on a few spots
  function srApply() {
    if (state.screen !== 'bath' || !groom.tool || !state.pet) return;
    const tool = groom.tool;
    const spots = tool === 'tbrush' ? TANGLE_SPOTS.filter((_, i) => groom.tangles[i])
      : tool === 'trinse' ? FOAM_SPOTS.filter((_, i) => groom.foam[i])
      : FOAM_SPOTS.filter((_, i) => !groom.foam[i]);
    const r = $('dogWrap').getBoundingClientRect();
    spots.slice(0, 4).forEach(([x, y]) => {
      const ev = { clientX: r.left + x / 100 * r.width, clientY: r.top + y / 100 * r.height };
      groomPointer(ev, 'down'); groomPointer(ev, 'move'); groomPointer(ev, 'up');
    });
    if (groom.tool === tool) {
      const total = tool === 'tbrush' ? groom.tangles.length : FOAM_SPOTS.length;
      const left = tool === 'tbrush' ? groom.tangles.filter(Boolean).length
        : tool === 'trinse' ? groom.foam.filter(Boolean).length : FOAM_SPOTS.length - groom.foam.filter(Boolean).length;
      toast(t(ACTIONS[tool].l) + ' · ' + (total - left) + '/' + total);
    }
    renderActions();
    const nb = document.querySelector('#actions [data-srapply]'); if (nb) nb.focus();
  }
  function openPaw() {
    const p = state.pet;
    const len = Math.max(0.45, (100 - p.stats.nails) / 100);
    paw = { idx: 0, lens: [len, len, len, len] };
    $('pawView').classList.remove('hidden');
    renderPaw(); toast(t('hint_nails'));
  }
  function renderPaw() {
    if (!paw) return;
    $('pawPic').innerHTML = ART.pawSVG(design(state.pet.d), paw.lens);
    $('pawPic').querySelectorAll('[data-nail]').forEach(g => {
      const i = +g.dataset.nail, cut = paw.lens[i] <= 0.05;
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', t('tool_nails') + ' ' + (i + 1) + '/4' + (cut ? ' ✓' : ''));
      if (cut) g.setAttribute('aria-disabled', 'true');
    });
    $('pawCount').textContent = '🐾 ' + (paw.idx + 1) + '/4';
  }
  function closePaw() { paw = null; const v = $('pawView'); if (v) v.classList.add('hidden'); }
  function clipNail(i) {
    if (!paw || paw.lens[i] <= 0.05) return;
    paw.lens[i] = 0; beep('clip'); buzz(12);
    const el = document.querySelector(`#pawPic [data-nail="${i}"]`);
    if (el) particlesOn(el, ['✂️'], 1);
    renderPaw();
    if (paw.lens.every(l => l <= 0.05)) {
      if (paw.idx < 3) {
        setTimeout(() => {
          if (!paw) return;
          paw.idx++; const L = Math.max(0.45, (100 - state.pet.stats.nails) / 100); paw.lens = [L, L, L, L];
          anim($('pawPic'), 'swap', 450); renderPaw(); toast(t('t_paw_next', { n: paw.idx + 1 }));
        }, 350);
      } else {
        const p = state.pet;
        p.stats.nails = 100; p.stats.love = clamp(p.stats.love + 2);
        setTimeout(() => { closePaw(); anim($('dogWrap'), 'a-nod', 600); particlesOn($('dogWrap'), ['✂️', '⭐', '💖'], 5); beep('ok'); toast(t('t_nails_done', { name: p.name })); commit(); }, 350);
      }
    }
  }

  // ====== TRAINING ======
  const trainState = { busy: false, rewardUntil: 0, lastCmd: null, rewardTimer: 0 };
  const cmdReq = (k) => TIER_REPS[TRAIN.find(c => c.k === k).tier];
  const learned = (k) => state.pet.train[k] >= cmdReq(k);
  const tierOpen = (tier) => tier === 1 || TRAIN.filter(c => c.tier === tier - 1).every(c => learned(c.k));

  function renderBoard() {
    const b = $('trainBoard'); if (!b || !state.pet) return;
    b.innerHTML = [1, 2, 3].map(tier => {
      const open = tierOpen(tier);
      return `<div class="tier${open ? '' : ' locked'}"><span class="tier-lb">${esc(t('tier', { n: tier }))} · ${esc(t('reps', { n: TIER_REPS[tier] }))}</span><div class="cmds">` +
        TRAIN.filter(c => c.tier === tier).map(c => {
          const reps = state.pet.train[c.k], req = TIER_REPS[tier], done = reps >= req;
          return `<button class="cmd-chip${done ? ' learned' : ''}${open ? '' : ' locked'}" data-tcmd="${c.k}">
            <b>${open ? '' : '🔒 '}${done ? '⭐ ' : ''}${esc(t('cmd_' + c.k))}</b>
            <span class="prog"><i style="width:${Math.min(100, reps / req * 100)}%"></i></span><small>${Math.min(reps, req)}/${req}</small></button>`;
        }).join('') + '</div></div>';
    }).join('');
  }

  function doTrain(cmd) {
    const p = state.pet; if (!p || trainState.busy) return;
    const c = TRAIN.find(x => x.k === cmd); if (!c) return;
    if (!tierOpen(c.tier)) { toast(t('t_locked')); beep('fail'); return; }
    const low = TRAIN_NEEDS.filter(k => p.stats[k] < TRAIN_MIN).sort((a, b) => p.stats[a] - p.stats[b]);
    if (low.length) { grumpy(low[0]); return; }
    trainState.busy = true;
    const req = cmdReq(cmd), name = p.name, label = t('cmd_' + cmd);
    const knows = learned(cmd);
    const success = knows || Math.random() < 0.55 + 0.4 * (p.train[cmd] / req);
    beep('whistle');
    if (success) {
      performCmd(cmd);
      p.stats.energy = clamp(p.stats.energy - 2); p.stats.social = clamp(p.stats.social + 2); p.stats.love = clamp(p.stats.love + 1);
      if (knows) {
        toast(t('t_train_known', { name, cmd: label }));
      } else {
        p.train[cmd] = Math.min(req, p.train[cmd] + 1);
        toast(t('t_train_ok', { name, cmd: label, n: p.train[cmd], m: req }));
        trainState.lastCmd = cmd;
        trainState.rewardUntil = Date.now() + 3200;
        clearTimeout(trainState.rewardTimer);
        trainState.rewardTimer = setTimeout(() => { trainState.rewardUntil = 0; if (state.screen === 'train') renderActions(); }, 3300);
      }
      setTimeout(() => { beep('ok'); particlesOn($('dogWrap'), ['⭐', '👏'], 3); }, 700);
      setTimeout(() => { trainState.busy = false; checkLearned(cmd); }, 1500);
    } else {
      anim($('dogWrap'), 'a-tilt', 1100); particlesOn($('dogWrap'), ['❓'], 1); beep('fail');
      p.stats.energy = clamp(p.stats.energy - 1);
      toast(t('t_train_fail', { name, cmd: label }));
      setTimeout(() => { trainState.busy = false; }, 1100);
    }
    renderBoard(); renderActions(); commit();
  }

  function giveTreat() {
    const p = state.pet, cmd = trainState.lastCmd;
    if (!cmd || Date.now() > trainState.rewardUntil) { toast(t('t_treat_when')); return; }
    spend(ACTIONS.treat.cost, true);
    trainState.rewardUntil = 0; clearTimeout(trainState.rewardTimer);
    const req = cmdReq(cmd);
    if (p.train[cmd] < req) p.train[cmd] = Math.min(req, p.train[cmd] + 1);
    p.stats.food = clamp(p.stats.food + 2); p.stats.love = clamp(p.stats.love + 2);
    anim($('dogWrap'), 'a-nod', 600); particlesOn($('dogWrap'), ['🦴', '😋'], 3); beep('coin'); buzz(15);
    toast(t('t_treat'));
    renderBoard(); renderActions(); commit();
    setTimeout(() => checkLearned(cmd), 300);
  }

  function checkLearned(cmd) {
    const p = state.pet; if (!p) return;
    p.learnedSeen = p.learnedSeen || {};
    if (learned(cmd) && !p.learnedSeen[cmd]) {
      p.learnedSeen[cmd] = true;
      state.coins += LEARN_COINS; coinBump();
      beep('fanfare'); buzz([30, 50, 30]);
      particlesOn($('dogWrap'), ['🎉', '⭐', '🎓', '✨', '🎉'], 8);
      toast(t('t_learned', { name: p.name, cmd: t('cmd_' + cmd), coins: LEARN_COINS }), 3200);
      trainState.rewardUntil = 0;
      renderBoard(); renderActions(); commit();
    }
  }

  function grumpy(statKey) {
    const p = state.pet;
    trainState.busy = true;
    p.grumpyUntil = Date.now() + 2500;
    careKey = ''; renderCareDog(); renderNameplate();
    anim($('dogWrap'), 'a-huff', 900); particlesOn($('dogWrap'), ['💢', '😤'], 2); beep('fail'); buzz([40, 40, 40]);
    toast(t('t_grumpy', { name: p.name, stat: t('stat_' + statKey) }), 4000);
    setTimeout(() => { anim($('dogWrap'), 'a-leave', 950); }, 1300);
    setTimeout(() => {
      p.grumpyUntil = 0; p.asleep = true; p.sleepMin = Date.now() + 25000; ai.x = CUSHION.x;
      trainState.busy = false; save();
      if (state.screen === 'train') renderScreen();
    }, 2300);
  }

  function performCmd(cmd) {
    const h = $('dogHolder');
    h.querySelectorAll('.prop-ball').forEach(x => x.remove());
    if (['fetch', 'take', 'drop'].includes(cmd)) {
      const b = document.createElement('span'); b.className = 'prop-ball p-' + cmd; b.textContent = '🎾'; h.appendChild(b);
      setTimeout(() => b.remove(), 1600);
      if (cmd === 'fetch') throwBall();
    }
    anim($('dogWrap'), 'c-' + cmd, 1500);
  }
  function throwBall() { const b = document.createElement('span'); b.className = 'ball'; b.textContent = '🎾'; $('fx').appendChild(b); setTimeout(() => b.remove(), 1200); }

  function commit() {
    renderTop(); renderStats(); renderInfo(); renderNameplate();
    if (state.screen === 'room') { renderBowls(); renderPet(); }
    else if (state.screen === 'park') renderParkDog();
    else if (state.screen === 'shelter') renderKennels();
    else if (state.screen === 'camera') renderCams();
    else renderCareDog();
    renderActions(); renderStrip(false);
    save();
  }

  function switchScreen(k, fromEl) {
    if (k === state.screen) { if (sheetOpen) { sheetOpen = false; renderStats(); } return; }
    if (state.screen === 'park') leavePark();
    if (k === 'park') { park.weather = pickWeather(); park.entered = Date.now(); park.x = 50; park.b = 8; park.exhausted = false; }
    hideAlarm();
    state.screen = k; sheetOpen = false; beep('tap');
    renderScreen(); save();
    // Grow animation: the tapped preview expands into the big view
    const sc = $('scene');
    if (fromEl && sc.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const a = fromEl.getBoundingClientRect(), b = sc.getBoundingClientRect();
      const s = Math.max(0.12, a.width / b.width);
      const dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top + b.height / 2);
      sc.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.4, borderRadius: '40px' },
        { transform: 'none', opacity: 1, borderRadius: '0px' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }

  // ====== ADOPT (own dog) & REHOME (shelter dog → family) ======
  function openAdopt(i) {
    const kn = state.kennels[i];
    openModal(t('name_title'), `
      <div class="celebrate">
        <div class="pic">${ART.dogSVG(design(kn.dog.d), 'happy', 0)}</div>
        <input id="nameInput" class="name-input" type="text" maxlength="${NAME_MAX}" autocomplete="off" autocorrect="off" spellcheck="false"
          enterkeyhint="done" placeholder="${esc(t('name_ph'))}" aria-label="${esc(t('name_ph'))}" value="${esc(kn.dog.name)}">
        <button class="big-btn" id="btnBring">${esc(t('name_ok'))}</button>
      </div>`);
    const inp = $('nameInput');
    setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { /* ignore */ } }, 50);
    const go = () => bringHome(i, inp.value);
    $('btnBring').addEventListener('click', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  }

  function bringHome(i, rawName) {
    if (state.pet) return;
    const kn = state.kennels[i];
    const name = cleanName(rawName) || kn.dog.name;
    const s = kn.dog.stats;
    state.pet = {
      d: kn.dog.d, name,
      stats: { love: Math.max(45, s.love), food: s.food, water: s.water, energy: 85, social: 55, clean: s.clean, coat: 40, nails: 35, health: 50 },
      vaccinated: false, train: Object.fromEntries(TRAIN.map(c => [c.k, 0])), bowls: { food: 60, water: 80, fresh: 100 }, asleep: false
    };
    state.kennels[i] = makeKennel(state.nextDog++);
    state.screen = 'room';
    closeModal(); beep('fanfare'); buzz([30, 50, 30]);
    ai.x = 115;
    renderScreen(); save();
    interruptAI();
    const d = $('petDog'); d.style.transitionDuration = '0ms'; d.style.left = '115%';
    setTimeout(() => { moveTo(50, () => { anim(d, 'hop', 500); later(decide, 3500); }); toast(t('t_arrived', { name })); }, 120);
    setTimeout(() => { if (state.screen === 'room') toast(t('hint_whistle')); }, 3200);
  }

  function rehome(i) {
    if (!kReady(i) || !state.pet) return;
    const kn = state.kennels[i];
    const reward = 60 + 5 * Math.min(state.rehomed, 20);
    state.rehomed += 1; state.coins += reward;
    state.album.unshift({ d: kn.dog.d, n: kn.dog.name, k: state.rehomed, dt: today() });
    if (state.album.length > 60) state.album.length = 60;
    const name = kn.dog.name, dd = kn.dog.d;
    state.kennels[i] = makeKennel(state.nextDog++);
    save();
    beep('fanfare'); buzz([30, 50, 30, 50, 60]);
    openModal(t('rehome_title'), `
      <div class="celebrate">
        <div class="pic">${ART.dogSVG(design(dd), 'happy', 0)}</div>
        <p>${esc(t('rehome_text', { name }))}</p>
        <div class="reward">🪙 +${reward}</div>
        <button class="big-btn" id="btnNext">${esc(t('next'))}</button>
      </div>`, { noClose: true });
    $('btnNext').addEventListener('click', () => { closeModal(); kennelKeys = []; commit(); });
  }

  // ====== MODALS ======
  let modalOpts = {};
  function openModal(title, html, opts) {
    modalOpts = opts || {};
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('modalClose').classList.toggle('hidden', !!modalOpts.noClose);
    $('modalClose').setAttribute('aria-label', t('close'));
    $('modal').classList.remove('hidden');
    $('app').setAttribute('aria-hidden', 'true');
  }
  function closeModal() { $('modal').classList.add('hidden'); $('app').removeAttribute('aria-hidden'); }

  function langButtons() {
    return I18N.LANGS.map(l => `<button class="lang-btn" data-lang="${l.code}" lang="${l.code}" aria-pressed="${l.code === I18N.lang}">${l.label}</button>`).join('');
  }
  function openSettings() {
    openModal(t('settings'), `
      <h3>${esc(t('language'))}</h3>
      <div class="lang-grid" id="setLangs">${langButtons()}</div>
      <div class="row"><span>🔊 ${esc(t('sound'))}</span><button class="switch" role="switch" id="swSound" aria-checked="${state.sound}" aria-label="${esc(t('sound'))}"></button></div>
      <div class="row"><span>📳 ${esc(t('haptics'))}</span><button class="switch" role="switch" id="swHap" aria-checked="${state.haptics}" aria-label="${esc(t('haptics'))}"></button></div>
      <button class="btn-line" id="btnPrivacy">🔒 ${esc(t('privacy'))}</button>
      <button class="btn-line btn-danger" id="btnReset">🗑️ ${esc(t('reset'))}</button>
      <p class="muted">${esc(t('appName'))} · ${esc(t('version'))} ${VERSION}</p>
      <p class="muted">${esc(CFG.COPYRIGHT || '© 2026 Özden Öz Uslu')} · ${esc(CONTACT_EMAIL)}</p>`);
    $('setLangs').addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; setLanguage(b.dataset.lang); openSettings(); });
    $('swSound').addEventListener('click', () => { state.sound = !state.sound; save(); $('swSound').setAttribute('aria-checked', state.sound); beep('tap'); });
    $('swHap').addEventListener('click', () => { state.haptics = !state.haptics; save(); $('swHap').setAttribute('aria-checked', state.haptics); buzz(); });
    $('btnPrivacy').addEventListener('click', openPrivacy);
    $('btnReset').addEventListener('click', confirmReset);
  }
  function openPrivacy() {
    openModal(t('privacy'), t('privacy_body', { email: CONTACT_EMAIL }).map(p => `<p>${esc(p)}</p>`).join('') +
      `<p class="muted">${esc(t('updated'))}: ${esc(CFG.PRIVACY_UPDATED || '')} · ${esc(t('version'))} ${VERSION}</p>`);
  }
  function confirmReset() {
    openModal(t('reset'), `<p>${esc(t('reset_q'))}</p>
      <div class="btn-pair"><button class="btn-line" id="rNo">${esc(t('cancel'))}</button><button class="btn-line btn-danger" id="rYes">${esc(t('yes'))}</button></div>`);
    $('rNo').addEventListener('click', openSettings);
    $('rYes').addEventListener('click', () => {
      const { lang, sound, haptics } = state;
      wipe(); state = freshState(lang); state.sound = sound; state.haptics = haptics; state.lastDaily = today();
      ai.x = 50; save(); closeModal(); renderScreen();
    });
  }
  function openAlbum() {
    const pol = (d, name, sub, mood) => `<div class="polaroid"><div class="pic">${ART.dogSVG(design(d), mood || 'happy', 0)}</div><div>${esc(name)}</div><div class="muted">${esc(sub)}</div></div>`;
    const mine = state.photos.map(ph => pol(ph.d, ph.n, ph.dt, ph.m === 'sleep' ? 'happy' : ph.m)).join('');
    const out = state.album.map(a => pol(a.d, a.n, '#' + a.k + ' · ' + a.dt)).join('');
    openModal(t('album'), (!mine && !out) ? `<p>${esc(t('album_empty'))}</p>` :
      (mine ? `<h3>📸 ${esc(t('my_photos'))}</h3><div class="album">${mine}</div>` : '') +
      (out ? `<h3>🏡 ${esc(t('rehomed_list'))}</h3><div class="album">${out}</div>` : ''));
  }

  function setLanguage(code) {
    I18N.setLang(code); state.lang = I18N.lang; save();
    clearTimeout(toastTimer); $('toast').classList.remove('show');
    document.title = t('appName'); statsKey = ''; kennelKeys = []; camKeys = {};
    renderSplash();
    if ($('splash').classList.contains('hidden')) { renderScreen(); }
  }

  // ====== SPLASH ======
  function renderSplash() {
    $('splashTitle').textContent = t('appName');
    $('splashTagline').textContent = t('tagline');
    $('btnPlay').textContent = t('play');
    $('splashLangs').innerHTML = langButtons();
  }

  // ====== LOOP ======
  let lastTick = Date.now(), tickN = 0;
  function tick() {
    const now = Date.now();
    const dt = Math.min(5, (now - lastTick) / 1000);
    lastTick = now;
    if (!$('splash').classList.contains('hidden') || document.hidden) return;
    camClock();
    if (modalOpen()) return;
    simulate(dt, false);
    tickN++;
    if (state.screen === 'room') { renderBowls(); renderPet(); }
    else if (state.screen === 'park') { renderParkDog(); if (!park.exhausted && state.pet.stats.energy <= 15 && !closeupOpen) exhaust(); }
    else if (state.screen === 'shelter') renderKennels();
    else if (state.screen === 'camera' && tickN % 2 === 0) renderCams();
    else if (cur().pet) renderCareDog();
    renderStats(); renderNameplate();
    if (tickN % 3 === 0) save();
    if (tickN % 5 === 0) renderStrip(false);
    checkAlarm();
  }
  function applyOffline() {
    const away = Math.min(MAX_OFFLINE_SEC, Math.max(0, (Date.now() - (state.lastSeen || Date.now())) / 1000));
    if (away > 5) simulate(away, true);
    lastTick = Date.now();
    return away;
  }
  function dailyGift() {
    if (state.lastDaily === today()) return false;
    const first = !state.lastDaily; state.lastDaily = today();
    if (first) return false;
    state.coins += DAILY_GIFT; return true;
  }

  // ====== WIRING ======
  function bind() {
    $('strip').addEventListener('click', e => { const b = e.target.closest('[data-screen]'); if (b) switchScreen(b.dataset.screen, b); });
    $('actions').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.srapply) { srApply(); return; }
      if (b.dataset.act) doAction(b.dataset.act);
    });
    $('alarm').addEventListener('click', e => {
      if (e.target.closest('.al-go')) { hideAlarm(); switchScreen('camera', $('th-camera')); }
      else if (e.target.closest('.al-later')) { hideAlarm(); nextAlarm = Date.now() + 90000; }
    });
    $('statsBar').addEventListener('click', () => { sheetOpen = !sheetOpen; beep('tap'); renderStats(); });
    $('statsSheet').addEventListener('click', () => { sheetOpen = false; renderStats(); });
    // grooming gestures
    const sc = $('scene');
    sc.addEventListener('pointerdown', e => { if (groom.tool) { try { sc.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } groomPointer(e, 'down'); groomPointer(e, 'move'); } });
    sc.addEventListener('pointermove', e => groomPointer(e, 'move'));
    sc.addEventListener('pointerup', e => groomPointer(e, 'up'));
    sc.addEventListener('pointercancel', e => groomPointer(e, 'up'));
    $('pawView').addEventListener('click', e => {
      if (e.target.closest('#pawClose')) { closePaw(); return; }
      const n = e.target.closest('[data-nail]'); if (n) clipNail(+n.dataset.nail);
    });
    $('stage').addEventListener('click', e => {
      const go = e.target.closest('[data-go]'); if (go) { switchScreen(go.dataset.go); return; }
      const tc = e.target.closest('[data-tcmd]'); if (tc) { doTrain(tc.dataset.tcmd); return; }
      if (e.target.closest('#weatherChip')) {
        const order = ['sun', 'rain', 'snow']; park.weather = order[(order.indexOf(park.weather) + 1) % 3];
        interruptAI(); beep('tap'); buildPark(); return;
      }
      if (e.target.closest('#parkDog')) {
        const p = state.pet;
        if (park.exhausted) { toast(t('t_too_tired_move', { name: p.name })); return; }
        p.stats.love = clamp(p.stats.love + 2); particlesOn($('parkDog'), ['❤️'], 2); beep('pet'); commit(); return;
      }
      const camk = e.target.closest('[data-camk]'); if (camk) { state.sel = +camk.dataset.camk; switchScreen('shelter'); return; }
      const ad = e.target.closest('[data-adopt]'); if (ad) { selectKennel(+ad.dataset.adopt); openAdopt(+ad.dataset.adopt); return; }
      const rh = e.target.closest('[data-rehome]'); if (rh) { rehome(+rh.dataset.rehome); return; }
      const kc = e.target.closest('.kennel'); if (kc) { if (!selectKennel(+kc.dataset.k)) doAction('kpet'); return; }
      if (state.screen !== 'room' || !state.pet) return;
      const toy = e.target.closest('[data-toy]');
      if (toy) { interruptAI(); closeCloseup(true); const p = state.pet; if (p.asleep) { toast(t('t_sleeping', { name: p.name })); later(decide, 2000); return; } play(TOYS.find(x => x.id === toy.dataset.toy), true); return; }
      const obj = e.target.closest('[data-obj]');
      if (obj) {
        if (obj.dataset.obj === 'food') doAction('pbowl');
        else if (obj.dataset.obj === 'water') doAction('pwater');
        else if (obj.dataset.obj === 'bed' && !state.pet.asleep) { interruptAI(); toast(t('t_bed', { name: state.pet.name })); goBed(); }
        return;
      }
      if (e.target.closest('#petDog')) {
        const p = state.pet;
        if (p.asleep) { toast(t('t_sleeping', { name: p.name })); return; }
        p.stats.love = clamp(p.stats.love + 3); anim($('petDog'), 'hop', 500); particlesOn($('petDog'), ['❤️', '💕'], 3); beep('pet'); buzz(12);
        commit();
      }
    });
    $('dogWrap').addEventListener('click', () => {
      const p = state.pet; if (!p || groom.tool || trainState.busy) return;
      p.stats.love = clamp(p.stats.love + 4); anim($('dogWrap'), 'a-pet', 650); particlesOn($('dogWrap'), ['❤️', '💕', '💖'], 4); beep('pet'); buzz([15, 30, 15]);
      toast(t('t_pet', { name: p.name })); commit();
    });
    $('btnSettings').addEventListener('click', openSettings);
    $('btnAlbum').addEventListener('click', openAlbum);
    $('modalClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', e => { if (e.target === $('modal') && !modalOpts.noClose) closeModal(); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (modalOpen() && !modalOpts.noClose) closeModal(); else if (closeupOpen) closeCloseup(false);
    });
    $('splashLangs').addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) setLanguage(b.dataset.lang); });
    $('btnPlay').addEventListener('click', startGame);
    bindCloseup();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save();
      else { const away = applyOffline(); commit(); if (away > 600 && state.pet) toast(t('t_welcome_back', { name: state.pet.name })); }
    });
    window.addEventListener('pagehide', save);

    try {
      const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (App) App.addListener('backButton', () => {
        if (modalOpen() && !modalOpts.noClose) closeModal();
        else if (closeupOpen) closeCloseup(false);
        else if (paw) closePaw();
        else if (sheetOpen) { sheetOpen = false; renderStats(); }
        else if (state.screen !== 'room' && state.pet) switchScreen('room');
        else App.minimizeApp();
      });
    } catch (e) { /* not native */ }
  }

  function startGame() {
    beep('ok');
    if (state.screen === 'park') { park.weather = pickWeather(); park.entered = Date.now(); }
    $('splash').classList.add('hidden');
    $('app').removeAttribute('aria-hidden');
    const away = applyOffline();
    const gift = dailyGift();
    if (!state.pet && cur().pet) state.screen = 'shelter';
    renderScreen(); save();
    setTimeout(() => {
      if (gift) { coinBump(); beep('coin'); toast(t('t_daily', { coins: DAILY_GIFT })); }
      else if (!state.pet) toast(t('hint_pick'));
      else if (!firstRun && away > 600) toast(t('t_welcome_back', { name: state.pet.name }));
    }, 600);
  }

  // Restore from native Preferences if WebView storage was cleared
  function restoreNative() {
    const P = Pref(); if (!P || !firstRun) return;
    P.get({ key: SAVE_KEY }).then(r => {
      if (!r || !r.value || !$('splash') || $('splash').classList.contains('hidden')) return;
      let s2 = null; try { s2 = validate(JSON.parse(r.value)); } catch (e) { s2 = null; }
      if (s2) { state = s2; firstRun = false; I18N.setLang(I18N.pickInitial(state.lang)); state.lang = I18N.lang; renderSplash(); try { localStorage.setItem(SAVE_KEY, r.value); } catch (e) { /* ignore */ } }
    }).catch(() => {});
  }

  // ====== BOOT ======
  document.title = t('appName');
  $('splashDog').innerHTML = ART.dogSVG(ART.DOGS[1], 'happy', 0);
  renderSplash();
  restoreNative();
  bind();
  setInterval(tick, TICK_MS);

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.Capacitor) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (/[?&]debug=1/.test(location.search)) window.__SK = { get state() { return state; }, doAction, doTrain, giveTreat, selectTool, clipNail, openPaw, get groom() { return groom; }, get park() { return park; }, parkFetch, checkAlarm, shelterAlerts, setNextAlarm: (v) => { nextAlarm = v; }, get trainState() { return trainState; }, switchScreen, setLanguage, rehome, bringHome, whistleSingle, whistleDouble, selectKennel, simulate };
})();
