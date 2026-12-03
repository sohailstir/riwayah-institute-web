"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PlacementResult } from "@/components/diagnostic/PlacementResult";
import { EASE_LUXE } from "@/components/motion/Reveal";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { ChipGroup, ChoiceGroup } from "@/components/ui/FormControls";
import {
  breathOptions,
  diagnosticSteps,
  goalOptions,
  grammarOptions,
  grammarQuiz,
  hifzOptions,
  horizonOptions,
  maqamOptions,
  readingOptions,
} from "@/content/diagnostic";
import { tracks, type TrackId } from "@/content/tracks";
import { FACULTY_OPTIONS, PLACEMENT_STORAGE_KEY, SESSIONS_OPTIONS, WINDOW_OPTIONS, type SessionsChoice } from "@/lib/admissions";
import { cn } from "@/lib/cn";
import { computePlacement, emptyAnswers, isStepComplete, toDiagnosticSummary, type DiagnosticAnswers } from "@/lib/placement";

interface DiagnosticEngineProps {
  retainerSessions: number;
  sessionMinutes: number;
  whatsappDigits: string;
}

const RESULT_STEP = diagnosticSteps.length;

const STEP_ERRORS = [
  "Please choose your primary track.",
  "Please answer both questions about your reading.",
  "Please choose your grammar level and answer all three questions (“Not sure” is a perfectly good answer).",
  "Please answer both questions about your voice.",
  "Please complete your schedule, goal and faculty preferences.",
];

