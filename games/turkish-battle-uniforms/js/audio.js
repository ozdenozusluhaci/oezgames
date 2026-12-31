/* Ses motoru: ASMR fırça sesleri, efektler ve yumuşak müzik kutusu müziği.
   Hepsi Web Audio ile anında üretilir; ses dosyası yoktur. */
(function (global) {
  'use strict';
  var ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
  var opts = { sfx: true, music: true };
  var active = true, unlocked = false, voices = new Set();

  function resumeContext() {
    if (!ctx || !active || !unlocked || (!opts.sfx && !opts.music)) return;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      // Autoplay restrictions can leave a resume promise pending indefinitely.
      // A later trusted gesture must still be allowed to retry.
      try { Promise.resolve(ctx.resume()).catch(function () {}); } catch (e) {}
    }
  }
  function track(source, nodes) {
    var voice = { source: source, nodes: nodes };
    voices.add(voice);
    source.onended = function () {
      nodes.forEach(function (node) { node.disconnect(); });
      voices.delete(voice);
    };
  }
  function stopVoices() {
    voices.forEach(function (voice) {
      try { voice.source.stop(); } catch (e) {}
      voice.nodes.forEach(function (node) { node.disconnect(); });
    });
    voices.clear();
  }

  function get() {
    if (!active || !unlocked || (!opts.sfx && !opts.music)) return null;
    if (!ctx) {
      try {
        var C = global.AudioContext || global.webkitAudioContext;
        if (!C) return null;
        ctx = new C();
        master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
        sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
        musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
        ctx.onstatechange = function () {
          if (!active || (!opts.sfx && !opts.music)) { suspendContext(); return; }
          if (ctx.state === 'running' && active && opts.music) musicOn();
          else { stopScheduler(); if (ctx.state !== 'running') stopVoices(); }
        };
        var len = ctx.sampleRate * 2;
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = noiseBuf.getChannelData(0), last = 0;
        for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * 0.6 + last * 3.2; }
      } catch (e) { ctx = null; return null; }
    }
    resumeContext();
    return ctx;
  }

  // ---- temel yapı taşları ----
  function env(g, t0, a, peak, dur, rel) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.setValueAtTime(peak, t0 + Math.max(a, dur - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(freq, dur, type, vol, when, glideTo, bus) {
    var c = get(); if (!c) return;
    var t0 = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur * 0.9);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus || sfxBus); o.start(t0); o.stop(t0 + dur + 0.05);
    track(o, [o, g]);
  }
  function noise(o) {
    var c = get(); if (!c) return;
    var t0 = c.currentTime + (o.when || 0), dur = o.dur || 0.3;
    var src = c.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = o.rate || 1;
    var f = c.createBiquadFilter(); f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1500, t0);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur);
    f.Q.value = o.q || 0.9;
    var g = c.createGain(); env(g, t0, o.a || 0.03, o.vol || 0.2, dur, o.rel || dur * 0.6);
    var out = g;
    if (o.am) {
      var am = c.createGain(); am.gain.value = 0.5;
      var lfo = c.createOscillator(); lfo.type = o.amType || 'sine'; lfo.frequency.value = o.am;
      var depth = c.createGain(); depth.gain.value = o.amDepth || 0.5;
      lfo.connect(depth); depth.connect(am.gain);
      lfo.start(t0); lfo.stop(t0 + dur + 0.05);
      track(lfo, [lfo, depth]);
      g.connect(am); out = am;
    }
    src.connect(f); f.connect(g); out.connect(sfxBus);
    src.start(t0, Math.random() * 1.2); src.stop(t0 + dur + 0.05);
    track(src, am ? [src, f, g, am] : [src, f, g]);
  }

  // ---- fırça sesleri (ASMR) ----
  var BRUSH = {
    brush: function () { noise({ f: 2400, f2: 900, q: 0.7, dur: 0.42, a: 0.08, vol: 0.32 }); noise({ f: 1600, f2: 700, q: 0.8, dur: 0.3, a: 0.05, vol: 0.18, when: 0.2 }); },
    crayon: function () { noise({ f: 3400, q: 1.4, dur: 0.55, a: 0.02, vol: 0.34, am: 26, amType: 'square', amDepth: 0.6 }); noise({ f: 5200, q: 2, dur: 0.4, a: 0.02, vol: 0.12, am: 41, amType: 'sawtooth', when: 0.08 }); },
    spray: function () { tone(1400, 0.03, 'square', 0.04); noise({ type: 'highpass', f: 5200, q: 0.5, dur: 0.6, a: 0.04, vol: 0.26, rel: 0.25, when: 0.03 }); },
    roller: function () { noise({ type: 'lowpass', f: 520, q: 0.8, dur: 0.6, a: 0.06, vol: 0.5, am: 7, amDepth: 0.45 }); noise({ f: 1800, q: 1.2, dur: 0.5, a: 0.06, vol: 0.06, am: 7 }); },
    marker: function () { tone(1900, 0.11, 'sine', 0.05, 0, 2500); tone(2100, 0.12, 'sine', 0.05, 0.16, 2700); noise({ f: 3000, q: 2.5, dur: 0.32, a: 0.02, vol: 0.12 }); },
    glitter: function () { for (var i = 0; i < 7; i++) tone(1600 + Math.random() * 1800, 0.18, 'sine', 0.05, i * 0.045); noise({ type: 'highpass', f: 7000, dur: 0.35, vol: 0.06 }); },
    bucket: function () { tone(240, 0.22, 'sine', 0.22, 0, 640); tone(520, 0.12, 'sine', 0.08, 0.12, 900); tone(760, 0.1, 'sine', 0.05, 0.22, 1100); }
  };

  var SFX = {
    tap: function () { tone(660, 0.07, 'triangle', 0.08); },
    pick: function () { tone(520, 0.08, 'sine', 0.1); tone(780, 0.08, 'sine', 0.07, 0.05); },
    good: function () { tone(880, 0.14, 'sine', 0.07, 0.05); tone(1320, 0.18, 'sine', 0.05, 0.12); },
    bad: function () { tone(220, 0.18, 'triangle', 0.12); tone(180, 0.2, 'triangle', 0.08, 0.1); },
    done: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.13, i * 0.12); }); tone(1318, 0.6, 'sine', 0.1, 0.5); tone(1568, 0.6, 'sine', 0.06, 0.62); },
    stamp: function () { tone(110, 0.2, 'square', 0.1); noise({ type: 'lowpass', f: 300, dur: 0.18, vol: 0.4, a: 0.005 }); },
    camera: function () { noise({ type: 'highpass', f: 2500, dur: 0.06, vol: 0.3, a: 0.003 }); noise({ type: 'highpass', f: 2000, dur: 0.08, vol: 0.25, a: 0.003, when: 0.09 }); }
  };

  // ---- müzik kutusu ----
  // Do majör pentatonik; Do - La minör - Fa - Sol akorları, 84 BPM sekizlikler
  var BPM = 84, STEP = 60 / BPM / 2;
  var CHORDS = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]];
  var MEL = [
    [72, null, 76, 79, 76, null, 74, 72], [69, null, 72, 76, 74, null, 72, 69],
    [72, null, 74, 77, 76, 74, 72, null], [74, null, 79, 77, 76, null, 74, null],
    [76, 79, 81, null, 79, 76, 74, 72], [72, null, 76, 74, 72, null, 69, null],
    [69, 72, 74, null, 77, 76, 74, 72], [71, null, 74, 79, 74, null, 71, null]
  ];
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function bell(m, t, vol, dur) {
    var c = ctx, f = mtof(m);
    [[1, 1], [2, 0.35], [3.01, 0.12]].forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * p[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * p[1], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / p[0]);
      o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.05);
      track(o, [o, g]);
    });
  }
  function pad(notes, t, dur) {
    notes.forEach(function (m, i) {
      var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = (i - 1.5) * 4;
      lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.4);
      g.gain.setValueAtTime(0.035, t + dur - 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp); lp.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.05);
      track(o, [o, lp, g]);
    });
  }
  var timer = null, nextT = 0, step = 0, playing = false;
  function schedule() {
    if (!ctx || ctx.state !== 'running' || !active || !opts.music) return;
    // A delayed WebView timer must not synthesize every missed note at once.
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
    while (nextT < ctx.currentTime + 0.5) {
      var bar = Math.floor(step / 8) % MEL.length, s = step % 8;
      if (s === 0) pad(CHORDS[bar % 4], nextT, STEP * 8);
      var n = MEL[bar][s];
      if (n) bell(n, nextT + (Math.random() * 0.012), 0.09, 1.6);
      if (s === 0 || s === 4) bell(CHORDS[bar % 4][0] + 12, nextT, 0.05, 1.2);
      step++; nextT += STEP;
    }
  }
  function musicOn() {
    if (!opts.music) return;
    var c = get(); if (!c || c.state !== 'running' || playing) return;
    playing = true; step = 0; nextT = c.currentTime + 0.1;
    musicBus.gain.cancelScheduledValues(c.currentTime);
    musicBus.gain.setValueAtTime(musicBus.gain.value, c.currentTime);
    musicBus.gain.linearRampToValueAtTime(0.55, c.currentTime + 1.5);
    schedule(); timer = setInterval(schedule, 120);
  }
  function stopScheduler() { playing = false; clearInterval(timer); timer = null; }
  function musicOff() {
    stopScheduler();
    if (!ctx) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  }

  function wrap(fn) { return function () { if (opts.sfx) fn.apply(null, arguments); }; }
  function suspendContext() {
    stopScheduler(); stopVoices();
    if (ctx && ctx.state !== 'suspended' && ctx.state !== 'closed') {
      try { Promise.resolve(ctx.suspend()).catch(function () {}); } catch (e) {}
    }
  }
  var api = { set: function (o) {
    for (var k in o) opts[k] = o[k];
    if (!opts.sfx && !opts.music) { suspendContext(); return; }
    if (opts.music) { if (ctx) musicOn(); } else musicOff();
  }, unlock: function () { unlocked = true; get(); if (opts.music) musicOn(); }, musicOn: musicOn, musicOff: musicOff, isPlaying: function () { return playing; } };
  Object.keys(SFX).forEach(function (k) { api[k] = wrap(SFX[k]); });
  api.brush = function (tool) { if (opts.sfx && BRUSH[tool]) BRUSH[tool](); };
  api.suspend = function () { active = false; suspendContext(); };
  api.resume = function () { active = true; resumeContext(); if (ctx && opts.music) musicOn(); };
  global.AUDIO = api;
})(window);
