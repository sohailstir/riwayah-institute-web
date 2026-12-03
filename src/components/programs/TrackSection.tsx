import { FrameCorners, StarGlyph } from "@/components/brand/Ornaments";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { syllabiForTrack, tiers } from "@/content/syllabi";
import { academicLevels, type Track } from "@/content/tracks";
import { cn } from "@/lib/cn";

/** One track of the curriculum explorer: disciplines, suites and faculty. */
export function TrackSection({ track, tone }: { track: Track; tone: "ivory" | "parchment" }) {
  const suites = syllabiForTrack(track.id);

  return (
    <section
      id={track.id}
      aria-labelledby={`${track.id}-title`}
      className={cn("relative scroll-mt-9 overflow-hidden py-20 sm:py-28", tone === "ivory" ? "surface-ivory" : "surface-parchment")}
    >
      <div aria-hidden className="pointer-events-none absolute -right-52 top-6 hidden w-[38rem] text-gold/25 lg:block">
        <RubElHizb strokeWidth={0.35} />
      </div>

      <div className="container-luxe relative">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-16">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold-ink">
              <StarGlyph className="size-3" filled />
              Faculty {track.numeral}
            </p>
            <p lang="ar" dir="rtl" className="mt-6 text-left font-arabic text-2xl leading-relaxed text-gold-ink">
              {track.arabic}
            </p>
            <h2 id={`${track.id}-title`} className="mt-2 font-display text-4xl font-semibold leading-[1.08] text-heritage sm:text-5xl">
              {track.title}
            </h2>
            <p className="mt-3 font-display text-xl italic text-gold-ink">{track.strapline}</p>
            <p className="mt-6 text-[1.02rem] leading-8 text-ink-muted">{track.summary}</p>
            <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-hairline-gold pt-6 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-[10px] text-gold-ink">Faculty</dt>
                <dd className="mt-1.5 leading-6 text-ink">{track.faculty}</dd>
              </div>
              <div>
                <dt className="eyebrow text-[10px] text-gold-ink">Levels</dt>
                <dd className="mt-1.5 leading-6 text-ink">{academicLevels.join(" · ")}</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2">
              {track.disciplines.map((discipline) => (
                <li key={discipline.name} className="bg-white p-5">
                  <p className="font-display text-lg font-semibold leading-snug text-heritage">{discipline.name}</p>
                  <p className="mt-1.5 text-[12.5px] leading-5 text-ink-muted">{discipline.gloss}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="mt-14">
          <p className="eyebrow text-gold-ink">Modular suites in this track</p>
          <ul className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {suites.map((suite) => (
              <li key={suite.code} className="group relative flex flex-col bg-white p-6 ring-1 ring-hairline-gold">
                <FrameCorners className="text-gold opacity-0 transition-opacity duration-700 group-hover:opacity-60" size={14} />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11.5px] tracking-[0.08em] text-gold-ink">{suite.code}</span>
                  <span className="rounded-full bg-parchment px-2.5 py-0.5 text-[10.5px] font-semibold text-heritage ring-1 ring-inset ring-hairline-gold">
                    Tier {tiers[suite.tier].numeral} · {tiers[suite.tier].name}
                  </span>
                </div>
                <p className="mt-4 font-display text-xl font-semibold leading-snug text-heritage">{suite.title}</p>
                <p className="mt-2 text-[0.88rem] leading-6 text-ink-muted">{suite.summary}</p>
                {suite.texts && (
                  <p className="mt-auto pt-4 text-[12px] text-ink-muted">
                    <span className="font-semibold text-heritage">Set texts: </span>
                    {suite.texts.join(" · ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <ButtonLink href="/diagnostic" arrow>
            Find your placement
          </ButtonLink>
          <ButtonLink href={`/admissions?track=${track.id}#diagnostic-booking`} variant="outline">
            Apply for Track {track.numeral}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
