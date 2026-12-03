"use client";

import { AudioLines, Minus, Play, Plus, RotateCcw, Square, Volume2, Waves } from "lucide-react";
import { useState } from "react";
import { StarLattice } from "@/components/brand/StarLattice";
import { IntervalRibbon } from "@/components/maqam/IntervalRibbon";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Segmented } from "@/components/ui/Segmented";
import type { Maqam } from "@/content/maqamat";
import {
  buildJinsSequence,
  buildReferenceSequence,
  REGISTERS,
  TEMPI,
  TEMPO_KEYS,
  type Register,
  type TempoKey,
} from "@/lib/audio/sequences";
import type { ToneEngine, ToneEngineSnapshot } from "@/lib/audio/tone-engine";
import { cn } from "@/lib/cn";
import { formatHz, midiToHz, midiToNoteName, toRoman } from "@/lib/music";

interface ToneLabProps {
  maqam: Maqam;
  rootMidi: number;
  register: Register;
  onRegisterChange: (register: Register) => void;
  transpose: number;
  onTransposeChange: (transpose: number) => void;
  tempo: TempoKey;
  onTempoChange: (tempo: TempoKey) => void;
  engine: ToneEngine;
  state: ToneEngineSnapshot;
}

const PHASE_LABEL = {
  qarar: "Holding the Qarār",
  ascending: "Ascending",
  descending: "Descending",
  jins: "Lower jins",
  degree: "Single degree",
} as const;

