const SOUND_PREF_KEY = 'vg_store_sound_v1';

class VaporGinnSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  constructor() {
    try {
      const saved = localStorage.getItem(SOUND_PREF_KEY);
      if (saved === 'false') {
        this.enabled = false;
      }
    } catch {
      // Default to enabled
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      localStorage.setItem(SOUND_PREF_KEY, String(next));
    } catch {
      // Ignore storage quota errors
    }
    if (next) {
      this.playTap();
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore resume errors prior to user gesture
      });
    }

    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    options?: {
      type?: OscillatorType;
      gain?: number;
      delaySec?: number;
      slideToFreq?: number;
    }
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + (options?.delaySec ?? 0);
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const peakGain = options?.gain ?? 0.045;

      osc.type = options?.type ?? 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (options?.slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, options.slideToFreq),
          now + durationSec
        );
      }

      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.012, durationSec * 0.25));
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.015);
    } catch {
      // Never surface audio synthesis failures to the UI
    }
  }

  public playTap(): void {
    this.playTone(620, 0.045, {
      type: 'triangle',
      gain: 0.032,
      slideToFreq: 480,
    });
  }

  public playSlide(): void {
    this.playTone(360, 0.09, {
      type: 'sine',
      gain: 0.035,
      slideToFreq: 540,
    });
  }

  public playModalOpen(): void {
    this.playTone(440, 0.08, { type: 'sine', gain: 0.035 });
    this.playTone(660, 0.12, { type: 'sine', gain: 0.035, delaySec: 0.045 });
  }

  public playModalClose(): void {
    this.playTone(500, 0.075, {
      type: 'sine',
      gain: 0.028,
      slideToFreq: 340,
    });
  }

  public playAddToCart(): void {
    this.playTone(523.25, 0.09, { type: 'triangle', gain: 0.04 });
    this.playTone(783.99, 0.14, { type: 'sine', gain: 0.045, delaySec: 0.06 });
  }

  public playSuccess(): void {
    this.playTone(523.25, 0.09, { type: 'sine', gain: 0.04 });
    this.playTone(659.25, 0.1, { type: 'sine', gain: 0.04, delaySec: 0.065 });
    this.playTone(987.77, 0.18, { type: 'sine', gain: 0.045, delaySec: 0.13 });
  }

  public playMessageSent(): void {
    this.playTone(587.33, 0.07, { type: 'sine', gain: 0.035, slideToFreq: 740 });
  }

  public playBootReveal(): void {
    this.playTone(220, 0.22, { type: 'sine', gain: 0.032 });
    this.playTone(329.63, 0.24, { type: 'sine', gain: 0.028, delaySec: 0.05 });
    this.playTone(659.25, 0.3, { type: 'triangle', gain: 0.025, delaySec: 0.11 });
  }
}

export const soundEngine = new VaporGinnSoundEngine();
