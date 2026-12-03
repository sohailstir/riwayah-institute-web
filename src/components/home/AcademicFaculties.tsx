import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FrameCorners } from "@/components/brand/Ornaments";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { academicLevels, tracks } from "@/content/tracks";

export function AcademicFaculties() {
  return (
    <section id="faculties" className="surface-ivory relative py-24 sm:py-32">
      <div className="container-luxe">
        <SectionHeading
          align="center"
          eyebrow="Academic Faculties"
          title="Three faculties. One classical standard."
          lede={`Each track is taught at ${academicLevels.length} levels (${academicLevels.join(", ")}), and every course of study begins with a diagnostic placement.`}
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {tracks.map((track, index) => (
            <Reveal
              key={track.id}
              as="article"
              delay={index * 0.1}
              className="group relative flex flex-col bg-white p-8 ring-1 ring-hairline-gold transition-shadow duration-700 hover:shadow-[0_40px_80px_-50px_rgba(6,30,23,0.45)] sm:p-10"
            >
              <FrameCorners className="text-gold opacity-0 transition-opacity duration-700 group-hover:opacity-70" />
              <div className="flex items-center justify-between">
                <p className="eyebrow text-gold-ink">Faculty {track.numeral}</p>
                <RubElHizb variant="simple" animate={false} strokeWidth={6} className="size-8 text-gold/70" />
              </div>
              <p lang="ar" dir="rtl" className="mt-8 text-left font-arabic text-2xl leading-relaxed text-heritage/85">
                {track.arabic}
              </p>
              <h3 className="mt-2 font-display text-[1.8rem] font-semibold leading-[1.12] text-heritage">{track.title}</h3>
              <p className="mt-2 font-display text-lg italic text-gold-ink">{track.strapline}</p>
              <p className="mt-5 text-[0.93rem] leading-7 text-ink-muted">{track.summary}</p>

              <ul className="mt-7 flex flex-wrap gap-2">
                {track.disciplines.map((discipline) => (
                  <li
                    key={discipline.name}
                    title={discipline.gloss}
                    className="rounded-full px-3 py-1 text-[11.5px] text-ink-muted ring-1 ring-inset ring-hairline"
                  >
                    {discipline.name}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <p className="min-h-[3.75rem] border-t border-hairline pt-5 text-[12.5px] leading-5 text-ink-muted">
                  <span className="font-semibold text-heritage">Faculty: </span>
                  {track.faculty}
                </p>
                <Link
                  href={`/programs#${track.id}`}
                  className="group/link mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-heritage transition-colors hover:text-gold-ink"
                >
                  Explore the curriculum
                  <ArrowRight aria-hidden className="size-3.5 transition-transform duration-500 group-hover/link:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
