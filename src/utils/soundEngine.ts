/**
 * Subtle Web Audio ASMR synthesizer (zero external audio files, muted by default).
 * Produces crisp tactile micro-sounds for toggle switch, vinyl paper slide, shelf settle, and metal keychain clink.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private lastSelectAt = 0;
  public enabled = true;

  public unlock() {
    this.ensureContext();
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Crisp mechanical aluminum toggle switch click */
  checkIn() {
    const ctx=this.ensureContext(); if(!ctx)return;
    const o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime;
    o.frequency.value=1244.51; g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(.046,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.155);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.16)
  }
  playSwitchClick(turningOn: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Short sharp metallic transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(turningOn ? 1850 : 1420, now);
    osc.frequency.exponentialRampToValueAtTime(turningOn ? 520 : 380, now + 0.032);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    // Secondary mechanical latch snap 18ms later
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(turningOn ? 3200 : 2400, now + 0.018);
    osc2.frequency.exponentialRampToValueAtTime(900, now + 0.042);
    gain2.gain.setValueAtTime(0.07, now + 0.018);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc2.connect(gain2).connect(ctx.destination);
    osc2.start(now + 0.018);
    osc2.stop(now + 0.05);
  }

  /** Crisp tactile detent + subtle sleeve brush when sliding/selecting vinyl records 01–06 */
  playRecordSelect(index = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSelectAt < 48) return;
    this.lastSelectAt = nowMs;

    const now = ctx.currentTime;
    const step = Math.max(0, Math.min(5, index));

    // Soft tuned tactile tick (subtle progression across 01–06)
    const osc = ctx.createOscillator();
    const tickGain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 560 + step * 52;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.44, now + 0.026);
    tickGain.gain.setValueAtTime(0.068, now);
    tickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(tickGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);

    // Subtle matte sleeve brush
    const dur = 0.055;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450 + step * 90, now);
    filter.Q.setValueAtTime(1.8, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.026, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
  }

  /** Soft matte cardboard/paper brush when pulling vinyl sleeve */
  playPaperSlide() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = 0.14;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  /** Soft cushioned shelf settle thud */
  playShelfThud() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.075);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Delicate metallic titanium keychain clink */
  playMetalClink() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [2960, 4420, 6180];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.006);
      gain.gain.setValueAtTime(0.032 / (idx + 1), now + idx * 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.19 + idx * 0.02);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.006);
      osc.stop(now + 0.22);
    });
  }

  /** Brief subtle vinyl needle warmth on spin */
  playVinylSpin() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const duration = 0.28;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const crackle = Math.random() > 0.992 ? (Math.random() * 2 - 1) * 0.9 : (Math.random() * 2 - 1) * 0.08;
      data[i] = crackle * (1 - i / data.length);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(900, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  /** Delicate analog turntable stylus drop: subtle cartridge thump + brief vinyl groove warmth */
  playNeedleDrop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Soft low-mid cartridge touch thump
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(118, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.055);
    thumpGain.gain.setValueAtTime(0.095, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
    thump.connect(thumpGain).connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.07);

    // 2. Tiny crisp diamond-tip contact click
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(2450, now);
    click.frequency.exponentialRampToValueAtTime(860, now + 0.016);
    clickGain.gain.setValueAtTime(0.038, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.02);
    click.connect(clickGain).connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.024);

    // 3. Brief warm analog groove crackle shimmer
    const dur = 0.24;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.min(1, i / (data.length * 0.12)) * (1 - i / data.length);
      const pop = Math.random() > 0.991 ? (Math.random() * 2 - 1) * 0.85 : (Math.random() * 2 - 1) * 0.09;
      data[i] = pop * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now + 0.015);
    filter.Q.setValueAtTime(0.9, now + 0.015);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.048, now + 0.015);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.015 + dur);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now + 0.015);
  }
}

// Optional sound must never interrupt a gesture or prevent navigation timers.
export const soundEngine = new Proxy(new SoundEngine(), {
  get(engine, key) {
    const method = Reflect.get(engine, key);
    if (typeof method !== 'function') return method;
    return (...args: unknown[]) => {
      try { return Reflect.apply(method, engine, args); }
      catch (error) {
        engine.enabled = false;
        console.warn('Audio unavailable, continuing silently', error);
      }
    };
  }
});
