import { Emblem } from "@/components/brand/Emblem";
import { StarGlyph } from "@/components/brand/Ornaments";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarLattice } from "@/components/brand/StarLattice";
import { GoldRule } from "@/components/motion/GoldRule";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { PublicBrand } from "@/lib/site";

const assurances = [
  "Dedicated male & female faculty",
  "Private 40-minute executive sessions",
  "Verifiable certification",
];

const ledger = [
  { value: "8", label: "Principal maqāmāt of Tilāwah & the Adhān", border: "" },
  { value: "3", label: "Academic faculties: Vocal Science, Philology, Shariah", border: "border-l" },
  { value: "40", unit: "min", label: "One-to-one executive sessions", border: "border-t lg:border-t-0 lg:border-l" },
  { value: "6", unit: "wk", label: "Modular roadmaps with weekly milestones", border: "border-l border-t lg:border-t-0" },
];

export function Hero({ brand }: { brand: PublicBrand }) {
  return (
    <section className="surface-ivory relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-56 top-8 hidden w-[60rem] text-gold/35 lg:block xl:-right-40">
        <RubElHizb strokeWidth={0.28} />
      </div>

      <div className="container-luxe relative grid items-center gap-16 pb-20 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-12 lg:pb-28 lg:pt-20">
        <Stagger trigger="mount" gap={0.1}>
          <StaggerItem>
            <p className="eyebrow flex items-center gap-3 text-gold-ink">
              <span aria-hidden className="h-px w-10 bg-gold" />
              Ras Al Khaimah · United Arab Emirates
            </p>
          </StaggerItem>
          <StaggerItem>
            <p lang="ar" dir="rtl" className="mt-8 text-left font-arabic text-2xl leading-loose text-gold-ink sm:text-[1.75rem]">
              {brand.arabicTitle}
            </p>
          </StaggerItem>
          <StaggerItem>
            <h1 className="mt-2 font-display text-[3.6rem] font-semibold leading-[0.92] tracking-[-0.015em] text-heritage sm:text-[5rem] lg:text-[5.6rem] xl:text-[6.2rem]">
              Riwayah
              <br />
              Institute
            </h1>
          </StaggerItem>
          <StaggerItem>
            <p className="mt-5 font-display text-[1.65rem] italic leading-snug text-ink-muted sm:text-[2rem]">
              {brand.subtitle}
            </p>
          </StaggerItem>
          <StaggerItem>
            <GoldRule trigger="mount" delay={0.7} className="mt-8 w-28" />
          </StaggerItem>
          <StaggerItem>
            <p className="mt-8 max-w-xl text-[1.06rem] leading-8 text-ink-muted text-pretty">
              A private international academy for the Quranic vocal sciences, classical Arabic philology and the
              Shariah sciences, taught one-to-one by senior scholars and certified faculty in the classical spirit
              of transmission from teacher to student.
            </p>
          </StaggerItem>
          <StaggerItem>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/diagnostic" size="lg" arrow>
                Begin the 10-Minute Diagnostic
              </ButtonLink>
              <ButtonLink href="/programs" variant="outline" size="lg">
                Explore the Faculties
              </ButtonLink>
            </div>
          </StaggerItem>
          <StaggerItem>
            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-[12.5px] text-ink-muted">
              {assurances.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <StarGlyph className="size-3 text-gold" filled />
                  {item}
                </li>
              ))}
            </ul>
          </StaggerItem>
        </Stagger>

        {/* The arch folio: crest and the meaning of riwāyah */}
        <Reveal trigger="mount" delay={0.35} y={30} className="relative mx-auto w-full max-w-[29rem] lg:mr-0">
          <div className="relative overflow-hidden rounded-t-[999px] bg-heritage px-8 pb-12 pt-16 text-ivory shadow-[0_50px_100px_-45px_rgba(6,30,23,0.8)] ring-1 ring-gold/40 sm:px-12">
            <StarLattice id="hero-arch-lattice" opacity={0.1} />
            <div aria-hidden className="pointer-events-none absolute inset-3 rounded-t-[999px] ring-1 ring-gold/25" />
            <div className="relative flex flex-col items-center text-center">
              <Emblem size={196} variant="seal" name={brand.name} subtitle={brand.subtitle} priority />
              <GoldRule trigger="mount" delay={1.1} origin="center" tone="soft" className="mt-10 w-16" />
              <p lang="ar" className="mt-8 font-arabic text-[2.6rem] leading-none text-gold-soft">
                رِوَايَة
              </p>
              <p className="mt-4 font-display text-2xl italic text-ivory">
                riwāyah <span className="text-base not-italic text-ivory/45">(n.)</span>
              </p>
              <p className="mt-5 max-w-xs text-[0.93rem] leading-7 text-ivory/75">
                The authenticated transmission of knowledge from master to student, preserved by an unbroken chain
                of teachers.
              </p>
              <p className="mt-4 max-w-xs text-[0.83rem] leading-6 text-ivory/55">
                <span className="text-gold-soft/90">In the Quranic sciences:</span> a canonical narration of
                recitation, as in <span className="font-display text-[1rem] italic text-ivory/85">Riwāyat Ḥafṣ ʿan ʿĀṣim</span>.
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Ledger */}
      <div className="border-y border-hairline-gold bg-white/55">
        <dl className="container-luxe grid grid-cols-2 lg:grid-cols-4">
          {ledger.map((item) => (
            <div key={item.label} className={`flex flex-col gap-2 border-hairline-gold px-3 py-8 sm:px-8 ${item.border}`}>
              <dt className="order-2 max-w-[15rem] text-[12.5px] leading-5 text-ink-muted">{item.label}</dt>
              <dd className="order-1 font-display text-5xl font-semibold leading-none text-heritage">
                {item.value}
                {item.unit && <span className="ml-1 text-xl italic text-gold-ink">{item.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
