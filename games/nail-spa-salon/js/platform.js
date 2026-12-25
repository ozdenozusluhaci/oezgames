// platform.js — device/screen detection, storage, speech, haptics and sound.
// Works in the browser, as an installed PWA and inside Capacitor (Android/iOS).

const Cap = () => window.Capacitor;
export const isNative = () => !!Cap()?.isNativePlatform?.();

// ---------------- screen / device class ----------------
export function applyDeviceClass() {
  const html = document.documentElement;
  const w = window.innerWidth,
    h = window.innerHeight;
  const short = Math.min(w, h),
    long = Math.max(w, h);
  const coarse = matchMedia("(pointer: coarse)").matches;
  let device = "desktop";
  if (coarse || short < 700) device = short < 600 ? "phone" : "tablet";
  if (!coarse && short >= 700) device = "desktop";
  html.dataset.device = device;
  html.dataset.orient = w >= h ? "landscape" : "portrait";
  html.dataset.compact = String(short < 420 || (device === "phone" && long < 740));
  return device;
}

// ---------------- storage (localStorage, native Preferences if present) ----------------
const KEY = "oez-salon-v3";
export const store = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "null");
    } catch {
      return null;
    }
  },
  save(data) {
    const json = JSON.stringify(data);
    try {
      localStorage.setItem(KEY, json);
    } catch {}
    try {
      Cap()?.Plugins?.Preferences?.set({ key: KEY, value: json });
    } catch {}
  },
  async restoreNative() {
    // iOS may clear WebView storage under pressure; Preferences keeps a copy.
    try {
      const r = await Cap()?.Plugins?.Preferences?.get({ key: KEY });
      if (r?.value && !localStorage.getItem(KEY)) localStorage.setItem(KEY, r.value);
    } catch {}
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(KEY + "-gallery");
    } catch {}
    try {
      Cap()?.Plugins?.Preferences?.remove({ key: KEY });
    } catch {}
  },
  loadGallery() {
    try {
      return JSON.parse(localStorage.getItem(KEY + "-gallery") || "[]");
    } catch {
      return [];
    }
  },
  saveGallery(list) {
    // keep it small: newest 24
    let l = list.slice(0, 24);
    while (l.length) {
      try {
        localStorage.setItem(KEY + "-gallery", JSON.stringify(l));
        return true;
      } catch {
        l = l.slice(0, l.length - 3);
      }
    }
    return false;
  },
};

// ---------------- speech ----------------
export const speech = {
  supported() {
    return !!Cap()?.Plugins?.TextToSpeech || "speechSynthesis" in window;
  },
  say(text, locale) {
    if (!text) return;
    const tts = Cap()?.Plugins?.TextToSpeech;
    if (tts) {
      tts.stop?.().catch?.(() => {});
      tts.speak({ text, lang: locale, rate: 1.0, pitch: 1.05, volume: 1 }).catch(() => {});
      return;
    }
    if (!("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = locale;
      u.rate = 1.02;
      u.pitch = 1.08;
      const lang = locale.toLowerCase().split("-")[0];
      const voices = speechSynthesis.getVoices();
      u.voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang) && v.localService) || voices.find((v) => v.lang.toLowerCase().startsWith(lang)) || null;
      speechSynthesis.speak(u);
    } catch {}
  },
  stop() {
    try {
      Cap()?.Plugins?.TextToSpeech?.stop();
    } catch {}
    try {
      speechSynthesis?.cancel();
    } catch {}
  },
};

// ---------------- haptics ----------------
export function haptic(kind = "light") {
  try {
    const H = Cap()?.Plugins?.Haptics;
    if (H) return H.impact({ style: kind === "heavy" ? "HEAVY" : kind === "medium" ? "MEDIUM" : "LIGHT" }).catch(() => {});
    navigator.vibrate?.(kind === "heavy" ? 30 : kind === "medium" ? 18 : 8);
  } catch {}
}

// ---------------- sound (synthesised, no audio files) ----------------
let ctx = null,
  master = null,
  musicGain = null,
  musicTimer = null,
  beat = 0,
  loopSrc = null,
  loopGain = null;
