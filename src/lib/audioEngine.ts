/**
 * Pure Web Audio API synthesizer for Imaginophobbic.
 * Zero copyrighted audio files; zero thunder sound (lightning is visual-only).
 */

const STORAGE_MUTED = "imaginophobbic_audio_muted";
const STORAGE_VOLUME = "imaginophobbic_audio_volume";

class VolcanicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private volume = 0.65;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        this.muted = localStorage.getItem(STORAGE_MUTED) === "true";
        const savedVol = localStorage.getItem(STORAGE_VOLUME);
        if (savedVol !== null) {
          const parsed = Number(savedVol);
          if (!Number.isNaN(parsed)) {
            this.volume = Math.min(1, Math.max(0, parsed));
          }
        }
      } catch {
        // Ignore storage errors in private browsing
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem(STORAGE_MUTED, String(mute));
    } catch {
      // Ignore
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        mute ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.min(1, Math.max(0, vol));
    try {
      localStorage.setItem(STORAGE_VOLUME, String(this.volume));
    } catch {
      // Ignore
    }
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(
        this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  /**
   * Synthesized bankai-style power-up:
   * 1) Energy build-up (rising filtered sawtooth + harmonic shimmer)
   * 2) Sword draw (metallic high-Q bandpass sweep)
   * 3) Deep sub-bass hit
   * 4) Volcanic energy burst (warm filtered noise + chord)
   */
  public playPowerUpIntro(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // 1. Rising energy build-up (0.0s -> 0.85s)
    const riseOsc = ctx.createOscillator();
    const riseFilter = ctx.createBiquadFilter();
    const riseGain = ctx.createGain();
    riseOsc.type = "sawtooth";
    riseOsc.frequency.setValueAtTime(65, now);
    riseOsc.frequency.exponentialRampToValueAtTime(260, now + 0.85);

    riseFilter.type = "lowpass";
    riseFilter.frequency.setValueAtTime(180, now);
    riseFilter.frequency.exponentialRampToValueAtTime(2800, now + 0.85);
    riseFilter.Q.value = 5;

    riseGain.gain.setValueAtTime(0.001, now);
    riseGain.gain.exponentialRampToValueAtTime(0.32, now + 0.78);
    riseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);

    riseOsc.connect(riseFilter);
    riseFilter.connect(riseGain);
    riseGain.connect(this.masterGain);
    riseOsc.start(now);
    riseOsc.stop(now + 0.95);

    // 2. Metallic sword draw (0.35s -> 0.88s)
    const bufferSize = Math.floor(ctx.sampleRate * 0.55);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const drawNoise = ctx.createBufferSource();
    drawNoise.buffer = noiseBuffer;
    const metalFilter = ctx.createBiquadFilter();
    metalFilter.type = "bandpass";
    metalFilter.frequency.setValueAtTime(1400, now + 0.35);
    metalFilter.frequency.exponentialRampToValueAtTime(5200, now + 0.85);
    metalFilter.Q.value = 14;

    const drawGain = ctx.createGain();
    drawGain.gain.setValueAtTime(0.001, now + 0.35);
    drawGain.gain.exponentialRampToValueAtTime(0.38, now + 0.65);
    drawGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    drawNoise.connect(metalFilter);
    metalFilter.connect(drawGain);
    drawGain.connect(this.masterGain);
    drawNoise.start(now + 0.35);
    drawNoise.stop(now + 0.92);

    // 3. Sub-bass impact hit at 0.86s
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(135, now + 0.86);
    subOsc.frequency.exponentialRampToValueAtTime(34, now + 1.45);

    subGain.gain.setValueAtTime(0.001, now + 0.86);
    subGain.gain.linearRampToValueAtTime(0.75, now + 0.89);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.75);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now + 0.86);
    subOsc.stop(now + 1.8);

    // 4. Volcanic energy burst + fifth harmonic shimmer (0.86s -> 2.1s)
    const burstSize = Math.floor(ctx.sampleRate * 1.1);
    const burstBuffer = ctx.createBuffer(1, burstSize, ctx.sampleRate);
    const bData = burstBuffer.getChannelData(0);
    for (let i = 0; i < burstSize; i++) {
      bData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.32));
    }

    const burstSrc = ctx.createBufferSource();
    burstSrc.buffer = burstBuffer;
    const burstFilter = ctx.createBiquadFilter();
    burstFilter.type = "lowpass";
    burstFilter.frequency.setValueAtTime(2400, now + 0.86);
    burstFilter.frequency.exponentialRampToValueAtTime(220, now + 1.9);

    const burstGain = ctx.createGain();
    burstGain.gain.setValueAtTime(0.45, now + 0.86);
    burstGain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);

    burstSrc.connect(burstFilter);
    burstFilter.connect(burstGain);
    burstGain.connect(this.masterGain);
    burstSrc.start(now + 0.86);

    [110, 165, 220].forEach((freq) => {
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = "triangle";
      pad.frequency.setValueAtTime(freq, now + 0.88);
      padGain.gain.setValueAtTime(0.001, now + 0.88);
      padGain.gain.linearRampToValueAtTime(0.11, now + 0.96);
      padGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      pad.connect(padGain);
      padGain.connect(this.masterGain!);
      pad.start(now + 0.88);
      pad.stop(now + 2.15);
    });
  }

  /** Subtle UI click chime (no thunder sound) */
  public playUiPulse(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

export const audioEngine = new VolcanicAudioEngine();
