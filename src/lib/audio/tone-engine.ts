import { claimAudioFocus, onAudioFocusLost } from "@/lib/audio/audio-focus";
import { midiToHz } from "@/lib/music";

/**
 * Riwayah Modal Tone Synthesizer
 * ──────────────────────────────
 * A small Web Audio engine that renders warm, voice-like reference tones
 * for the maqāmāt directly in the browser, with no audio files required.
 *
 * Each note is an additive (Fourier) timbre: two slightly detuned
 * oscillators sharing a custom harmonic spectrum, softened by a low-pass
 * filter, given a gentle delayed vibrato and an ADSR envelope, then placed
 * in a synthetic hall (convolution reverb) before a soft limiter.
 */

export type SequencePhase = "qarar" | "ascending" | "descending" | "jins" | "degree";

export interface SequenceStep {
  /** Pitch as a (possibly quarter-tone) MIDI number. */
  midi: number;
  /** Seconds until the next step begins. */
  duration: number;
  /** Scale-degree index to highlight while this step sounds. */
  degree: number | null;
  phase: SequencePhase;
  /** How long the note rings relative to `duration` (legato > 1). Default 1.08. */
  sustain?: number;
  /** Loudness 0–1. Default 1. */
  velocity?: number;
}

export interface ToneEngineSnapshot {
  supported: boolean;
  playing: boolean;
  droneOn: boolean;
  activeDegree: number | null;
  activePhase: SequencePhase | null;
}

interface Voice {
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
  output: GainNode;
  isDrone: boolean;
}

type AudioContextConstructor = typeof AudioContext;

const FOCUS_ID = "tone-lab";
/** Sine-term amplitudes of the voice spectrum (index = harmonic number). */
const HARMONICS = [0, 1, 0.56, 0.34, 0.21, 0.13, 0.085, 0.055, 0.035, 0.022, 0.014];
const NOTE_PEAK = 0.2;
const DRONE_PEAK = 0.085;

function resolveAudioContext(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  const legacy = window as Window & { webkitAudioContext?: AudioContextConstructor };
  return window.AudioContext ?? legacy.webkitAudioContext ?? null;
}

/** Synthetic hall: exponentially decaying stereo noise with a short pre-delay. */
function createImpulse(ctx: BaseAudioContext, seconds: number, decay: number): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * seconds));
  const preDelay = Math.floor(rate * 0.018);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = preDelay; i < length; i++) {
      const t = (i - preDelay) / (length - preDelay);
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
    }
  }
  return impulse;
}

export class ToneEngine {
  private ctx: AudioContext | null = null;
  private input: GainNode | null = null;
  private master: GainNode | null = null;
  private wave: PeriodicWave | null = null;
  private voices = new Set<Voice>();
  private drone: Voice | null = null;
  private timers = new Set<number>();
  private listeners = new Set<() => void>();
  private releaseFocus: (() => void) | null = null;
  private volume = 0.75;
  private snapshot: ToneEngineSnapshot;

  constructor() {
    this.snapshot = {
      supported: typeof window === "undefined" ? true : resolveAudioContext() !== null,
      playing: false,
      droneOn: false,
      activeDegree: null,
      activePhase: null,
    };
  }

