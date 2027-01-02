// Zero-dependency Web Audio API synthesizer for arcade SFX.
// Lazily initializes AudioContext on first user interaction; remembers mute state.

const STORAGE_KEY = "dakkle_sound_v1";

class ArcadeSound {
  constructor() {
    this.ctx = null;
    try {
      this.muted = localStorage.getItem(STORAGE_KEY) !== "on";
    } catch {
      this.muted = true;
    }
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(STORAGE_KEY, this.muted ? "off" : "on");
    } catch {}
    if (!this.muted) this.playClick();
    return this.muted;
  }

  playClick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playPickPop() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Super-crisp ~65ms tactile lock-in punch
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(240, now);
    thump.frequency.exponentialRampToValueAtTime(95, now + 0.06);
    thumpGain.gain.setValueAtTime(0.14, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.068);

    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = "triangle";
    click.frequency.setValueAtTime(680, now);
    click.frequency.exponentialRampToValueAtTime(320, now + 0.045);
    clickGain.gain.setValueAtTime(0.09, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.052);
  }

  playDiceRoll() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Tactile ~190ms bucket-of-plastic-D6 rattle
    const hits = [0, 0.032, 0.064, 0.098, 0.136, 0.176];
    hits.forEach((off, idx) => {
      const t = now + off + Math.random() * 0.008;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "triangle" : "square";
      const startFreq = 1350 + Math.random() * 900;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(340 + Math.random() * 140, t + 0.02);
      const vol = 0.075 * (1 - idx * 0.08);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.024);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.026);
    });
    this.playNoiseBurst(0.045, 2200, 0.045);
  }

  playDiceTap() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const taps = [0, 0.032, 0.066];
    taps.forEach((off, idx) => {
      const t = now + off + Math.random() * 0.008;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(980 + Math.random() * 520, t);
      osc.frequency.exponentialRampToValueAtTime(280, t + 0.02);
      gain.gain.setValueAtTime(0.055 * (1 - idx * 0.18), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.024);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.026);
    });
  }

  playNoiseBurst(duration, freq = 900, volume = 0.08) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.playNoiseBurstAt(ctx, ctx.currentTime, duration, freq, volume);
  }

  playNoiseBurstAt(ctx, startTime, duration, freq = 900, volume = 0.08) {
    const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(0.8, startTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
  }

  playVolley(projectile = "lasbeam", bursts = 8) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const count = Math.min(10, Math.max(3, bursts));
    const energySet = new Set([
      "lasbeam",
      "gauss",
      "plasma",
      "titan_beam",
      "ion",
      "volkanite",
      "melta",
      "psychic",
      "railgun",
      "galvanic",
    ]);
    for (let i = 0; i < count; i++) {
      const t = now + i * 0.045 + Math.random() * 0.02;
      if (energySet.has(projectile)) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type =
          projectile === "gauss" || projectile === "titan_beam" || projectile === "railgun"
            ? "sawtooth"
            : projectile === "psychic"
              ? "sine"
              : projectile === "ion" || projectile === "volkanite"
                ? "triangle"
                : "square";
        const base =
          projectile === "lasbeam"
            ? 1150
            : projectile === "titan_beam"
              ? 210
              : projectile === "railgun"
                ? 920
                : projectile === "gauss"
                  ? 420
                  : projectile === "ion"
                    ? 780
                    : projectile === "volkanite"
                      ? 540
                      : projectile === "melta"
                        ? 310
                        : projectile === "psychic"
                          ? 620
                          : projectile === "galvanic"
                            ? 1320
                            : 680;
        const endF =
          projectile === "titan_beam"
            ? 55
            : projectile === "railgun"
              ? 95
              : projectile === "psychic"
                ? 1240
                : 160;
        osc.frequency.setValueAtTime(base + Math.random() * 220, t);
        osc.frequency.exponentialRampToValueAtTime(endF, t + 0.095);
        gain.gain.setValueAtTime(projectile === "titan_beam" || projectile === "railgun" ? 0.065 : 0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.11);
      } else if (projectile === "shovel") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(860 + Math.random() * 340, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.11);
        gain.gain.setValueAtTime(0.065, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      } else if (projectile === "shuriken" || projectile === "splinter") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(
          projectile === "shuriken" ? 1680 + Math.random() * 300 : 1380 + Math.random() * 250,
          t
        );
        osc.frequency.exponentialRampToValueAtTime(380, t + 0.05);
        gain.gain.setValueAtTime(0.042, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.06);
      } else if (projectile === "slug") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(340 + Math.random() * 90, t);
        osc.frequency.exponentialRampToValueAtTime(105, t + 0.055);
        gain.gain.setValueAtTime(0.036, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.065);
        this.playNoiseBurstAt(ctx, t, 0.05, 880, 0.045);
      } else if (projectile === "bio") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(520 + Math.random() * 140, t);
        osc.frequency.exponentialRampToValueAtTime(175, t + 0.08);
        gain.gain.setValueAtTime(0.032, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.09);
      } else if (projectile === "spear") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1120 + Math.random() * 200, t);
        osc.frequency.exponentialRampToValueAtTime(320, t + 0.085);
        gain.gain.setValueAtTime(0.048, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.095);
      } else if (projectile === "cleave") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(320 + Math.random() * 80, t);
        osc.frequency.exponentialRampToValueAtTime(88, t + 0.09);
        gain.gain.setValueAtTime(0.046, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
        this.playNoiseBurstAt(ctx, t, 0.06, 540, 0.042);
      } else {
        const freq =
          projectile === "cannon"
            ? 240
            : projectile === "bolt"
              ? 420
              : projectile === "rot"
                ? 520
                : projectile === "void_slash"
                  ? 960
                  : 720;
        this.playNoiseBurstAt(ctx, t, 0.075, freq, 0.06);
      }
    }
  }

  playCounterSwipe() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.28);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
    this.playNoiseBurstAt(ctx, now, 0.22, 320, 0.11);
  }

  playExplosion() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.3);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
    this.playNoiseBurstAt(ctx, now, 0.26, 220, 0.15);
  }

  playStamp(verdict = "wiped", { skipFanfare = false } = {}) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isFail = verdict === "wiped" || verdict === "off" || verdict === "disastrous";
    const isWin = verdict === "victory" || verdict === "bullseye";
    const isMid = verdict === "close_call" || verdict === "sharp" || verdict === "solid";

    // Heavy wax/rubber stamp THUNK
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(isFail ? 120 : 155, now);
    osc.frequency.exponentialRampToValueAtTime(isFail ? 32 : 42, now + 0.16);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
    this.playNoiseBurstAt(ctx, now, 0.09, isFail ? 320 : 500, 0.1);
    if (skipFanfare) return;

    if (isWin) {
      this.playBullseyeFanfare(0.07);
    } else if (isMid) {
      const freqs = verdict === "sharp" ? [523.25, 659.25, 783.99] : [523.25, 659.25];
      const base = now + 0.07;
      freqs.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, base + idx * 0.075);
        g.gain.setValueAtTime(0.09, base + idx * 0.075);
        g.gain.exponentialRampToValueAtTime(0.001, base + idx * 0.075 + 0.25);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(base + idx * 0.075);
        o.stop(base + idx * 0.075 + 0.27);
      });
    } else if (verdict === "close") {
      const base = now + 0.07;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(392, base);
      o.frequency.exponentialRampToValueAtTime(349.23, base + 0.18);
      g.gain.setValueAtTime(0.085, base);
      g.gain.exponentialRampToValueAtTime(0.001, base + 0.2);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(base);
      o.stop(base + 0.22);
    } else if (isFail) {
      const base = now + 0.07;
      const freqs = verdict === "disastrous" ? [220, 146.83] : [240, 168];
      freqs.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(freq, base + idx * 0.12);
        g.gain.setValueAtTime(0.075, base + idx * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, base + idx * 0.12 + 0.22);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(base + idx * 0.12);
        o.stop(base + idx * 0.12 + 0.24);
      });
    }
  }

  playBullseyeFanfare(delaySec = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + Math.max(0, delaySec);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  }
}

export const sound = new ArcadeSound();
