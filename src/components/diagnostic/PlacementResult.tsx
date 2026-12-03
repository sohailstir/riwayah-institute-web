"use client";

import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Emblem } from "@/components/brand/Emblem";
import { StarGlyph } from "@/components/brand/Ornaments";
import { StarLattice } from "@/components/brand/StarLattice";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { RoadmapTimeline } from "@/components/programs/RoadmapTimeline";
import { ButtonLink, buttonClasses } from "@/components/ui/ButtonLink";
import { grammarQuiz } from "@/content/diagnostic";
import type { LevelChoice } from "@/lib/admissions";
import { cn } from "@/lib/cn";
import type { DiagnosticAnswers, PlacementProfile } from "@/lib/placement";

interface PlacementResultProps {
  profile: PlacementProfile;
  answers: DiagnosticAnswers;
  sessionMinutes: number;
  retainerSessions: number;
  whatsappDigits: string;
  onRestart: () => void;
}

const LEVEL_FOR_TIER: Record<1 | 2 | 3, LevelChoice> = { 1: "foundational", 2: "intermediate", 3: "executive" };

function describe(score: number): string {
  if (score >= 85) return "Advanced";
  if (score >= 60) return "Established";
  if (score >= 35) return "Developing";
  if (score > 0) return "Emerging";
  return "Beginning";
}

function Pips({ score }: { score: number }) {
  const filled = Math.max(score > 0 ? 1 : 0, Math.round(score / 20));
  return (
    <span aria-hidden className="flex gap-1">
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={cn("h-1.5 w-5 rounded-full", index < filled ? "bg-gold" : "bg-hairline")} />
      ))}
    </span>
  );
}

