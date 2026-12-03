"use client";

import { cn } from "@/lib/cn";
import { toRoman } from "@/lib/music";
import { descendingOf, isMicrotonal, stepCents, type Maqam } from "@/content/maqamat";

interface IntervalRibbonProps {
  maqam: Maqam;
  activeDegree: number | null;
  /** When provided, each degree becomes a button that plays it. */
  onDegreeSelect?: (index: number) => void;
  tone?: "dark" | "light";
  className?: string;
}

const percent = (offset: number) => `${(offset / 12) * 100}%`;

/**
 * The scale drawn to true proportion across one octave (1200 cents):
 * quarter-tones, augmented seconds and Ṣabā's unreached octave are all
 * visible at a glance, with the two ajnās bracketed above.
 */
export function IntervalRibbon({ maqam, activeDegree, onDegreeSelect, tone = "dark", className }: IntervalRibbonProps) {
  const dark = tone === "dark";
  const notes = maqam.ascending;
  const descent = descendingOf(maqam);
  const top = notes.length - 1;
  const steps = stepCents(maqam);
  const lastOffset = notes[top].offset;

  return (
    <div className={cn("relative select-none px-4 sm:px-6", className)}>
      {/* Ajnās brackets: upper genus on the first row, lower genus beneath */}
      <div className="relative h-16" aria-hidden>
        {maqam.ajnas.map((jins, index) => {
          const left = (notes[jins.from].offset / 12) * 100;
          const right = (notes[jins.to].offset / 12) * 100;
          return (
            <div
              key={`${jins.name}-${index}`}
              className={cn("absolute flex flex-col items-center", index === 1 ? "top-0" : "top-8")}
              style={{ left: `${left}%`, width: `${right - left}%` }}
            >
              <span
                className={cn(
                  "whitespace-nowrap text-[9.5px] font-semibold uppercase tracking-[0.16em]",
                  dark ? "text-gold-soft/80" : "text-gold-ink",
                )}
              >
                <span className="hidden sm:inline">Jins </span>
                {jins.name}
                <span className="hidden font-normal normal-case tracking-normal opacity-70 sm:inline"> on {jins.root}</span>
              </span>
              <span className={cn("mt-1 h-1.5 w-full border-x border-t", dark ? "border-gold/50" : "border-gold/70")} />
            </div>
          );
        })}
      </div>

      {/* Degrees */}
      <div className="relative h-[5.5rem]">
        <span
          aria-hidden
          className={cn("absolute left-0 top-[27px] h-px", dark ? "bg-gold/45" : "bg-gold/60")}
          style={{ width: percent(lastOffset) }}
        />
        {lastOffset < 12 && (
          <>
            <span
              aria-hidden
              className={cn("absolute top-[27px] h-0 border-t border-dashed", dark ? "border-ivory/25" : "border-ink-muted/30")}
              style={{ left: percent(lastOffset), width: percent(12 - lastOffset) }}
            />
            <span
              aria-hidden
              className={cn(
                "absolute top-[20px] flex -translate-x-1/2 flex-col items-center text-[9px] uppercase tracking-[0.14em]",
                dark ? "text-ivory/40" : "text-ink-muted/60",
              )}
              style={{ left: "100%" }}
            >
              <span className={cn("h-3.5 w-px", dark ? "bg-ivory/30" : "bg-ink-muted/30")} />
              <span className="mt-6">Octave</span>
            </span>
          </>
        )}

        {notes.map((note, index) => {
          const active = activeDegree === index;
          const microtonal = isMicrotonal(note, maqam.qarar.midi);
          const descentNote = descent[top - index];
          const differs = descentNote !== undefined && descentNote.note !== note.note;
          const label = `Degree ${toRoman(index + 1)}: ${note.note}${differs ? `, ${descentNote.note} in descent` : ""}`;
          const body = (
            <>
              <span className={cn("text-[9px] font-semibold tracking-[0.12em]", dark ? "text-ivory/45" : "text-ink-muted/70")}>
                {toRoman(index + 1)}
              </span>
              <span className="mt-1.5 grid size-4 place-items-center">
                <span
                  className={cn(
                    "block rounded-full transition-all duration-300",
                    active
                      ? "size-4 bg-gold shadow-[0_0_0_6px_rgba(212,175,55,0.25)]"
                      : microtonal
                        ? "size-3 bg-gold-soft ring-2 ring-gold/30"
                        : dark
                          ? "size-3 bg-ivory ring-1 ring-gold/60"
                          : "size-3 bg-white ring-1 ring-gold",
                  )}
                />
              </span>
              <span
                className={cn(
                  "mt-2 whitespace-nowrap font-display text-[15px] leading-none transition-colors sm:text-[17px]",
                  active ? (dark ? "text-gold-soft" : "text-gold-ink") : dark ? "text-ivory" : "text-heritage",
                )}
              >
                {note.note}
              </span>
              {differs && (
                <span className={cn("mt-1 whitespace-nowrap text-[9.5px]", dark ? "text-gold-soft/70" : "text-gold-ink/80")}>
                  ↓ {descentNote.note}
                </span>
              )}
            </>
          );
          const position = { left: percent(note.offset) };
          const base = "absolute top-0 flex -translate-x-1/2 flex-col items-center";

          return onDegreeSelect ? (
            <button
              key={index}
              type="button"
              aria-label={`Play ${label}`}
              onClick={() => onDegreeSelect(index)}
              className={cn(base, "group rounded-[2px] px-1 pb-1 hover:[&>span:nth-child(2)>span]:scale-125")}
              style={position}
            >
              {body}
            </button>
          ) : (
            <div key={index} className={base} style={position} aria-label={label} role="img">
              {body}
            </div>
          );
        })}
      </div>

      {/* Step sizes */}
      <div className="relative h-5" aria-hidden>
        {steps.map((cents, index) => {
          const mid = (notes[index].offset + notes[index + 1].offset) / 2;
          const quarterTone = cents % 100 !== 0;
          return (
            <span
              key={index}
              className={cn(
                "absolute -translate-x-1/2 whitespace-nowrap text-[9.5px] tabular-nums tracking-[0.04em]",
                quarterTone ? (dark ? "text-gold-soft" : "text-gold-ink") : dark ? "text-ivory/45" : "text-ink-muted/70",
              )}
              style={{ left: percent(mid) }}
            >
              {cents}¢
            </span>
          );
        })}
      </div>
    </div>
  );
}