  /* ── External store (for React's useSyncExternalStore) ─────────────── */

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): ToneEngineSnapshot => this.snapshot;

  private emit(patch: Partial<ToneEngineSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  /* ── Audio graph ───────────────────────────────────────────────────── */

  /**
   * Returns the shared AudioContext, creating it on first use.
   * The first call must happen inside a user gesture (click / tap).
   */
  context(): AudioContext {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return this.ctx;
    }
    const Ctor = resolveAudioContext();
    if (!Ctor) throw new Error("The Web Audio API is not available in this browser.");

    const ctx = new Ctor({ latencyHint: "interactive" });
    const input = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.9;
    const reverb = ctx.createConvolver();
    reverb.buffer = createImpulse(ctx, 2.6, 3.2);
    const damping = ctx.createBiquadFilter();
    damping.type = "lowpass";
    damping.frequency.value = 3200;
    const wet = ctx.createGain();
    wet.gain.value = 0.24;
    const master = ctx.createGain();
    master.gain.value = this.volume;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 18;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.005;
    limiter.release.value = 0.2;

    input.connect(dry).connect(master);
    input.connect(reverb).connect(damping).connect(wet).connect(master);
    master.connect(limiter).connect(ctx.destination);

    const real = new Float32Array(HARMONICS.length);
    const imag = new Float32Array(HARMONICS);
    this.wave = ctx.createPeriodicWave(real, imag);
    this.ctx = ctx;
    this.input = input;
    this.master = master;
    this.releaseFocus = onAudioFocusLost(FOCUS_ID, () => this.stopAll());
    return ctx;
  }

  private spawn(hz: number, at: number, options: { peak: number; drone?: boolean }): Voice {
    const ctx = this.context();
    const input = this.input as GainNode;
    const wave = this.wave as PeriodicWave;
    const isDrone = options.drone === true;

    const output = ctx.createGain();
    output.gain.setValueAtTime(0.0001, at);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = Math.min(3600, hz * 6.5);
    filter.Q.value = 0.4;
    filter.connect(output);
    output.connect(input);

    const primary = ctx.createOscillator();
    primary.setPeriodicWave(wave);
    primary.frequency.value = hz;
    const chorus = ctx.createOscillator();
    chorus.setPeriodicWave(wave);
    chorus.frequency.value = hz;
    chorus.detune.value = 4.5;
    const chorusGain = ctx.createGain();
    chorusGain.gain.value = 0.42;
    primary.connect(filter);
    chorus.connect(chorusGain).connect(filter);

    // Delayed vibrato for a vocal quality (very slow and shallow on the drone).
    const lfo = ctx.createOscillator();
    lfo.frequency.value = isDrone ? 0.25 : 5.2;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(hz * (isDrone ? 0.0012 : 0.0026), at + (isDrone ? 1.5 : 0.4));
    lfo.connect(depth);
    depth.connect(primary.frequency);
    depth.connect(chorus.frequency);

    const sources: AudioScheduledSourceNode[] = [primary, chorus, lfo];
    const nodes: AudioNode[] = [output, filter, chorusGain, depth];

    if (isDrone) {
      // A soft sub-octave lends the drone depth.
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.value = hz / 2;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.5;
      sub.connect(subGain).connect(filter);
      sources.push(sub);
      nodes.push(subGain);
    }

    const attack = isDrone ? 0.9 : 0.045;
    output.gain.exponentialRampToValueAtTime(options.peak, at + attack);
    output.gain.setTargetAtTime(options.peak * 0.8, at + attack, 0.18);

    sources.forEach((source) => source.start(at));
    const voice: Voice = { sources, nodes, output, isDrone };
    primary.onended = () => this.dispose(voice);
    this.voices.add(voice);
    return voice;
  }

  /** Schedules a natural release at a future time. */
  private releaseAt(voice: Voice, at: number, release = 0.35): void {
    voice.output.gain.setTargetAtTime(0.0001, at, release / 4);
    const end = at + release + 0.05;
    voice.sources.forEach((source) => {
      try {
        source.stop(end);
      } catch {
        /* already stopped */
      }
    });
  }

  /** Fades a voice out immediately. */
  private silence(voice: Voice, fade: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = voice.output.gain;
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
    gain.linearRampToValueAtTime(0, now + fade);
    voice.sources.forEach((source) => {
      try {
        source.stop(now + fade + 0.02);
      } catch {
        /* already stopped */
      }
    });
  }

  private dispose(voice: Voice): void {
    if (!this.voices.delete(voice)) return;
    [...voice.sources, ...voice.nodes].forEach((node) => {
      try {
        node.disconnect();
      } catch {
        /* already disconnected */
      }
    });
    if (this.drone === voice) this.drone = null;
  }

  /** Runs `callback` when the audio clock reaches `at`. */
  private schedule(at: number, callback: () => void): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const latency = (ctx.outputLatency || ctx.baseLatency || 0) * 1000;
    const delay = Math.max(0, (at - ctx.currentTime) * 1000 + latency);
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      callback();
    }, delay);
    this.timers.add(id);
  }

  private clearTimers(): void {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers.clear();
  }

  private silenceMelody(): void {
    this.clearTimers();
    this.voices.forEach((voice) => {
      if (!voice.isDrone) this.silence(voice, 0.06);
    });
  }

  /* ── Public API ────────────────────────────────────────────────────── */

  /** Plays a scheduled sequence of notes, highlighting each degree as it sounds. */
  playSequence(steps: SequenceStep[]): void {
    const ctx = this.context();
    this.silenceMelody();
    claimAudioFocus(FOCUS_ID);

    let t = ctx.currentTime + 0.1;
    for (const step of steps) {
      const ring = step.duration * (step.sustain ?? 1.08);
      const voice = this.spawn(midiToHz(step.midi), t, { peak: NOTE_PEAK * (step.velocity ?? 1) });
      this.releaseAt(voice, t + ring);
      this.schedule(t, () => this.emit({ activeDegree: step.degree, activePhase: step.phase }));
      t += step.duration;
    }
    this.emit({ playing: true });
    this.schedule(t + 0.1, () => this.emit({ playing: false, activeDegree: null, activePhase: null }));
  }

  /** Plays a single pitch (e.g. when a degree on the interval ribbon is clicked). */
  playNote(midi: number, seconds = 1.2, degree: number | null = null): void {
    const ctx = this.context();
    this.silenceMelody();
    claimAudioFocus(FOCUS_ID);
    const at = ctx.currentTime + 0.02;
    const voice = this.spawn(midiToHz(midi), at, { peak: NOTE_PEAK * 1.1 });
    this.releaseAt(voice, at + seconds);
    this.emit({ playing: false, activeDegree: degree, activePhase: "degree" });
    this.schedule(at + seconds, () => {
      if (this.snapshot.activePhase === "degree") this.emit({ activeDegree: null, activePhase: null });
    });
  }

  /** Sustains the Qarār as a drone until stopped (or retunes an existing drone). */
  startDrone(midi: number): void {
    const ctx = this.context();
    claimAudioFocus(FOCUS_ID);
    if (this.drone) this.silence(this.drone, 0.4);
    this.drone = this.spawn(midiToHz(midi), ctx.currentTime + 0.02, { peak: DRONE_PEAK, drone: true });
    this.emit({ droneOn: true });
  }

  stopDrone(): void {
    if (this.drone) this.silence(this.drone, 0.6);
    this.drone = null;
    this.emit({ droneOn: false });
  }

  /** Stops everything, including the drone. */
  stopAll(): void {
    this.clearTimers();
    this.voices.forEach((voice) => this.silence(voice, 0.08));
    this.drone = null;
    this.emit({ playing: false, droneOn: false, activeDegree: null, activePhase: null });
  }

  setVolume(value: number): void {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
  }

  getVolume(): number {
    return this.volume;
  }

  /** Releases the AudioContext entirely (not normally needed). */
  async close(): Promise<void> {
    this.stopAll();
    this.releaseFocus?.();
    this.releaseFocus = null;
    if (this.ctx) await this.ctx.close();
    this.ctx = null;
    this.input = null;
    this.master = null;
    this.wave = null;
  }
}

let sharedEngine: ToneEngine | null = null;

/** One engine (and one AudioContext) per browser tab. */
export function getToneEngine(): ToneEngine {
  if (!sharedEngine) sharedEngine = new ToneEngine();
  return sharedEngine;
}
