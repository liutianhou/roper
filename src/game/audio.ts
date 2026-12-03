import { SoundEvent } from './types';

class RoperAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playTone(opts: {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    type: OscillatorType;
    gain: number;
    delay?: number;
  }): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + (opts.delay ?? 0);
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freqStart, now);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.freqEnd), now + opts.duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(opts.gain, now + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + opts.duration + 0.02);
  }

  public play(event: SoundEvent): void {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const jitter = 0.94 + Math.random() * 0.12;

    switch (event.type) {
      case 'jump':
        this.playTone({
          freqStart: 270 * jitter,
          freqEnd: 540 * jitter,
          duration: 0.11,
          type: 'triangle',
          gain: 0.14,
        });
        break;
      case 'land':
        this.playTone({
          freqStart: 135 * jitter,
          freqEnd: 72,
          duration: 0.07,
          type: 'sine',
          gain: 0.1,
        });
        break;
      case 'turn':
        this.playTone({
          freqStart: 210 * jitter,
          freqEnd: 165,
          duration: 0.055,
          type: 'triangle',
          gain: 0.08,
        });
        break;
      case 'hook':
        this.playTone({
          freqStart: 420 * jitter,
          freqEnd: 680 * jitter,
          duration: 0.09,
          type: 'sine',
          gain: 0.14,
        });
        this.playTone({
          freqStart: 880,
          freqEnd: 620,
          duration: 0.05,
          type: 'triangle',
          gain: 0.06,
          delay: 0.015,
        });
        break;
      case 'release':
        this.playTone({
          freqStart: 490 * jitter,
          freqEnd: 330,
          duration: 0.08,
          type: 'sine',
          gain: 0.09,
        });
        break;
      case 'coin': {
        const semitoneStep = Math.min(event.combo - 1, 8);
        const base = 660 * Math.pow(2, semitoneStep / 12);
        this.playTone({
          freqStart: base,
          freqEnd: base * 1.25,
          duration: 0.12,
          type: 'sine',
          gain: 0.15,
        });
        this.playTone({
          freqStart: base * 1.5,
          duration: 0.16,
          type: 'triangle',
          gain: 0.08,
          delay: 0.045,
        });
        break;
      }
      case 'bounce':
        this.playTone({
          freqStart: 220,
          freqEnd: 740,
          duration: 0.18,
          type: 'triangle',
          gain: 0.17,
        });
        break;
      case 'crumble':
        this.playTone({
          freqStart: 180,
          freqEnd: 68,
          duration: 0.14,
          type: 'sawtooth',
          gain: 0.09,
        });
        break;
      case 'death':
        this.playTone({
          freqStart: 260,
          freqEnd: 74,
          duration: 0.26,
          type: 'sawtooth',
          gain: 0.15,
        });
        this.playTone({
          freqStart: 150,
          freqEnd: 52,
          duration: 0.28,
          type: 'triangle',
          gain: 0.14,
          delay: 0.04,
        });
        break;
      case 'victory': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          this.playTone({
            freqStart: n,
            duration: idx === notes.length - 1 ? 0.34 : 0.15,
            type: 'triangle',
            gain: 0.14,
            delay: idx * 0.075,
          });
        });
        break;
      }
    }
  }
}

export const audioEngine = new RoperAudioEngine();