/** The Web Audio Modal Tone Synthesizer panel. */
export function ToneLab({
  maqam,
  rootMidi,
  register,
  onRegisterChange,
  transpose,
  onTransposeChange,
  tempo,
  onTempoChange,
  engine,
  state,
}: ToneLabProps) {
  const [volume, setVolume] = useState(() => Math.round(engine.getVolume() * 100));
  const { supported, playing, droneOn, activeDegree, activePhase } = state;
  const step = TEMPI[tempo].step;

  const togglePlayback = () => {
    if (playing) engine.stopAll();
    else engine.playSequence(buildReferenceSequence(maqam, rootMidi, step));
  };

  const toggleDrone = () => {
    if (droneOn) engine.stopDrone();
    else engine.startDrone(rootMidi);
  };

  const sounding =
    activeDegree !== null && activePhase
      ? (() => {
          const midi = rootMidi + maqam.ascending[activeDegree].offset;
          return `${PHASE_LABEL[activePhase]} · degree ${toRoman(activeDegree + 1)} · ${maqam.ascending[activeDegree].note} · ${formatHz(midiToHz(midi))}`;
        })()
      : droneOn
        ? `Sustaining the Qarār, ${midiToNoteName(rootMidi)} · ${formatHz(midiToHz(rootMidi))}`
        : "Ready. Select a control, or any degree on the ribbon.";

  return (
    <section aria-labelledby="tone-lab-title" className="relative overflow-hidden bg-forest text-ivory ring-1 ring-gold/25">
      <StarLattice id="tone-lab-lattice" opacity={0.05} />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" />

      <div className="relative p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-gold-soft">Tone Lab · Web Audio Modal Synthesizer</p>
            <h3 id="tone-lab-title" className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
              {maqam.name}: reference root & scale
            </h3>
            <p className="mt-2 text-sm text-ivory/60">
              Sounding Qarār <span className="font-semibold text-gold-soft">{midiToNoteName(rootMidi)}</span> ·{" "}
              {formatHz(midiToHz(rootMidi))} · synthesized live, no recordings required
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] ring-1",
              playing || droneOn ? "text-gold-soft ring-gold/50" : "text-ivory/50 ring-ivory/15",
            )}
          >
            <span
              aria-hidden
              className={cn("size-1.5 rounded-full", playing || droneOn ? "animate-pulse bg-gold" : "bg-ivory/30")}
            />
            {playing ? "Sounding" : droneOn ? "Drone" : "Ready"}
          </span>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={togglePlayback} disabled={!supported} className={buttonClasses("gold", "md")}>
            {playing ? <Square aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
            {playing ? "Stop" : "Play Reference Root & Scale"}
          </button>
          <button
            type="button"
            onClick={toggleDrone}
            disabled={!supported}
            aria-pressed={droneOn}
            className={buttonClasses(droneOn ? "gold" : "outline-light", "md")}
          >
            <AudioLines aria-hidden className="size-4" />
            {droneOn ? "Release the Qarār" : "Sustain the Qarār"}
          </button>
          <button
            type="button"
            onClick={() => engine.playSequence(buildJinsSequence(maqam, rootMidi, step))}
            disabled={!supported}
            className={buttonClasses("outline-light", "md")}
          >
            <Waves aria-hidden className="size-4" />
            Hear the Lower Jins
          </button>
        </div>

        <IntervalRibbon
          className="mt-10"
          maqam={maqam}
          activeDegree={activeDegree}
          onDegreeSelect={(index) => engine.playNote(rootMidi + maqam.ascending[index].offset, 1.4, index)}
        />

        <p className="mt-3 min-h-5 text-center text-[12px] text-gold-soft/85" aria-live="polite">
          {supported ? sounding : "This browser does not support the Web Audio API required for live reference tones."}
        </p>

        <div className="mt-8 grid gap-6 border-t border-gold/15 pt-8 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <p className="eyebrow mb-3 text-[10px] text-gold-soft/70">Register</p>
            <Segmented
              label="Register"
              value={register}
              onChange={onRegisterChange}
              options={(Object.keys(REGISTERS) as Register[]).map((key) => ({
                value: key,
                label: REGISTERS[key].label,
                hint: REGISTERS[key].description,
              }))}
            />
          </div>

          <div>
            <p className="eyebrow mb-3 text-[10px] text-gold-soft/70">Transpose</p>
            <div className="flex items-center gap-2 rounded-[2px] p-1 ring-1 ring-inset ring-gold/30">
              <button
                type="button"
                aria-label="Transpose down a semitone"
                onClick={() => onTransposeChange(Math.max(-6, transpose - 1))}
                disabled={transpose <= -6}
                className="grid size-8 place-items-center text-ivory/70 transition-colors hover:text-gold-soft disabled:opacity-30"
              >
                <Minus aria-hidden className="size-4" />
              </button>
              <output aria-live="polite" className="flex-1 text-center text-[13px] font-semibold tabular-nums text-ivory">
                {transpose > 0 ? `+${transpose}` : transpose} st
              </output>
              <button
                type="button"
                aria-label="Transpose up a semitone"
                onClick={() => onTransposeChange(Math.min(6, transpose + 1))}
                disabled={transpose >= 6}
                className="grid size-8 place-items-center text-ivory/70 transition-colors hover:text-gold-soft disabled:opacity-30"
              >
                <Plus aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Reset transposition"
                onClick={() => onTransposeChange(0)}
                disabled={transpose === 0}
                className="grid size-8 place-items-center text-ivory/50 transition-colors hover:text-gold-soft disabled:opacity-30"
              >
                <RotateCcw aria-hidden className="size-3.5" />
              </button>
            </div>
          </div>

          <div>
            <p className="eyebrow mb-3 text-[10px] text-gold-soft/70">Tempo</p>
            <Segmented
              label="Tempo"
              value={tempo}
              onChange={onTempoChange}
              options={TEMPO_KEYS.map((key) => ({ value: key, label: TEMPI[key].label, hint: TEMPI[key].description }))}
            />
          </div>

          <div>
            <label htmlFor="tone-lab-volume" className="eyebrow mb-3 block text-[10px] text-gold-soft/70">
              Volume
            </label>
            <div className="flex h-10 items-center gap-3">
              <Volume2 aria-hidden className="size-4 text-gold-soft/80" />
              <input
                id="tone-lab-volume"
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setVolume(next);
                  engine.setVolume(next / 100);
                }}
                className="range-gold w-full"
              />
              <span className="w-9 text-right text-[12px] tabular-nums text-ivory/60">{volume}%</span>
            </div>
          </div>
        </div>

        <p className="mt-6 text-[11.5px] leading-5 text-ivory/45">
          Reference tones use 24-tone equal temperament. Headphones recommended; begin at a low volume. Qarār is the
          lower (chest) register; Jawāb sounds the same scale one octave higher.
        </p>
      </div>
    </section>
  );
}
