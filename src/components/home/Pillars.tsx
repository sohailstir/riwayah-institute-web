import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const pillars = [
  {
    numeral: "I",
    arabic: "الإسناد",
    title: "Transmission & Lineage",
    body: "Knowledge is received through living teachers in the classical ethic of transmission: recitation heard, corrected and authorised in the presence of a master.",
  },
  {
    numeral: "II",
    arabic: "قراءة المتون",
    title: "Primary-Text Immersion",
    body: "Students read the canonical works of each discipline with scholars, the mutūn and their commentaries, rather than summaries about them.",
  },
  {
    numeral: "III",
    arabic: "التعليم الفردي",
    title: "Bespoke Executive Pedagogy",
    body: "Private 40-minute sessions, diagnostic placement and six-week modular roadmaps, arranged around demanding professional and family lives.",
  },
  {
    numeral: "IV",
    arabic: "الإتقان",
    title: "Measured, Verifiable Mastery",
    body: "Recorded sessions, written and audio feedback from faculty, and certificates that any institution can verify through our public registry.",
  },
];

export function Pillars() {
  return (
    <section className="surface-parchment relative py-24 sm:py-32">
      <div className="container-luxe">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end">
          <SectionHeading
            eyebrow="Institutional Pillars"
            title="Classical authority, delivered with executive precision."
          />
          <Reveal delay={0.15}>
            <p className="text-[1.02rem] leading-8 text-ink-muted lg:pb-2">
              Riwayah rests on a single conviction: sacred knowledge is <em className="font-display text-lg">received</em>,
              not merely consumed. It comes through living teachers, primary texts and measured, accountable
              progress.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar, index) => (
            <Reveal
              key={pillar.title}
              as="article"
              delay={index * 0.08}
              className="group relative flex flex-col bg-ivory p-8 transition-colors duration-500 hover:bg-white sm:p-10"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-5xl font-medium leading-none text-gold">{pillar.numeral}</span>
                <span lang="ar" className="font-arabic text-xl leading-none text-gold-ink/85">
                  {pillar.arabic}
                </span>
              </div>
              <h3 className="mt-12 font-display text-[1.65rem] font-semibold leading-tight text-heritage">{pillar.title}</h3>
              <p className="mt-4 text-[0.94rem] leading-7 text-ink-muted">{pillar.body}</p>
              <span
                aria-hidden
                className="absolute inset-x-8 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-700 group-hover:scale-x-100 sm:inset-x-10"
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