/** The Preliminary Institutional Placement Profile. */
export function PlacementResult({ profile, answers, sessionMinutes, retainerSessions, whatsappDigits, onRestart }: PlacementResultProps) {
  const { tier, syllabus, track, scores, cadence, faculty } = profile;
  const issued = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());

  const params = new URLSearchParams({
    from: "diagnostic",
    track: track.id,
    level: LEVEL_FOR_TIER[tier.level],
    faculty: faculty.value,
    sessions: String(cadence.sessionsPerWeek),
  });
  if (answers.windows.length > 0) params.set("windows", answers.windows.join(","));
  const admissionsHref = `/admissions?${params.toString()}#diagnostic-booking`;

  const whatsappText = [
    "As-salamu alaykum Riwayah Institute.",
    "I have completed the Self-Diagnostic:",
    `${syllabus.code} · Tier ${tier.numeral} ${tier.name} · ${syllabus.title}`,
    "I would like to book my Virtual Diagnostic Assessment.",
  ].join("\n");
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappText)}`;

  const baselines = [
    { label: "Reading", score: scores.reading },
    { label: "Grammar", score: scores.grammar },
    { label: "Voice", score: scores.vocal },
    { label: "Commitment", score: scores.commitment },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_LUXE }}>
      <article aria-labelledby="placement-title" className="overflow-hidden bg-white ring-1 ring-gold/40 shadow-[0_40px_90px_-50px_rgba(6,30,23,0.55)]">
        {/* Header */}
        <header className="relative overflow-hidden bg-heritage px-6 py-10 text-ivory sm:px-10">
          <StarLattice id="placement-lattice" opacity={0.08} />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow text-gold-soft">Preliminary Institutional Placement Profile</p>
              <h2 id="placement-title" className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
                Tier {tier.numeral}: {tier.name}
                <span lang="ar" className="mr-3 inline-block font-arabic text-3xl text-gold-soft md:mr-0 md:ml-4">
                  {tier.arabic}
                </span>
              </h2>
              <p className="mt-3 font-display text-2xl italic text-ivory/85">{syllabus.title}</p>
              <p className="mt-2 text-[13px] text-ivory/60">
                Track {track.numeral} · {track.title}
              </p>
            </div>
            <div className="flex items-center gap-5">
              <Emblem size={84} variant="mark" />
              <div>
                <p className="eyebrow text-[10px] text-ivory/55">Batch code</p>
                <p className="mt-1 font-mono text-xl tracking-[0.1em] text-gold-soft">{syllabus.code}</p>
                <p className="mt-1 text-[11.5px] text-ivory/50">Issued {issued}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Findings */}
          <div className="min-w-0 border-b border-hairline p-6 sm:p-10 lg:border-b-0 lg:border-r">
            <h3 className="eyebrow text-gold-ink">Baseline</h3>
            <dl className="mt-5 divide-y divide-hairline">
              {baselines.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[0.92rem] font-semibold text-heritage">{item.label}</dt>
                  <dd className="flex items-center gap-4 text-[12.5px] text-ink-muted">
                    {item.score === null ? (
                      "Not assessed"
                    ) : (
                      <>
                        <span>{describe(item.score)}</span>
                        <Pips score={item.score} />
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <h3 className="eyebrow mt-9 text-gold-ink">Observations</h3>
            <ul className="mt-4 space-y-3">
              {profile.observations.map((observation) => (
                <li key={observation} className="flex gap-3 text-[0.92rem] leading-6 text-ink">
                  <StarGlyph className="mt-1.5 size-3 shrink-0 text-gold" filled />
                  {observation}
                </li>
              ))}
            </ul>

            {profile.pairing && (
              <p className="mt-6 bg-parchment p-4 text-[0.88rem] leading-6 text-ink ring-1 ring-inset ring-hairline-gold">
                <span className="font-semibold text-heritage">Recommended alongside: </span>
                {profile.pairing.code} · {profile.pairing.title}
              </p>
            )}

            <dl className="mt-9 grid grid-cols-1 gap-px overflow-hidden bg-hairline-gold ring-1 ring-hairline-gold sm:grid-cols-2">
              <div className="bg-ivory p-5">
                <dt className="eyebrow text-[10px] text-gold-ink">Recommended cadence</dt>
                <dd className="mt-2 text-[0.9rem] leading-6 text-ink">
                  {cadence.sessionsPerWeek} × {sessionMinutes}-minute sessions a week: {cadence.sessionsInRoadmap} sessions across the
                  six-week roadmap. A first retainer of {retainerSessions} covers about {cadence.retainerWeeks} weeks.
                </dd>
              </div>
              <div className="bg-ivory p-5">
                <dt className="eyebrow text-[10px] text-gold-ink">Faculty</dt>
                <dd className="mt-2 text-[0.9rem] leading-6 text-ink">
                  <span className="font-semibold text-heritage">{faculty.label}.</span> {faculty.note}
                </dd>
              </div>
            </dl>

            <details className="group mt-6 text-[0.88rem] text-ink-muted">
              <summary className="cursor-pointer font-semibold text-heritage marker:text-gold">
                Review the grammar check ({profile.quiz.correct} of {profile.quiz.total})
              </summary>
              <ol className="mt-3 space-y-3">
                {grammarQuiz.map((question, index) => {
                  const correct = answers.quiz[question.id] === question.answer;
                  return (
                    <li key={question.id} className="leading-6">
                      <span className={cn("font-semibold", correct ? "text-heritage" : "text-oxblood")}>
                        {index + 1}. {correct ? "Correct" : "To revisit"}:
                      </span>{" "}
                      <span lang="ar" className="font-arabic text-base text-heritage">
                        {question.arabic}
                      </span>{" "}
                      {question.explanation}
                    </li>
                  );
                })}
              </ol>
            </details>
          </div>

          {/* Roadmap */}
          <div className="min-w-0 p-6 sm:p-10">
            <h3 className="eyebrow text-gold-ink">Your first six weeks</h3>
            <p className="mt-2 text-[0.88rem] leading-6 text-ink-muted">{syllabus.summary}</p>
            <RoadmapTimeline weeks={syllabus.weeks} variant="compact" className="mt-7" />
          </div>
        </div>

        <footer className="flex flex-col gap-6 border-t border-hairline bg-ivory p-6 sm:p-10">
          <p className="max-w-2xl text-[12.5px] leading-5 text-ink-muted">
            This preliminary profile is confirmed, or adjusted, by faculty in your live Virtual Diagnostic Assessment.
            Your profile will be attached to your application automatically.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href={admissionsHref} variant="gold" arrow>
              Book my Virtual Diagnostic Assessment
            </ButtonLink>
            <ButtonLink href={whatsappHref} variant="outline" icon={<WhatsAppIcon size={16} />}>
              Discuss on WhatsApp
            </ButtonLink>
            <button type="button" onClick={onRestart} className={buttonClasses("outline", "md")}>
              <RotateCcw aria-hidden className="size-4" />
              Retake
            </button>
          </div>
        </footer>
      </article>
    </motion.div>
  );
}
