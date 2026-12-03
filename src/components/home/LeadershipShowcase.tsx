import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StarGlyph } from "@/components/brand/Ornaments";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarLattice } from "@/components/brand/StarLattice";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { academicDirector, facultyBodies } from "@/content/faculty";
import { academicLevels } from "@/content/tracks";

export function LeadershipShowcase() {
  return (
    <section id="leadership" className="surface-parchment relative overflow-hidden py-24 sm:py-32">
      <div className="container-luxe">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <SectionHeading
            eyebrow="Leadership & Faculty"
            title="Scholarship you can trace."
            lede="A dual-faculty architecture: senior scholars and published authors for the classical sciences, and dedicated male and female certified faculty for recitation and language."
          />
          <Reveal delay={0.15}>
            <Link
              href="/faculty"
              className="group inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-heritage transition-colors hover:text-gold-ink"
            >
              Faculty & Methodology
              <ArrowRight aria-hidden className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          {/* Academic Director */}
          <Reveal as="article" className="grid overflow-hidden bg-white ring-1 ring-hairline-gold md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
            <div className="relative min-h-[22rem] overflow-hidden bg-heritage">
              <StarLattice id="director-lattice" opacity={0.09} />
              <div className="absolute inset-6 flex flex-col items-center justify-end rounded-t-[999px] pb-10 ring-1 ring-gold/40">
                <RubElHizb animate={false} variant="simple" strokeWidth={2} className="size-24 text-gold/70" />
                <p lang="ar" className="mt-7 font-arabic text-[2rem] leading-none text-gold-soft">
                  سهيل عمر
                </p>
                <p className="eyebrow mt-4 text-[10px] text-ivory/55">{academicDirector.title}</p>
              </div>
            </div>
            <div className="p-8 sm:p-10">
              <p className="eyebrow text-gold-ink">The {academicDirector.title}</p>
              <h3 className="mt-4 font-display text-4xl font-semibold leading-tight text-heritage">{academicDirector.name}</h3>
              <p lang="ar" dir="rtl" className="mt-1 text-left font-arabic text-xl text-gold-ink">
                {academicDirector.arabicName}
              </p>
              <p className="mt-6 text-[0.95rem] leading-7 text-ink-muted">{academicDirector.statement}</p>
              <ul className="mt-8 space-y-4">
                {academicDirector.credentials.map((credential) => (
                  <li key={credential.title} className="flex gap-3.5">
                    <StarGlyph className="mt-1 size-3.5 shrink-0 text-gold" filled />
                    <div>
                      <p className="text-[0.92rem] font-semibold text-heritage">{credential.title}</p>
                      <p className="text-[0.86rem] leading-6 text-ink-muted">{credential.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Faculty bodies */}
          <div className="grid gap-8">
            {facultyBodies.map((body, index) => (
              <Reveal
                key={body.id}
                as="article"
                delay={0.1 + index * 0.1}
                className="relative flex flex-col bg-ivory p-8 ring-1 ring-hairline-gold sm:p-10"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <p className="eyebrow text-gold-ink">{body.eyebrow}</p>
                  <p lang="ar" className="font-arabic text-lg leading-none text-gold-ink/85">
                    {body.arabic}
                  </p>
                </div>
                <h3 className="mt-5 font-display text-[1.75rem] font-semibold leading-tight text-heritage">{body.title}</h3>
                <p className="mt-4 text-[0.93rem] leading-7 text-ink-muted">{body.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {body.disciplines.map((discipline) => (
                    <li key={discipline} className="rounded-full bg-white px-3 py-1 text-[11.5px] text-heritage ring-1 ring-inset ring-hairline-gold">
                      {discipline}
                    </li>
                  ))}
                </ul>
                {body.note && (
                  <p className="mt-6 border-t border-hairline pt-5 text-[0.86rem] text-ink-muted">
                    <span className="font-semibold text-heritage">{body.note}</span> Levels:{" "}
                    {academicLevels.join(" · ")}.
                  </p>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
