import type { Metadata } from "next";
import { AudioLines, Ear, Headphones } from "lucide-react";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarLattice } from "@/components/brand/StarLattice";
import { ConservatoryLab } from "@/components/conservatory/ConservatoryLab";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getContactLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "The 8 Maqāmāt Acoustic Conservatory & Tone Lab",
  description:
    "Study the eight principal maqāmāt of Tilāwah and the Adhān (Bayātī, Rāst, Nahāwand, Ḥijāz, Ṣabā, Sīkāh, ʿAjam and Kurd) with live Web Audio reference tones, master samples and a vocal calibration mirror.",
  alternates: { canonical: "/conservatory" },
};

const method = [
  {
    numeral: "I",
    title: "Select",
    body: "Choose one of the eight principal maqāmāt and read its affect, its genera and its traditional place in Tilāwah and the Adhān.",
    icon: Ear,
  },
  {
    numeral: "II",
    title: "Listen",
    body: "Hear the Academy’s master samples, or generate the maqām’s reference root and scale live, at any pitch and tempo.",
    icon: Headphones,
  },
  {
    numeral: "III",
    title: "Calibrate",
    body: "Sustain the Qarār, sing against it, and read your intonation in cents in the Calibration Mirror.",
    icon: AudioLines,
  },
];

const notes = [
  {
    title: "On reference tuning",
    body: "Reference tones are generated in 24-tone equal temperament, the standard theoretical approximation in which a quarter-tone measures 50 cents. Living practice is subtler: the neutral second of Bayātī and the Sīkāh degree are inflected by region, school and phrase. The Conservatory therefore pairs synthesis with master recordings, and both with the ear of a teacher.",
  },
  {
    title: "Qarār and Jawāb",
    body: "Every maqām is first established in the Qarār, the lower chest register, before it ascends to the Jawāb an octave above. Track I trains the blend between the two: breath anchoring, laryngeal stability and resonance placement, so that the voice crosses registers without strain.",
  },
  {
    title: "The maqām serves the meaning",
    body: "In Tilāwah the maqām is never an end in itself. Tajwīd governs every letter, and the choice of mode follows the meaning of the verse. The affects described here are the classical pedagogical associations, offered as guidance for study.",
  },
];

export default function ConservatoryPage() {
  const contact = getContactLinks();

  return (
    <>
      <PageHero
        id="conservatory"
        breadcrumb="Conservatory"
        eyebrow="The Acoustic Conservatory & Tone Lab"
        arabic="المعمل الصوتي للمقامات"
        title={
          <>
            Hear the architecture <span className="italic text-gold-soft">of the maqām.</span>
          </>
        }
        lede="Study the eight principal maqāmāt of Tilāwah and the Adhān: their affect (Taʾthīr), their genera (ajnās) and their characteristic intervals. Listen to master samples, generate reference tones in real time, and calibrate your own voice against the Qarār."
      >
        <ol className="mt-14 grid gap-px overflow-hidden bg-gold/20 ring-1 ring-gold/20 md:grid-cols-3">
          {method.map((step) => (
            <li key={step.numeral} className="flex gap-4 bg-heritage/95 p-6">
              <step.icon aria-hidden className="mt-1 size-5 shrink-0 text-gold" strokeWidth={1.5} />
              <div>
                <p className="font-display text-xl">
                  <span className="mr-2 text-gold">{step.numeral}.</span>
                  {step.title}
                </p>
                <p className="mt-2 text-[0.88rem] leading-6 text-ivory/65">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </PageHero>

      <section className="surface-ivory py-16 sm:py-24">
        <div className="container-luxe">
          <ConservatoryLab />
        </div>
      </section>

      <section className="surface-parchment relative overflow-hidden py-20 sm:py-28">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-10 w-[36rem] text-gold/30">
          <RubElHizb strokeWidth={0.35} />
        </div>
        <div className="container-luxe relative">
          <SectionHeading eyebrow="Scholarly Notes" title="Listening with understanding" />
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {notes.map((note, index) => (
              <Reveal key={note.title} delay={index * 0.08} className="border-t border-gold/60 pt-6">
                <h3 className="font-display text-2xl font-semibold text-heritage">{note.title}</h3>
                <p className="mt-4 text-[0.95rem] leading-7 text-ink-muted">{note.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest py-20 text-ivory sm:py-24">
        <StarLattice id="conservatory-cta-lattice" opacity={0.06} />
        <div className="container-luxe relative flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold-soft">Track I · Quranic Vocal Science</p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Study the maqāmāt one-to-one.
            </h2>
            <p className="mt-5 text-[1.02rem] leading-8 text-ivory/70">
              Track I pairs the Conservatory with private 40-minute sessions in vocal physiology, Tajwīd and the
              application of the maqāmāt to Tilāwah and the Adhān, with dedicated male and female faculty.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="/diagnostic" variant="gold" size="lg" arrow>
              Begin the Diagnostic
            </ButtonLink>
            <ButtonLink href={contact.bookingHref} external={contact.bookingExternal} variant="outline-light" size="lg">
              Book an Assessment
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
