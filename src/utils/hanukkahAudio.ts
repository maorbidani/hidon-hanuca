// Continuous Hanukkah Melody Synthesizer + Quiz SFX using Web Audio API
// Plays an authentic 4-song Hanukkah medley seamlessly throughout the quiz.

type NoteEvent = {
  freq: number; // 0 = rest
  beats: number;
  bassFreq?: number;
};

interface HanukkahTrack {
  id: string;
  title: string;
  bpm: number;
  notes: NoteEvent[];
}

// Note frequency helpers (equal temperament, A4 = 440Hz)
const N = {
  R: 0,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

const HANUKKAH_MEDLEY: HanukkahTrack[] = [
  {
    id: 'maoz-tzur',
    title: 'מעוז צור ישועתי',
    bpm: 112,
    notes: [
      // Ma'oz Tzur Yeshuati (C major)
      { freq: N.C4, beats: 1, bassFreq: N.C3 },
      { freq: N.G3, beats: 0.5 },
      { freq: N.C4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.C4, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 2, bassFreq: N.G3 },

      { freq: N.C5, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.C4, beats: 2, bassFreq: N.C3 },
      { freq: N.R, beats: 0.5 },

      // Repeat A
      { freq: N.C4, beats: 1, bassFreq: N.C3 },
      { freq: N.G3, beats: 0.5 },
      { freq: N.C4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.C4, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 2, bassFreq: N.G3 },

      { freq: N.C5, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.C4, beats: 2.5, bassFreq: N.C3 },

      // B section: Tikon Beit Tefilati
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.G4, beats: 1 },
      { freq: N.A4, beats: 1, bassFreq: N.F3 },
      { freq: N.G4, beats: 1 },
      { freq: N.F4, beats: 1, bassFreq: N.D3 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 2, bassFreq: N.G3 },

      { freq: N.G4, beats: 1, bassFreq: N.C3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.B4, beats: 0.5 },
      { freq: N.C5, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 1 },
      { freq: N.A4, beats: 1, bassFreq: N.F3 },
      { freq: N.G4, beats: 1, bassFreq: N.C3 },
      { freq: N.F4, beats: 1, bassFreq: N.G3 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 1, bassFreq: N.G3 },
      { freq: N.C4, beats: 2, bassFreq: N.C3 },
    ],
  },
  {
    id: 'yemei-hachanukah',
    title: 'ימי החנוכה',
    bpm: 132,
    notes: [
      // Oh Chanukah / Yemei HaChanukah (D minor)
      { freq: N.D4, beats: 0.5, bassFreq: N.D3 },
      { freq: N.A4, beats: 1 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.A4, beats: 1, bassFreq: N.A3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.E4, beats: 1, bassFreq: N.A3 },
      { freq: N.D4, beats: 1, bassFreq: N.D3 },

      { freq: N.D4, beats: 0.5, bassFreq: N.D3 },
      { freq: N.A4, beats: 1 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.A4, beats: 1, bassFreq: N.A3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.E4, beats: 2, bassFreq: N.A3 },

      { freq: N.E4, beats: 0.5, bassFreq: N.A3 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.Bb4, beats: 1, bassFreq: N.Bb3 },
      { freq: N.A4, beats: 1, bassFreq: N.A3 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.E4, beats: 1, bassFreq: N.A3 },
      { freq: N.D4, beats: 2, bassFreq: N.D3 },

      // Chorus: B'leilot b'leilot...
      { freq: N.A4, beats: 1, bassFreq: N.D3 },
      { freq: N.D5, beats: 1 },
      { freq: N.D5, beats: 1, bassFreq: N.G3 },
      { freq: N.C5, beats: 0.5 },
      { freq: N.Bb4, beats: 0.5 },
      { freq: N.A4, beats: 1.5, bassFreq: N.A3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.E4, beats: 1, bassFreq: N.A3 },
      { freq: N.D4, beats: 2, bassFreq: N.D3 },
    ],
  },
  {
    id: 'sevivon',
    title: 'סביבון סוב סוב סוב',
    bpm: 126,
    notes: [
      // Sevivon Sov Sov Sov (D minor)
      { freq: N.D4, beats: 0.5, bassFreq: N.D3 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.A4, beats: 1, bassFreq: N.D3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.G3 },
      { freq: N.E4, beats: 1, bassFreq: N.A3 },

      { freq: N.D4, beats: 0.5, bassFreq: N.D3 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.A4, beats: 1, bassFreq: N.D3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.G3 },
      { freq: N.D4, beats: 1, bassFreq: N.D3 },

      // Chanukah hu chag tov
      { freq: N.A4, beats: 1, bassFreq: N.A3 },
      { freq: N.Bb4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.G4, beats: 1, bassFreq: N.G3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.E4, beats: 1, bassFreq: N.A3 },

      { freq: N.D4, beats: 0.5, bassFreq: N.D3 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.A4, beats: 1, bassFreq: N.D3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.E4, beats: 1, bassFreq: N.A3 },
      { freq: N.D4, beats: 2, bassFreq: N.D3 },
    ],
  },
  {
    id: 'banu-choshech',
    title: 'באנו חושך לגרש',
    bpm: 124,
    notes: [
      // Banu Choshech Legaresh (F major / D minor feel)
      { freq: N.C5, beats: 1, bassFreq: N.F3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.C5, beats: 0.5 },
      { freq: N.Bb4, beats: 1, bassFreq: N.Bb3 },
      { freq: N.G4, beats: 1 },
      { freq: N.A4, beats: 1, bassFreq: N.F3 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.A4, beats: 2, bassFreq: N.F3 },

      { freq: N.C5, beats: 1, bassFreq: N.F3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.C5, beats: 0.5 },
      { freq: N.Bb4, beats: 1, bassFreq: N.Bb3 },
      { freq: N.G4, beats: 1 },
      { freq: N.A4, beats: 0.5, bassFreq: N.C3 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.F4, beats: 2, bassFreq: N.F3 },

      // Sura choshech!
      { freq: N.F4, beats: 1, bassFreq: N.F3 },
      { freq: N.A4, beats: 1 },
      { freq: N.C5, beats: 1.5, bassFreq: N.F3 },
      { freq: N.Bb4, beats: 0.5 },
      { freq: N.A4, beats: 1, bassFreq: N.C3 },
      { freq: N.G4, beats: 1 },
      { freq: N.F4, beats: 2, bassFreq: N.F3 },
    ],
  },
];

