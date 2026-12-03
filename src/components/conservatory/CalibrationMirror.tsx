"use client";

import { AudioLines, Mic, MicOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Segmented } from "@/components/ui/Segmented";
import { descendingOf, type Maqam } from "@/content/maqamat";
import { useToneEngine } from "@/hooks/useToneEngine";
import { detectPitch } from "@/lib/audio/pitch";
import { getToneEngine } from "@/lib/audio/tone-engine";
import { cn } from "@/lib/cn";
import { formatHz, hzToMidi, median, midiToHz, midiToNoteName, toRoman } from "@/lib/music";

interface CalibrationMirrorProps {
  maqam: Maqam;
  rootMidi: number;
}

type Status = "idle" | "requesting" | "listening" | "denied" | "unsupported" | "error";
type Target = "qarar" | "scale";

interface Reading {
  hz: number;
  cents: number;
  targetMidi: number;
  degreeLabel: string;
}

/** Finds the nearest target pitch (the Qarār, or any degree of the maqām, in any octave). */
function analyse(midi: number, hz: number, maqam: Maqam, rootMidi: number, target: Target): Reading {
  const offsets =
    target === "qarar"
      ? [0]
      : Array.from(new Set([...maqam.ascending, ...descendingOf(maqam)].map((note) => note.offset)));
  const relative = midi - rootMidi;
  let best = { offset: 0, octave: 0, distance: Number.POSITIVE_INFINITY };
  for (const offset of offsets) {
    for (let octave = -3; octave <= 3; octave++) {
      const distance = Math.abs(relative - (offset + 12 * octave));
      if (distance < best.distance) best = { offset, octave, distance };
    }
  }
  const targetMidi = rootMidi + best.offset + 12 * best.octave;
  const ascendingIndex = maqam.ascending.findIndex((note) => note.offset === best.offset);
  const degreeLabel =
    target === "qarar" || best.offset % 12 === 0
      ? "Qarār"
      : ascendingIndex >= 0
        ? `Degree ${toRoman(ascendingIndex + 1)}`
        : "Descending variant";
  return { hz, cents: (midi - targetMidi) * 100, targetMidi, degreeLabel };
}

/**
 * Calibration Mirror: sing the Qarār (or any degree) and read your intonation
 * in cents. Analysis happens locally with the YIN pitch algorithm.
 */
