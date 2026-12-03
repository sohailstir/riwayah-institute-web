import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { StarGlyph } from "@/components/brand/Ornaments";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarLattice } from "@/components/brand/StarLattice";
import { DirectorPortrait } from "@/components/faculty/DirectorPortrait";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { institute } from "@/config/institute";
import { academicDirector, facultyBodies } from "@/content/faculty";
import { facultyStandards, methodStages } from "@/content/pedagogy";
import { tiers } from "@/content/syllabi";
import { getContactLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Faculty & Pedagogical Methodology",
  description:
    "Meet the Academic Director, Ustadh Sohail Umar, and the Institute’s dual faculty: senior scholars and published authors for the classical sciences, and dedicated male and female certified faculty for recitation and Arabic.",
  alternates: { canonical: "/faculty" },
};

export default function FacultyPage() {
  const contact = getContactLinks();
  const tierList = [tiers[1], tiers[2], tiers[3]];

  return (
    <>
      <PageHero
        id="faculty"
        breadcrumb="Faculty"
        eyebrow="Faculty & Pedagogical Methodology"
        arabic="الهيئة العلمية ومنهج التدريس"
        title={
          <>
            Teachers who carry <span className="italic text-gold-soft">the tradition.</span>
          </>
        }
        lede="Knowledge at Riwayah is transmitted the way it always has been: from teacher to student, corrected in the moment and verified over time. Our faculty are chosen for their scholarship and their ability to teach it."
      />

      {/* The Academic Director */}
      <section aria-labelledby="director-title" className="surface-ivory py-20 sm:py-28">
        <div className="container-luxe">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <Reveal>
              <DirectorPortrait
                id="faculty-director"
                name={academicDirector.name}
                title={academicDirector.title}
                arabicName={academicDirector.arabicName.replace("الأستاذ", "").trim()}
                sizes="(min-width: 1024px) 36vw, 100vw"
                className="aspect-[4/5] w-full ring-1 ring-gold/30"
              />
            </Reveal>
            <Reveal delay={0.1} className="min-w-0">
              <p className="eyebrow flex items-center gap-3 text-gold-ink">
                <StarGlyph className="size-3" filled />
                The {academicDirector.title}
              </p>
              <h2 id="director-title" className="mt-5 font-display text-5xl font-semibold leading-tight text-heritage">
                {academicDirector.name}
              </h2>
              <p lang="ar" dir="rtl" className="mt-1 text-left font-arabic text-2xl text-gold-ink">
                {academicDirector.arabicName}
              </p>
              <p className="mt-7 max-w-2xl font-display text-[1.35rem] leading-9 text-heritage">{academicDirector.statement}</p>

              <ul className="mt-10 grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2">
                {academicDirector.credentials.map((credential) => (
                  <li key={credential.title} className="flex gap-3.5 bg-white p-5">
                    <StarGlyph className="mt-1 size-3.5 shrink-0 text-gold" filled />
                    <div>
                      <p className="text-[0.95rem] font-semibold text-heritage">{credential.title}</p>
                      <p className="mt-0.5 text-[0.86rem] leading-6 text-ink-muted">{credential.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] text-ink-muted">
                <p>
                  <span className="font-semibold text-heritage">Teaches: </span>
                  Track I (Vocal Science & the Maqāmāt) and Track II (Arabic Philology)
                </p>
                <a
                  href={`mailto:${contact.directorEmail}`}
                  className="inline-flex items-center gap-2 font-semibold text-heritage transition-colors hover:text-gold-ink"
                >
                  <Mail aria-hidden className="size-4 text-gold-ink" strokeWidth={1.5} />
                  Office of the Director
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Dual faculty */}
      <section aria-labelledby="dual-faculty" className="surface-parchment relative overflow-hidden py-20 sm:py-28">
        <div aria-hidden className="pointer-events-none absolute -left-48 top-10 hidden w-[36rem] text-gold/25 lg:block">
          <RubElHizb strokeWidth={0.35} />
        </div>
        <div className="container-luxe relative">
          <SectionHeading
            eyebrow="Dual-Faculty Architecture"
            title="Two faculties, one standard."
            lede="Senior scholars and published authors lead the classical sciences; dedicated male and female certified faculty teach recitation and Arabic at every level. Every student may study with an instructor of the same gender."
          />
          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {facultyBodies.map((body, index) => (
              <Reveal key={body.id} as="article" delay={index * 0.1} className="flex flex-col bg-white p-8 ring-1 ring-hairline-gold sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <p className="eyebrow text-gold-ink">{body.eyebrow}</p>
                  <p lang="ar" className="font-arabic text-xl leading-none text-gold-ink/85">
                    {body.arabic}
                  </p>
                </div>
                <h3 className="mt-5 font-display text-3xl font-semibold leading-tight text-heritage">{body.title}</h3>
                <p className="mt-4 text-[0.95rem] leading-7 text-ink-muted">{body.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {body.disciplines.map((discipline) => (
                    <li key={discipline} className="rounded-full bg-parchment px-3 py-1 text-[12px] text-heritage ring-1 ring-inset ring-hairline-gold">
                      {discipline}
                    </li>
                  ))}
                </ul>
                {body.note && <p className="mt-auto pt-6 text-[0.9rem] font-semibold text-heritage">{body.note}</p>}
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <p className="eyebrow text-gold-ink">Levels of instruction</p>
            <ol className="mt-5 grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold md:grid-cols-3">
              {tierList.map((tier) => (
                <li key={tier.level} className="bg-ivory p-6 sm:p-8">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-display text-xl text-heritage">
                      <span className="mr-2 text-gold-ink">Tier {tier.numeral}</span>
                      {tier.name}
                    </p>
                    <p lang="ar" className="font-arabic text-xl text-gold-ink">
                      {tier.arabic}
                    </p>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {tier.levelLabel} · {tier.meaning}
                  </p>
                  <p className="mt-3 text-[0.9rem] leading-6 text-ink-muted">{tier.description}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* The Riwayah Method */}
      <section aria-labelledby="method" className="relative overflow-hidden bg-heritage py-20 text-ivory sm:py-28">
        <StarLattice id="method-lattice" opacity={0.07} />
        <div className="container-luxe relative">
          <SectionHeading
            tone="dark"
            align="center"
            eyebrow="Pedagogical Methodology"
            arabic="منهج رواية"
            title="The Riwayah Method"
            lede="Five stages, repeated in every roadmap: the classical sequence of transmission, made measurable."
          />
          <ol className="mt-16 grid grid-cols-1 gap-px overflow-hidden bg-gold/20 ring-1 ring-gold/20 sm:grid-cols-2 lg:grid-cols-5">
            {methodStages.map((stage, index) => (
              <Reveal key={stage.term} as="li" delay={index * 0.08} className="bg-heritage p-7">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-3xl text-gold">{stage.numeral}</span>
                  <span lang="ar" className="font-arabic text-xl text-gold-soft">
                    {stage.arabic}
                  </span>
                </div>
                <p className="mt-6 font-display text-2xl font-semibold">{stage.title}</p>
                <p className="text-[12px] italic text-gold-soft/80">{stage.term}</p>
                <p className="mt-3 text-[0.88rem] leading-6 text-ivory/70">{stage.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Faculty standards */}
      <section aria-labelledby="standards" className="surface-ivory py-20 sm:py-28">
        <div className="container-luxe">
          <SectionHeading
            eyebrow="Faculty Standards"
            title="What every student can expect."
            lede="The commitments that govern every instructor at the Institute, whichever track, level or faculty you study with."
          />
          <ul className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {facultyStandards.map((standard, index) => (
              <Reveal key={standard.title} as="li" delay={(index % 3) * 0.08} className="border-t border-gold/60 pt-6">
                <p className="font-display text-sm text-gold-ink">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-heritage">{standard.title}</h3>
                <p className="mt-3 text-[0.94rem] leading-7 text-ink-muted">{standard.description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest py-20 text-ivory sm:py-24">
        <StarLattice id="faculty-cta-lattice" opacity={0.06} />
        <div className="container-luxe relative flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold-soft">Choose your instructor</p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">Study with the right teacher.</h2>
            <p className="mt-5 text-[1.02rem] leading-8 text-ivory/70">
              When you apply, tell us whether you would like to study with the Academic Director, a senior author-scholar,
              or male or female certified faculty. {institute.name} will match you accordingly.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href={contact.bookingHref} external={contact.bookingExternal} variant="gold" size="lg" arrow>
              Apply for an Assessment
            </ButtonLink>
            <ButtonLink href="/diagnostic" variant="outline-light" size="lg">
              Take the Self-Diagnostic
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
