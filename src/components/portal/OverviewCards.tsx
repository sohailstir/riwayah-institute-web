import Link from "next/link";
import { ArrowRight, CalendarClock, Video } from "lucide-react";
import type { ReactNode } from "react";
import { StarGlyph } from "@/components/brand/Ornaments";
import { LocalTime } from "@/components/lms/LocalTime";
import { StatusBadge } from "@/components/lms/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { institute } from "@/config/institute";
import { cn } from "@/lib/cn";
import type { CanvasRetainer, CanvasSession, CanvasWeek } from "@/lib/lms-types";

const panel = "bg-white p-6 ring-1 ring-hairline-gold sm:p-8";

export function NextSessionCard({ session, timeZone, policyCode }: { session: CanvasSession | undefined; timeZone: string; policyCode: string }) {
  return (
    <section aria-labelledby="next-session-title" className="relative overflow-hidden bg-heritage p-6 text-ivory ring-1 ring-gold/30 sm:p-8">
      <p className="eyebrow flex items-center gap-2 text-gold-soft">
        <CalendarClock aria-hidden className="size-3.5" />
        Next session
      </p>
      {session ? (
        <>
          <h2 id="next-session-title" className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            Session {session.number}
          </h2>
          <LocalTime iso={session.startsAt} label={session.startsLabel} timeZone={timeZone} className="mt-2 block text-[1.05rem] text-ivory/85" />
          <p className="mt-1 text-[13px] text-ivory/55">{session.durationMinutes}-minute one-to-one session · Google Meet</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className={buttonClasses("gold", "md")}>
              <Video aria-hidden className="size-4" />
              Enter Live Virtual Classroom
            </a>
            <Link href="/portal/schedule" className={buttonClasses("outline-light", "md")}>
              Reschedule
            </Link>
          </div>
          <p className="mt-5 text-[12px] text-ivory/50">
            Changes need {institute.academics.rescheduleNoticeHours} hours’ notice under {policyCode}.
          </p>
        </>
      ) : (
        <>
          <h2 id="next-session-title" className="mt-4 font-display text-3xl font-semibold">No session scheduled</h2>
          <p className="mt-2 text-[0.95rem] text-ivory/70">Your next session will appear here as soon as the Admissions Desk confirms it.</p>
        </>
      )}
    </section>
  );
}

export function RetainerTracker({ retainer, sessionMinutes }: { retainer: CanvasRetainer; sessionMinutes: number }) {
  return (
    <section aria-labelledby="retainer-title" className={panel}>
      <p className="eyebrow text-gold-ink">Current retainer</p>
      <h2 id="retainer-title" className="mt-4 font-display text-4xl font-semibold text-heritage">
        Session {retainer.current} <span className="text-2xl text-ink-muted">of {retainer.size}</span>
      </h2>
      <p className="mt-1 text-[13px] text-ink-muted">in Current Retainer · {sessionMinutes}-minute sessions</p>
      <ol
        className="mt-6 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${retainer.size}, minmax(0, 1fr))` }}
        aria-label={`${retainer.used} of ${retainer.size} sessions delivered`}
      >
        {Array.from({ length: retainer.size }, (_, index) => {
          const state = index < retainer.used ? "done" : index === retainer.used ? "current" : "ahead";
          return (
            <li
              key={index}
              className={cn(
                "grid h-9 place-items-center text-[12px] font-semibold",
                state === "done" && "bg-heritage text-ivory",
                state === "current" && "bg-gold text-forest",
                state === "ahead" && "bg-parchment text-ink-muted",
              )}
            >
              {index + 1}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-[12.5px] text-ink-muted">
        {retainer.used} delivered · {retainer.size - retainer.used} remaining in this retainer
      </p>
    </section>
  );
}

export function RoadmapProgress({ weeks, syllabusCode, syllabusTitle }: { weeks: CanvasWeek[]; syllabusCode: string; syllabusTitle: string }) {
  const completed = weeks.filter((week) => week.status === "COMPLETED").length;

  return (
    <section aria-labelledby="roadmap-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-gold-ink">
            Six-week modular roadmap · <span className="font-mono">{syllabusCode}</span>
          </p>
          <h2 id="roadmap-title" className="mt-2 font-display text-3xl font-semibold text-heritage">
            {syllabusTitle}
          </h2>
        </div>
        <p className="text-[13px] text-ink-muted">
          {completed} of {weeks.length} weeks complete
        </p>
      </div>

      <ol className="mt-6 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(1, weeks.length)}, minmax(0, 1fr))` }} aria-hidden>
        {weeks.map((week) => (
          <li
            key={week.week}
            className={cn(
              "h-1.5 rounded-full",
              week.status === "COMPLETED" ? "bg-heritage" : week.status === "IN_PROGRESS" ? "bg-gold" : "bg-hairline",
            )}
          />
        ))}
      </ol>

      <ol className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {weeks.map((week) => (
          <li
            key={week.week}
            className={cn(
              "flex flex-col bg-white p-5 ring-inset",
              week.status === "IN_PROGRESS" ? "ring-2 ring-gold" : "ring-1 ring-hairline-gold",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="eyebrow text-[10px] text-gold-ink">Week {week.week}</span>
              <StatusBadge kind="week" status={week.status} />
            </div>
            <p className="mt-3 font-display text-xl font-semibold leading-snug text-heritage">{week.title}</p>
            {week.objectives.map((objective) => (
              <p key={objective} className="mt-1.5 text-[0.88rem] leading-6 text-ink-muted">
                {objective}
              </p>
            ))}
            <p className="mt-3 text-[12px] leading-5 text-ink-muted">
              <span className="font-semibold text-heritage">Focus: </span>
              {week.focus}
            </p>
            <p className="mt-1 text-[12px] leading-5 text-ink-muted">
              <span className="font-semibold text-heritage">Deliverable: </span>
              {week.deliverable}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SnapshotCard({ eyebrow, title, children, href, cta }: { eyebrow: string; title: string; children: ReactNode; href: string; cta: string }) {
  return (
    <section className={cn(panel, "flex flex-col")}>
      <p className="eyebrow flex items-center gap-2 text-gold-ink">
        <StarGlyph className="size-3" filled />
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-2xl font-semibold text-heritage">{title}</h2>
      <div className="mt-3 text-[0.9rem] leading-6 text-ink-muted">{children}</div>
      <Link
        href={href}
        className="group mt-auto inline-flex items-center gap-2 pt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-heritage transition-colors hover:text-gold-ink"
      >
        {cta}
        <ArrowRight aria-hidden className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" />
      </Link>
    </section>
  );
}