export function CalibrationMirror({ maqam, rootMidi }: CalibrationMirrorProps) {
  const { engine, droneOn, supported } = useToneEngine();
  const [status, setStatus] = useState<Status>("idle");
  const [target, setTarget] = useState<Target>("qarar");
  const [reading, setReading] = useState<Reading | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const frameRef = useRef<number>(0);
  const paramsRef = useRef({ maqam, rootMidi, target });

  useEffect(() => {
    paramsRef.current = { maqam, rootMidi, target };
  }, [maqam, rootMidi, target]);

  const teardown = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    nodesRef.current.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        /* already disconnected */
      }
    });
    nodesRef.current = [];
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => teardown, [teardown]);

  const stop = () => {
    teardown();
    setStatus("idle");
    setReading(null);
  };

  const start = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }
    // Create/resume the AudioContext while we are still inside the click gesture.
    let ctx: AudioContext;
    try {
      ctx = getToneEngine().context();
    } catch {
      setStatus("unsupported");
      return;
    }

    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      streamRef.current = stream;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      const sink = ctx.createGain();
      sink.gain.value = 0; // keeps the graph pulling without sending the voice to the speakers
      source.connect(analyser);
      analyser.connect(sink);
      sink.connect(ctx.destination);
      nodesRef.current = [source, analyser, sink];

      const buffer = new Float32Array(analyser.fftSize);
      const history: number[] = [];
      let lastFrame = 0;

      const loop = (now: number) => {
        frameRef.current = requestAnimationFrame(loop);
        if (now - lastFrame < 60) return;
        lastFrame = now;
        analyser.getFloatTimeDomainData(buffer);
        const estimate = detectPitch(buffer, ctx.sampleRate);
        if (!estimate || estimate.clarity < 0.8) {
          history.length = 0;
          setReading(null);
          return;
        }
        history.push(hzToMidi(estimate.hz));
        if (history.length > 5) history.shift();
        const smoothed = median(history);
        const params = paramsRef.current;
        setReading(analyse(smoothed, midiToHz(smoothed), params.maqam, params.rootMidi, params.target));
      };
      frameRef.current = requestAnimationFrame(loop);
      setStatus("listening");
    } catch (error) {
      teardown();
      const name = error instanceof DOMException ? error.name : "";
      setStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "error");
    }
  };

  const cents = reading ? Math.max(-50, Math.min(50, reading.cents)) : 0;
  const inTune = reading !== null && Math.abs(reading.cents) <= 10;
  const angle = (cents / 50) * 72;

  const message: Record<Status, string> = {
    idle: "Press “Begin listening”, then sing or hum a sustained note.",
    requesting: "Waiting for microphone permission…",
    listening: reading ? "" : "Listening… sing a steady, sustained note.",
    denied: "Microphone access was declined. Allow it in your browser’s site settings to use the Mirror.",
    unsupported: "This browser cannot provide microphone input here (a secure HTTPS connection is required).",
    error: "No microphone could be opened. Check that one is connected and not in use.",
  };

  return (
    <section aria-labelledby="mirror-title" className="flex flex-col bg-white ring-1 ring-hairline-gold">
      <div className="border-b border-hairline-gold p-6 sm:p-8">
        <p className="eyebrow flex items-center gap-2 text-gold-ink">
          <Mic aria-hidden className="size-3.5" />
          Ear & Voice Calibration
        </p>
        <h3 id="mirror-title" className="mt-3 font-display text-3xl font-semibold text-heritage">
          Calibration Mirror
        </h3>
        <p className="mt-1.5 text-sm text-ink-muted">
          Sing against the sustained Qarār and read your intonation in cents.
        </p>
        <Segmented
          tone="light"
          label="Calibration target"
          value={target}
          onChange={setTarget}
          className="mt-6"
          options={[
            { value: "qarar", label: "Match the Qarār" },
            { value: "scale", label: "Any degree" },
          ]}
        />
      </div>

      <div className="flex flex-1 flex-col items-center p-6 sm:p-8">
        {/* Gauge */}
        <svg viewBox="0 0 240 140" className="w-full max-w-xs" role="img" aria-label={reading ? `${Math.round(reading.cents)} cents from target` : "Tuning gauge"}>
          {/* Scale arc spans ±72° (±50¢); the gold zone marks ±10¢. */}
          <path d="M 34.4 92.2 A 90 90 0 0 1 205.6 92.2" fill="none" stroke="rgba(10,47,36,0.12)" strokeWidth="10" strokeLinecap="round" />
          <path d="M 97.62 32.83 A 90 90 0 0 1 142.38 32.83" fill="none" stroke="rgba(212,175,55,0.6)" strokeWidth="10" />

          {Array.from({ length: 11 }, (_, index) => {
            const tickAngle = ((index - 5) / 5) * 72;
            const radians = ((tickAngle - 90) * Math.PI) / 180;
            const inner = index % 5 === 0 ? 70 : 76;
            return (
              <line
                key={index}
                x1={120 + inner * Math.cos(radians)}
                y1={120 + inner * Math.sin(radians)}
                x2={120 + 82 * Math.cos(radians)}
                y2={120 + 82 * Math.sin(radians)}
                stroke="rgba(74,82,79,0.55)"
                strokeWidth={index % 5 === 0 ? 1.4 : 0.8}
              />
            );
          })}
          <text x="27" y="112" fontSize="9" fill="#4A524F" textAnchor="middle">
            −50¢
          </text>
          <text x="120" y="20" fontSize="9" fill="#4A524F" textAnchor="middle">
            0
          </text>
          <text x="213" y="112" fontSize="9" fill="#4A524F" textAnchor="middle">
            +50¢
          </text>
          <g
            style={{
              transform: `rotate(${angle}deg)`,
              transformOrigin: "120px 120px",
              transition: "transform 140ms ease-out",
            }}
          >
            <line x1="120" y1="120" x2="120" y2="44" stroke={inTune ? "#D4AF37" : "#0A2F24"} strokeWidth="2" strokeLinecap="round" />
          </g>
          <circle cx="120" cy="120" r="6" fill="#0A2F24" stroke="#D4AF37" strokeWidth="1.5" />
        </svg>

        <div className="mt-2 text-center" aria-live="polite">
          {reading ? (
            <>
              <p className={cn("font-display text-4xl font-semibold tabular-nums", inTune ? "text-gold-ink" : "text-heritage")}>
                {inTune ? "In tune" : `${reading.cents > 0 ? "+" : ""}${Math.round(reading.cents)}¢`}
              </p>
              <p className="mt-1 text-[13px] text-ink-muted">
                {reading.degreeLabel} · target {midiToNoteName(reading.targetMidi)} ({formatHz(midiToHz(reading.targetMidi))}) ·
                you {formatHz(reading.hz)}
              </p>
              {!inTune && (
                <p className="mt-1 text-[12px] text-ink-muted/80">{reading.cents > 0 ? "Slightly sharp: relax downward." : "Slightly flat: lift gently."}</p>
              )}
            </>
          ) : (
            <p className="min-h-[3.5rem] max-w-xs text-[13px] leading-5 text-ink-muted">{message[status]}</p>
          )}
        </div>

        <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
          {status === "listening" ? (
            <button type="button" onClick={stop} className={buttonClasses("primary", "md", "flex-1")}>
              <MicOff aria-hidden className="size-4" />
              Stop listening
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              disabled={status === "requesting"}
              className={buttonClasses("primary", "md", "flex-1")}
            >
              <Mic aria-hidden className="size-4" />
              Begin listening
            </button>
          )}
          <button
            type="button"
            onClick={() => (droneOn ? engine.stopDrone() : engine.startDrone(rootMidi))}
            disabled={!supported}
            aria-pressed={droneOn}
            className={buttonClasses("outline", "md", "flex-1")}
          >
            <AudioLines aria-hidden className="size-4" />
            {droneOn ? "Release Qarār" : "Sound the Qarār"}
          </button>
        </div>
        <p className="mt-5 text-center text-[11.5px] leading-5 text-ink-muted/80">
          Audio is analysed privately in your browser. Nothing is recorded or uploaded. Use headphones so the
          reference tone does not reach the microphone.
        </p>
      </div>
    </section>
  );
}
