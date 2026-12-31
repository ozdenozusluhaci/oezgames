// Workshop sounds (the iOS game's own synthesized ASMR files) and the radio tuner.
// Audio starts only after the player's first tap, as browsers require. © Özden Öz Uslu
export class WorkshopAudio {
  constructor(base) {
    this.base = base; this.ctx = null; this.buffers = {}; this.loading = {}; this.volume = 0.5; this.on = true;
    this.lastPlay = {}; this.voices = 0;
  }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.volume; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }
  load(name) {
    if (this.buffers[name]) return Promise.resolve(this.buffers[name]);
    if (!this.loading[name]) {
      this.loading[name] = fetch(this.base + name + '.mp3').then((r) => r.arrayBuffer())
        .then((data) => new Promise((ok, bad) => this.ctx.decodeAudioData(data, ok, bad)))
        .then((buf) => (this.buffers[name] = buf)).catch(() => null);
    }
    return this.loading[name];
  }
  play(kind) {
    if (!this.on || !kind) return;
    this.unlock(); if (!this.ctx) return;
    const now = performance.now();
    if (this.lastPlay[kind] && now - this.lastPlay[kind] < 90) return;
    if (this.voices >= 3) return;
    this.lastPlay[kind] = now;
    const name = 'asmr_' + kind + '_' + Math.floor(Math.random() * 3);
    this.load(name).then((buf) => {
      if (!buf || !this.on) return;
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.connect(this.master);
      this.voices++; src.onended = () => { this.voices--; };
      src.start();
    });
  }
}

export const STATIONS = [
  { id: 'station_swing', freq: 640, name: ['Ay Işığı Balosu', 'Moonlit Ballroom'] },
  { id: 'station_piano', freq: 880, name: ['Gece Yarısı Piyanosu', 'Late Night Keys'] },
  { id: 'station_waltz', freq: 1170, name: ['Liman Valsi', 'Harbour Waltz'] },
  { id: 'station_rag', freq: 1450, name: ['Güneşli Veranda', 'Sunny Porch'] }
];
export const BAND = [530, 1600];

/** Four original station loops play silently in parallel; the dial only changes their volumes. */
export class Tuner {
  constructor(audio) { this.audio = audio; this.running = false; this.gains = {}; this.sources = []; this.frequency = 560; }
  static strength(f, s) { const x = Math.max(0, 1 - Math.abs(f - s.freq) / 45); return x * x * (3 - 2 * x); }
  async start() {
    const a = this.audio; a.unlock(); if (!a.ctx || this.running) return;
    this.running = true;
    const ctx = a.ctx;
    this.out = ctx.createGain(); this.out.gain.value = a.on ? 1 : 0;
    // Old-radio voice: a gentle band-pass on everything the dial lets through.
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600;
    this.out.connect(hp); hp.connect(lp); lp.connect(a.master);
    // Static: generated noise with crackles, seamless because it is random.
    const len = ctx.sampleRate * 4, nb = ctx.createBuffer(1, len, ctx.sampleRate), d = nb.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = 0.82 * last + 0.18 * (Math.random() * 2 - 1); d[i] = last * 0.9; if (Math.random() < 0.0006) d[i] += (Math.random() * 2 - 1) * 0.9; }
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
    this.noise = ctx.createGain(); this.noise.gain.value = 0.5; ns.connect(this.noise); this.noise.connect(this.out); ns.start();
    this.sources.push(ns);
    const bufs = await Promise.all(STATIONS.map((s) => a.load(s.id)));
    if (!this.running) return;
    const at = ctx.currentTime + 0.05;
    STATIONS.forEach((s, i) => {
      if (!bufs[i]) return;
      const src = ctx.createBufferSource(); src.buffer = bufs[i]; src.loop = true;
      const g = ctx.createGain(); g.gain.value = 0; src.connect(g); g.connect(this.out); src.start(at);
      this.gains[s.id] = g; this.sources.push(src);
    });
    this.tune(this.frequency);
  }
  tune(f) {
    this.frequency = Math.min(BAND[1], Math.max(BAND[0], f));
    let best = null, bestV = 0;
    for (const s of STATIONS) {
      const v = Tuner.strength(this.frequency, s);
      if (this.gains[s.id]) this.gains[s.id].gain.value = v * 0.9;
      if (v > bestV) { bestV = v; best = s; }
    }
    if (this.noise) this.noise.gain.value = 0.08 + 0.42 * (1 - bestV);
    this.signal = bestV; this.locked = bestV > 0.82 ? best : null;
    return { signal: bestV, locked: this.locked };
  }
  setOn(on) { if (this.out) this.out.gain.value = on ? 1 : 0; }
  stop() {
    this.running = false;
    for (const s of this.sources) { try { s.stop(); } catch (e) { /* already stopped */ } }
    this.sources = []; this.gains = {};
    if (this.out) { try { this.out.disconnect(); } catch (e) { /* gone */ } this.out = null; }
    this.noise = null;
  }
}