export const sound = { enabled: true, music: false, style: "yoga" };
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}
function note(freq, dur = 0.18, type = "sine", vol = 0.08, delay = 0, dest) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(),
    g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest || master);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function noise(dur, filterFreq, vol, loop = false) {
  const c = ac();
  if (!c) return null;
  const len = Math.floor(c.sampleRate * (loop ? 1.2 : dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + Math.sin(i / 37) * 0.2);
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = loop;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start();
  if (!loop) src.stop(c.currentTime + dur);
  return { src, g };
}
export const sfx = {
  tap() {
    sound.enabled && note(660, 0.1, "triangle", 0.05);
  },
  pop() {
    if (!sound.enabled) return;
    note(880, 0.08, "sine", 0.08);
    note(1320, 0.06, "sine", 0.05, 0.03);
  },
  sparkle() {
    if (!sound.enabled) return;
    [1318, 1568, 2093].forEach((f, i) => note(f, 0.25, "sine", 0.045, i * 0.06));
  },
  bell() {
    if (!sound.enabled) return;
    note(659.25, 0.7, "sine", 0.14);
    note(523.25, 0.8, "sine", 0.12, 0.32);
  },
  coin(i = 0) {
    sound.enabled && note(1120 + (i % 3) * 90, 0.2, "triangle", 0.07);
  },
  cash() {
    if (!sound.enabled) return;
    note(185, 0.08, "square", 0.05);
    note(880, 0.22, "triangle", 0.1, 0.12);
    note(1320, 0.34, "sine", 0.1, 0.21);
  },
  good() {
    if (!sound.enabled) return;
    [523, 659, 784, 1046].forEach((f, i) => note(f, 0.3, "triangle", 0.06, i * 0.09));
  },
  bad() {
    sound.enabled && note(220, 0.25, "sawtooth", 0.035);
  },
  rub() {
    if (!sound.enabled) return;
    const n = noise(0.09, 2400, 0.05);
    void n;
  },
  file() {
    sound.enabled && noise(0.07, 5200, 0.04);
  },
  waterStart() {
    if (!sound.enabled || loopSrc) return;
    const n = noise(1, 1400, 0.06, true);
    if (n) {
      loopSrc = n.src;
      loopGain = n.g;
    }
  },
  waterStop() {
    if (!loopSrc) return;
    try {
      loopGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      const s = loopSrc;
      setTimeout(() => {
        try {
          s.stop();
        } catch {}
      }, 300);
    } catch {}
    loopSrc = null;
  },
  unlock() {
    ac();
  },
};
const MUSIC = {
  yoga: [[220, 329.63, 440], [196, 293.66, 392], [174.61, 261.63, 349.23], [196, 293.66, 392]],
  jazz: [[261.63, 311.13, 392, 466.16], [220, 277.18, 329.63, 415.3], [233.08, 293.66, 349.23, 440], [196, 246.94, 293.66, 369.99]],
  classical: [[261.63, 329.63, 392], [293.66, 369.99, 440], [246.94, 329.63, 392], [261.63, 329.63, 392]],
};
export function setMusic(on, style = sound.style) {
  sound.music = on;
  sound.style = style;
  clearInterval(musicTimer);
  const c = on ? ac() : ctx;
  if (!c) return;
  if (!musicGain) {
    musicGain = c.createGain();
    musicGain.gain.value = 0.0001;
    musicGain.connect(master);
  }
  musicGain.gain.cancelScheduledValues(c.currentTime);
  musicGain.gain.setTargetAtTime(on ? 0.08 : 0.0001, c.currentTime, 0.3);
  if (!on) return;
  const play = () => {
    const set = MUSIC[sound.style] || MUSIC.yoga;
    const chord = set[beat++ % set.length];
    chord.forEach((f, i) => note(f / 2, 2.6, i ? "triangle" : "sine", 0.16 / (i + 1), i * (sound.style === "classical" ? 0.18 : 0.02), musicGain));
    if (sound.style !== "yoga") note(chord[chord.length - 1] * (beat % 2 ? 1 : 1.25), 0.5, "sine", 0.05, 1.2, musicGain);
  };
  play();
  musicTimer = setInterval(play, 2600);
}
export function pauseAudio(p) {
  if (!ctx) return;
  if (p) ctx.suspend?.();
  else ctx.resume?.();
}
