import type { Metadata } from "next";
import { StarLattice } from "@/components/brand/StarLattice";
import { PageHero } from "@/components/layout/PageHero";
import { IrabAnalyzer } from "@/components/programs/IrabAnalyzer";
import { RoadmapExplorer } from "@/components/programs/RoadmapExplorer";
import { SessionFormat } from "@/components/programs/SessionFormat";
import { TrackSection } from "@/components/programs/TrackSection";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionNav, type SectionNavItem } from "@/components/ui/SectionNav";
import { institute } from "@/config/institute";
import { syllabi } from "@/content/syllabi";
import { tracks } from "@/content/tracks";
import { getContactLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Programs & Curriculum",
  description:
    "Three academic tracks (Quranic Vocal Science & the 8 Maqāmāt, Classical Arabic Philology, and the Classical Shariah Sciences & Logic), taught one-to-one in 40-minute executive sessions on six-week modular roadmaps.",
  alternates: { canonical: "/programs" },
};

const SHORT_TRACK_LABELS: Record<string, string> = {
  "track-1": "Vocal Science & Maqāmāt",
  "track-2": "Arabic Philology",
  "track-3": "Shariah Sciences & Logic",
};

const navItems: SectionNavItem[] = [
  ...tracks.map((track) => ({ id: track.id, label: SHORT_TRACK_LABELS[track.id] ?? track.title, numeral: track.numeral })),
  { id: "analyzer", label: "Iʿrāb Analyzer" },
  { id: "session-format", label: "Session Format" },
  { id: "roadmaps", label: "Sample Roadmaps" },
];

export default function ProgramsPage() {
  const contact = getContactLinks();
  const { sessionMinutes, retainerSessions } = institute.academics;

  const facts = [
    { value: String(tracks.length), label: "Academic tracks" },
    { value: String(syllabi.length), label: "Modular suites" },
    { value: `${sessionMinutes}′`, label: "One-to-one sessions" },
    { value: "6", label: "Week roadmaps" },
  ];

  return (
    <>
      <PageHero
        id="programs"
        breadcrumb="Programs"
        eyebrow="Programs & Curriculum"
        arabic="البرامج والمناهج"
        title={
          <>
            A classical curriculum, <span className="italic text-gold-soft">built around you.</span>
          </>
        }
        lede={`Three academic tracks, each organised into modular suites with six-week roadmaps. Every student is placed by diagnostic assessment and taught one-to-one in ${sessionMinutes}-minute executive sessions, in retainers of ${retainerSessions}.`}
      >
        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden bg-gold/20 ring-1 ring-gold/20 md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1 bg-heritage/95 p-5">
              <dt className="order-2 text-[12px] text-ivory/60">{fact.label}</dt>
              <dd className="order-1 font-display text-4xl text-gold-soft">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <SectionNav items={navItems} label="Programs" />

      {tracks.map((track, index) => (
        <TrackSection key={track.id} track={track} tone={index % 2 === 0 ? "ivory" : "parchment"} />
      ))}

      <section id="analyzer" className="surface-ivory scroll-mt-9 py-20 sm:py-28">
        <div className="container-luxe">
          <SectionHeading
            eyebrow="Interactive Iʿrāb & Ṣarf Analyzer"
            arabic="الإعراب والصرف"
            title="Every word, fully accounted for."
            lede="Philology at Riwayah means reading the way the classical grammarians read: root, pattern, grammatical role and rhetorical purpose, word by word. Select any word of the verse to see its analysis."
          />
          <div className="mt-14">
            <IrabAnalyzer />
          </div>
        </div>
      </section>

      <section id="session-format" className="surface-parchment scroll-mt-9 py-20 sm:py-28">
        <div className="container-luxe">
          <SectionHeading
            eyebrow={`The ${sessionMinutes}-Minute Executive Session`}
            title="Every minute has a purpose."
            lede={`Each one-to-one session follows the same disciplined shape, from review to assignment, so that progress compounds from one session to the next. Sessions are held by video, scheduled in your own time zone and taken in retainers of ${retainerSessions}.`}
          />
          <div className="mt-14">
            <SessionFormat sessionMinutes={sessionMinutes} />
          </div>
        </div>
      </section>

      <section id="roadmaps" className="surface-ivory scroll-mt-9 py-20 sm:py-28">
        <div className="container-luxe">
          <SectionHeading
            eyebrow="Sample Six-Week Roadmaps"
            title="Your first six weeks, mapped in advance."
            lede="Every suite unfolds as a six-week roadmap of weekly objectives, a Tajwīd or philological focus, and a concrete deliverable. These samples show one suite from each track; your own roadmap is set after your diagnostic assessment."
          />
          <div className="mt-14">
            <RoadmapExplorer />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-forest py-20 text-ivory sm:py-24">
        <StarLattice id="programs-cta-lattice" opacity={0.06} />
        <div className="container-luxe relative flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-gold-soft">Placement</p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">Not sure where to begin?</h2>
            <p className="mt-5 text-[1.02rem] leading-8 text-ivory/70">
              The ten-minute Self-Diagnostic recommends your track, tier and suite, then carries your profile straight
              into your application for a live Virtual Diagnostic Assessment.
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
