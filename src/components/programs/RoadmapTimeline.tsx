import type { RoadmapWeek } from "@/content/syllabi";
import { cn } from "@/lib/cn";

interface RoadmapTimelineProps {
  weeks: RoadmapWeek[];
  /** "full" shows objective, focus and deliverable; "compact" shows titles and deliverables only. */
  variant?: "full" | "compact";
  className?: string;
}

/** A six-week roadmap as a vertical timeline. */
export function RoadmapTimeline({ weeks, variant = "full", className }: RoadmapTimelineProps) {
  const compact = variant === "compact";

  return (
    <ol className={cn("relative", className)}>
      <span aria-hidden className="absolute bottom-4 left-[1.1rem] top-4 w-px bg-gold/40" />
      {weeks.map((week, index) => (
        <li key={week.title} className={cn("relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4", index > 0 && (compact ? "mt-4" : "mt-7"))}>
          <span className="relative z-10 grid size-9 place-items-center rounded-full bg-white font-display text-[15px] font-semibold text-heritage ring-1 ring-gold/60">
            {index + 1}
          </span>
          <div className="min-w-0 pt-1">
            <p className="eyebrow text-[10px] text-gold-ink">Week {index + 1}</p>
            <p className={cn("mt-1 font-display font-semibold leading-snug text-heritage", compact ? "text-lg" : "text-xl")}>
              {week.title}
            </p>
            {!compact && <p className="mt-1.5 text-[0.9rem] leading-6 text-ink-muted">{week.objective}</p>}
            {!compact && (
              <p className="mt-2 text-[12.5px] leading-5 text-ink-muted">
                <span className="font-semibold text-heritage">Focus: </span>
                {week.focus}
              </p>
            )}
            <p className="mt-1 text-[12.5px] leading-5 text-ink-muted">
              <span className="font-semibold text-heritage">Deliverable: </span>
              {week.deliverable}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