/** The five-step Self-Diagnostic & Placement engine. */
export function DiagnosticEngine({ retainerSessions, sessionMinutes, whatsappDigits }: DiagnosticEngineProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<DiagnosticAnswers>(emptyAnswers);
  const [showError, setShowError] = useState(false);
  const [timezone, setTimezone] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch {
      setTimezone(null);
    }
  }, []);

  const profile = useMemo(
    () => (step === RESULT_STEP ? computePlacement(answers, { retainerSessions }) : null),
    [step, answers, retainerSessions],
  );

  // Hand the result to the admissions form (same browser session only).
  useEffect(() => {
    if (!profile) return;
    try {
      window.sessionStorage.setItem(PLACEMENT_STORAGE_KEY, JSON.stringify(toDiagnosticSummary(profile)));
    } catch {
      /* storage unavailable: the query string still carries the essentials */
    }
  }, [profile]);

  const update = <K extends keyof DiagnosticAnswers>(key: K, value: DiagnosticAnswers[K]) => {
    setAnswers((previous) => ({ ...previous, [key]: value }));
    setShowError(false);
  };

  const goTo = (next: number) => {
    setStep(next);
    setShowError(false);
    window.requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const next = () => {
    if (!isStepComplete(step, answers)) {
      setShowError(true);
      return;
    }
    goTo(step + 1);
  };

  const restart = () => {
    setAnswers(emptyAnswers);
    goTo(0);
  };

  const trackOptions = tracks.map((track) => ({ value: track.id, label: `${track.numeral}. ${track.title}`, hint: track.strapline }));
  const sessionsOptions = SESSIONS_OPTIONS.map((count) => ({
    value: String(count),
    label: `${count} ${count === 1 ? "session" : "sessions"} a week`,
    hint: `${count * sessionMinutes} minutes of instruction`,
  }));

  return (
    <div ref={topRef} className="scroll-mt-28">
      {step < RESULT_STEP && (
        <>
          <ol className="grid grid-cols-5 gap-2" aria-label="Progress">
            {diagnosticSteps.map((item, index) => {
              const state = index < step ? "done" : index === step ? "current" : "upcoming";
              return (
                <li key={item.title} aria-current={state === "current" ? "step" : undefined}>
                  <span
                    className={cn(
                      "block h-1 rounded-full transition-colors duration-500",
                      state === "upcoming" ? "bg-hairline" : "bg-gold",
                    )}
                  />
                  <span className="mt-3 flex items-center gap-2">
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-full font-display text-[13px] transition-colors duration-500",
                        state === "done" && "bg-gold text-forest",
                        state === "current" && "bg-heritage text-ivory",
                        state === "upcoming" && "bg-white text-ink-muted ring-1 ring-inset ring-hairline",
                      )}
                    >
                      {state === "done" ? <Check aria-hidden className="size-3.5" /> : item.numeral}
                    </span>
                    <span className={cn("hidden text-[12.5px] font-semibold sm:inline", state === "upcoming" ? "text-ink-muted" : "text-heritage")}>
                      {item.title}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-10 bg-white p-6 ring-1 ring-hairline-gold sm:p-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.4, ease: EASE_LUXE }}
              >
                <p className="eyebrow text-gold-ink">
                  Step {diagnosticSteps[step].numeral} of V · {diagnosticSteps[step].title}
                </p>
                <p className="mt-3 font-display text-3xl font-semibold leading-tight text-heritage sm:text-4xl">
                  {diagnosticSteps[step].description}
                </p>

                <div className="mt-10 space-y-10">
                  {step === 0 && (
                    <>
                      <ChoiceGroup<TrackId>
                        name="track"
                        legend="Which track would you like to study first?"
                        required
                        options={trackOptions}
                        value={answers.track}
                        onChange={(value) => setAnswers((previous) => ({ ...previous, track: value, goals: [] }))}
                        layout="grid grid-cols-1 gap-3 lg:grid-cols-3"
                      />
                      {answers.track && (
                        <ChipGroup
                          name="goals"
                          legend="What would you most like to achieve?"
                          hint="Choose any that apply"
                          options={goalOptions[answers.track]}
                          values={answers.goals}
                          onChange={(values) => update("goals", values)}
                        />
                      )}
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <ChoiceGroup
                        name="reading"
                        legend="How do you read the Arabic script and the Quran today?"
                        required
                        options={readingOptions}
                        value={answers.reading}
                        onChange={(value) => update("reading", value)}
                        layout="grid grid-cols-1 gap-2.5"
                      />
                      <ChoiceGroup
                        name="hifz"
                        legend="How much of the Quran have you memorised?"
                        required
                        options={hifzOptions}
                        value={answers.hifz}
                        onChange={(value) => update("hifz", value)}
                        layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
                      />
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <ChoiceGroup
                        name="grammar"
                        legend="How far have you studied Arabic grammar?"
                        required
                        options={grammarOptions}
                        value={answers.grammar}
                        onChange={(value) => update("grammar", value)}
                        layout="grid grid-cols-1 gap-2.5"
                      />
                      <div>
                        <p className="text-[13px] font-semibold text-heritage">A three-question check</p>
                        <p className="mt-1 text-[12.5px] text-ink-muted">
                          Answer honestly: “Not sure” helps us place you just as accurately as a guess.
                        </p>
                        <div className="mt-5 space-y-5">
                          {grammarQuiz.map((question, index) => (
                            <div key={question.id} className="bg-parchment/60 p-5 ring-1 ring-inset ring-hairline-gold sm:p-6">
                              <p lang="ar" dir="rtl" className="text-center font-arabic text-3xl leading-loose text-heritage">
                                {question.arabic}
                              </p>
                              <ChoiceGroup
                                className="mt-4"
                                name={`quiz-${question.id}`}
                                legend={`${index + 1}. ${question.prompt}`}
                                required
                                options={question.options}
                                value={answers.quiz[question.id] ?? null}
                                onChange={(value) => update("quiz", { ...answers.quiz, [question.id]: value })}
                                layout="grid grid-cols-1 gap-2 sm:grid-cols-2"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <ChoiceGroup
                        name="breath"
                        legend="How long can you sustain one steady note on a single breath?"
                        required
                        options={breathOptions}
                        value={answers.breath}
                        onChange={(value) => update("breath", value)}
                        layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
                      />
                      <p className="-mt-6 text-[12.5px] text-ink-muted">
                        Not sure? Hold a note against the reference Qarār in the{" "}
                        <Link href="/conservatory" target="_blank" className="font-semibold text-heritage underline decoration-gold underline-offset-4">
                          Conservatory’s Tone Lab
                        </Link>{" "}
                        (opens in a new tab), then return here.
                      </p>
                      <ChoiceGroup
                        name="maqam"
                        legend="What is your experience of the maqāmāt?"
                        required
                        options={maqamOptions}
                        value={answers.maqam}
                        onChange={(value) => update("maqam", value)}
                        layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                      />
                    </>
                  )}

                  {step === 4 && (
                    <>
                      <ChoiceGroup
                        name="sessions"
                        legend={`How many ${sessionMinutes}-minute sessions a week suit you?`}
                        required
                        options={sessionsOptions}
                        value={answers.sessionsPerWeek ? String(answers.sessionsPerWeek) : null}
                        onChange={(value) => update("sessionsPerWeek", Number(value) as SessionsChoice)}
                        layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
                      />
                      <ChipGroup
                        name="windows"
                        legend="When are you usually free?"
                        hint={timezone ? `In your time zone: ${timezone}` : "In your local time"}
                        required
                        options={WINDOW_OPTIONS}
                        values={answers.windows}
                        onChange={(values) => update("windows", values)}
                      />
                      <ChoiceGroup
                        name="horizon"
                        legend="What kind of commitment do you have in mind?"
                        required
                        options={horizonOptions}
                        value={answers.horizon}
                        onChange={(value) => update("horizon", value)}
                        layout="grid grid-cols-1 gap-2.5 lg:grid-cols-3"
                      />
                      <ChoiceGroup
                        name="faculty"
                        legend="Do you have a faculty preference?"
                        required
                        options={FACULTY_OPTIONS}
                        value={answers.faculty}
                        onChange={(value) => update("faculty", value)}
                        layout="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
                      />
                    </>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {showError && (
              <p role="alert" className="mt-8 border-l-2 border-oxblood pl-4 text-[13px] text-oxblood">
                {STEP_ERRORS[step]}
              </p>
            )}

            <div className="mt-10 flex flex-col-reverse gap-3 border-t border-hairline pt-8 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                disabled={step === 0}
                className={buttonClasses("outline", "md")}
              >
                <ArrowLeft aria-hidden className="size-4" />
                Back
              </button>
              <button type="button" onClick={next} className={buttonClasses(step === RESULT_STEP - 1 ? "gold" : "primary", "md")}>
                {step === RESULT_STEP - 1 ? "Reveal my placement" : "Continue"}
                <ArrowRight aria-hidden className="size-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {profile && (
        <PlacementResult
          profile={profile}
          answers={answers}
          sessionMinutes={sessionMinutes}
          retainerSessions={retainerSessions}
          whatsappDigits={whatsappDigits}
          onRestart={restart}
        />
      )}
    </div>
  );
}
