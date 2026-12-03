"use client";

import { Headphones, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MaqamSlug } from "@/content/maqamat";
import { claimAudioFocus, onAudioFocusLost } from "@/lib/audio/audio-focus";
import { cn } from "@/lib/cn";
import { audioSamplePath, hasAudioSample, type SampleKind } from "@/lib/media";

interface DualTrackPlayerProps {
  slug: MaqamSlug;
  maqamName: string;
}

const TRACKS: Array<{ kind: SampleKind; title: string; subtitle: string; arabic: string }> = [
  { kind: "tilawah", title: "Tilāwah", subtitle: "Master sample of Quranic recitation", arabic: "تلاوة" },
  { kind: "adhan", title: "Adhān", subtitle: "Master sample of the call to prayer", arabic: "أذان" },
];

const FOCUS_ID = "master-samples";
const BAR_COUNT = 56;

/** Deterministic, decorative waveform silhouette for each recording. */
function waveformFor(seed: string): number[] {
  let hash = 2166136261;
  for (const char of seed) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0 || 1;
  return Array.from({ length: BAR_COUNT }, (_, index) => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    const random = (state % 1000) / 1000;
    const envelope = Math.sin((Math.PI * (index + 0.5)) / BAR_COUNT);
    return 0.16 + 0.84 * (0.35 + 0.65 * random) * (0.45 + 0.55 * envelope);
  });
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}

/** Tilāwah & Adhān master-sample player for the selected maqām. */
export function DualTrackPlayer({ slug, maqamName }: DualTrackPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [kind, setKind] = useState<SampleKind>("tilawah");
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  const key = `${slug}-${kind}`;
  const available = hasAudioSample(slug, kind) && !failed[key];
  const src = audioSamplePath(slug, kind);
  const bars = useMemo(() => waveformFor(key), [key]);
  const progress = duration > 0 ? current / duration : 0;
  const track = TRACKS.find((item) => item.kind === kind) ?? TRACKS[0];

  // A new maqām or track resets the transport.
  useEffect(() => {
    audioRef.current?.pause();
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
  }, [key]);

  // Yield to the Tone Lab when it starts sounding.
  useEffect(() => onAudioFocusLost(FOCUS_ID, () => audioRef.current?.pause()), []);

  const markFailed = () => setFailed((previous) => ({ ...previous, [key]: true }));

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio || !available) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    claimAudioFocus(FOCUS_ID);
    try {
      await audio.play();
    } catch {
      markFailed();
    }
  };

  return (
    <section aria-labelledby="master-samples-title" className="flex flex-col bg-heritage text-ivory ring-1 ring-gold/25">
      <div className="border-b border-gold/15 p-6 sm:p-8">
        <p className="eyebrow flex items-center gap-2 text-gold-soft">
          <Headphones aria-hidden className="size-3.5" />
          Dual Audio Engine
        </p>
        <h3 id="master-samples-title" className="mt-3 font-display text-3xl font-semibold">
          Master Samples
        </h3>
        <p className="mt-1.5 text-sm text-ivory/60">{maqamName} as performed in Tilāwah and in the Adhān.</p>

        <div role="tablist" aria-label="Recording" className="mt-6 grid grid-cols-2 gap-px bg-gold/20 ring-1 ring-gold/20">
          {TRACKS.map((item) => {
            const selected = item.kind === kind;
            return (
              <button
                key={item.kind}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setKind(item.kind)}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
                  selected ? "bg-gold text-forest" : "bg-heritage text-ivory/70 hover:text-gold-soft",
                )}
              >
                <span className="font-display text-lg font-semibold">{item.title}</span>
                <span lang="ar" className="font-arabic text-lg">
                  {item.arabic}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={toggle}
            disabled={!available}
            aria-label={playing ? `Pause the ${track.title} sample` : `Play the ${track.title} sample`}
            className="grid size-16 shrink-0 place-items-center rounded-full bg-gold text-forest shadow-[0_14px_30px_-14px_rgba(212,175,55,0.8)] ring-4 ring-gold/20 transition-colors hover:bg-gold-soft disabled:bg-ivory/10 disabled:text-ivory/30 disabled:shadow-none disabled:ring-ivory/5"
          >
            {playing ? <Pause aria-hidden className="size-6" /> : <Play aria-hidden className="ml-0.5 size-6" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl">
              {maqamName} · {track.title}
            </p>
            <p className="truncate text-[12px] text-ivory/50">{track.subtitle}</p>
          </div>
        </div>

        <div className="relative mt-6 h-16 rounded-[2px] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-gold">
          <div aria-hidden className="flex h-full items-center gap-[2px]">
            {bars.map((height, index) => (
              <span
                key={index}
                className={cn(
                  "flex-1 rounded-full transition-colors duration-200",
                  !available ? "bg-ivory/10" : index / BAR_COUNT < progress ? "bg-gold" : "bg-ivory/25",
                )}
                style={{ height: `${Math.round(height * 100)}%` }}
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.01}
            value={current}
            disabled={!available || duration === 0}
            aria-label={`Seek within the ${track.title} sample`}
            onChange={(event) => {
              const audio = audioRef.current;
              const next = Number(event.target.value);
              if (audio) audio.currentTime = next;
              setCurrent(next);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] tabular-nums text-ivory/50">
          <span>{formatTime(current)}</span>
          <span>{duration > 0 ? formatTime(duration) : "--:--"}</span>
        </div>

        {!available && (
          <div className="mt-6 border-l border-gold/50 pl-4">
            <p className="text-sm text-ivory/80">The Academy’s master recording is in preparation.</p>
            <p className="mt-1 text-[12.5px] leading-5 text-ivory/50">
              The {maqamName} {track.title} sample will appear here. Meanwhile, the Tone Lab above renders the
              maqām’s reference root and scale live.
            </p>
            {process.env.NODE_ENV !== "production" && (
              <p className="mt-2 font-mono text-[11px] text-gold-soft/60">Expected file: public{src}</p>
            )}
          </div>
        )}

        <audio
          ref={audioRef}
          src={available ? src : undefined}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setCurrent(0);
          }}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onError={() => {
            if (available) markFailed();
          }}
        />
      </div>
    </section>
  );
}