type MusicListener = (state: { isPlaying: boolean; trackTitle: string; volume: number }) => void;

class HanukkahAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private isPlaying = false;
  private volume = 0.45;
  private trackIndex = 0;
  private noteIndex = 0;
  private schedulerTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<MusicListener>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.volume;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public subscribe(listener: MusicListener): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStatus() {
    return {
      isPlaying: this.isPlaying,
      trackTitle: HANUKKAH_MEDLEY[this.trackIndex]?.title ?? 'מעוז צור ישועתי',
      volume: this.volume,
    };
  }

  private notify() {
    const status = this.getStatus();
    for (const listener of this.listeners) {
      listener(status);
    }
  }

  public startMusic() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.notify();
    this.scheduleNextNote();
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.notify();
  }

  public toggleMusic() {
    if (this.isPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % HANUKKAH_MEDLEY.length;
    this.noteIndex = 0;
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.notify();
    if (this.isPlaying) {
      this.scheduleNextNote();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
    this.notify();
  }

  private scheduleNextNote() {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const track = HANUKKAH_MEDLEY[this.trackIndex];
    const event = track.notes[this.noteIndex];
    const beatMs = (60 / track.bpm) * 1000;
    const durationSec = (event.beats * beatMs) / 1000;
    const now = ctx.currentTime;

    if (event.freq > 0) {
      this.playMelodyVoice(ctx, this.musicGain, event.freq, now, durationSec);
    }
    if (event.bassFreq && event.bassFreq > 0) {
      this.playBassVoice(ctx, this.musicGain, event.bassFreq, now, Math.min(0.65, durationSec * 1.4));
    }

    this.noteIndex += 1;
    if (this.noteIndex >= track.notes.length) {
      this.noteIndex = 0;
      this.trackIndex = (this.trackIndex + 1) % HANUKKAH_MEDLEY.length;
      this.notify();
    }

    this.schedulerTimer = setTimeout(() => {
      this.scheduleNextNote();
    }, event.beats * beatMs);
  }

  private playMelodyVoice(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number
  ) {
    // Warm music-box / celesta blend (triangle + soft sine harmonic)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, startTime);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(0.24, startTime + 0.018);
    noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(0.14, duration * 0.95));

    osc1.connect(noteGain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(noteGain);
    noteGain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    const stopTime = startTime + Math.max(0.16, duration);
    osc1.stop(stopTime);
    osc2.stop(stopTime);
  }

  private playBassVoice(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // --- Quiz Sound Effects ---
  public playTick(urgent = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(urgent ? 980 : 720, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playLockIn() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.18, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.15);
    });
  }

  public playCorrect() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.22, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.26);
    });
  }

  public playWrong() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [293.66, 233.08].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.11, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.24);
    });
  }

  public playPodiumFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const fanfare = [
      { freq: 523.25, delay: 0, dur: 0.14 },
      { freq: 659.25, delay: 0.13, dur: 0.14 },
      { freq: 783.99, delay: 0.26, dur: 0.14 },
      { freq: 1046.5, delay: 0.4, dur: 0.55 },
    ];
    fanfare.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      gain.gain.setValueAtTime(0.25, now + n.delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.delay + n.dur);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.02);
    });
  }
}

export const hanukkahAudio = new HanukkahAudioEngine();
