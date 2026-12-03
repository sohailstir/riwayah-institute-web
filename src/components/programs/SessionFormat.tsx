import { Reveal } from "@/components/motion/Reveal";
import { sessionTimeline } from "@/content/pedagogy";
import { cn } from "@/lib/cn";
import { toRoman } from "@/lib/music";

const SEGMENT_TONES = ["bg-heritage-soft", "bg-heritage", "bg-forest", "bg-gold-ink", "bg-gold"];

/** The anatomy of one executive session, drawn to scale. */
export function SessionFormat({ sessionMinutes }: { sessionMinutes: number }) {
  const timeline = sessionTimeline(sessionMinutes);

  return (
    <div>
      <Reveal>
        <div className="overflow-hidden ring-1 ring-hairline-gold">
          <div className="flex h-16" role="img" aria-label={`A ${sessionMinutes}-minute session in five parts`}>
            {timeline.map((segment, index) => (
              <div
                key={segment.key}
                className={cn(
                  "flex items-center justify-center border-r border-ivory/25 last:border-r-0",
                  SEGMENT_TONES[index],
                  index === SEGMENT_TONES.length - 1 ? "text-forest" : "text-ivory",
                )}
                style={{ width: `${((segment.end - segment.start) / sessionMinutes) * 100}%` }}
              >
                <span className="font-display text-lg">{toRoman(index + 1)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative mt-2 h-5 text-[11px] tabular-nums text-ink-muted" aria-hidden>
          {[...timeline.map((segment) => segment.start), sessionMinutes].map((minute, index, all) => (
            <span
              key={`${minute}-${index}`}
              className={cn(
                "absolute",
                index === 0 ? "left-0" : index === all.length - 1 ? "right-0" : "-translate-x-1/2",
              )}
              style={index === 0 || index === all.length - 1 ? undefined : { left: `${(minute / sessionMinutes) * 100}%` }}
            >
              {minute}′
            </span>
          ))}
        </div>
      </Reveal>

      <ol className="mt-10 grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2 lg:grid-cols-5">
        {timeline.map((segment, index) => (
          <Reveal key={segment.key} as="li" delay={index * 0.06} className="bg-white p-6">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-display text-2xl text-gold-ink">{toRoman(index + 1)}</span>
              <span className="text-[11.5px] font-semibold tabular-nums text-ink-muted">
                {segment.start}–{segment.end} min
              </span>
            </div>
            <p className="mt-4 font-display text-xl font-semibold text-heritage">
              {segment.term}{" "}
              <span lang="ar" className="font-arabic text-base font-normal text-gold-ink">
                {segment.arabic}
              </span>
            </p>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{segment.title}</p>
            <p className="mt-3 text-[0.88rem] leading-6 text-ink-muted">{segment.description}</p>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
