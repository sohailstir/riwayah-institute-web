import {
  grammarQuiz,
  type BreathLevel,
  type GrammarLevel,
  type HifzLevel,
  type Horizon,
  type MaqamLevel,
  type ReadingLevel,
} from "@/content/diagnostic";
import { getSyllabus, tiers, type Syllabus, type Tier, type TierLevel } from "@/content/syllabi";
import { tracks, type TrackId } from "@/content/tracks";
import {
  FACULTY_OPTIONS,
  labelOf,
  type DiagnosticSummary,
  type FacultyChoice,
  type SessionsChoice,
  type WindowChoice,
} from "@/lib/admissions";

/**
 * The Preliminary Institutional Placement engine.
 * A pure, deterministic function from diagnostic answers to a placement
 * profile: tier, suite (syllabus code), cadence and faculty. The live
 * Virtual Diagnostic Assessment confirms or adjusts it.
 */

export interface DiagnosticAnswers {
  track: TrackId | null;
  goals: string[];
  reading: ReadingLevel | null;
  hifz: HifzLevel | null;
  grammar: GrammarLevel | null;
  quiz: Record<string, string>;
  breath: BreathLevel | null;
  maqam: MaqamLevel | null;
  sessionsPerWeek: SessionsChoice | null;
  windows: WindowChoice[];
  horizon: Horizon | null;
  faculty: FacultyChoice | null;
}

export const emptyAnswers: DiagnosticAnswers = {
  track: null,
  goals: [],
  reading: null,
  hifz: null,
  grammar: null,
  quiz: {},
  breath: null,
  maqam: null,
  sessionsPerWeek: null,
  windows: [],
  horizon: null,
  faculty: null,
};

export interface PlacementProfile {
  track: (typeof tracks)[number];
  tier: Tier;
  syllabus: Syllabus;
  /** A preparatory suite recommended alongside the main placement. */
  pairing: Syllabus | null;
  scores: { reading: number; grammar: number; vocal: number | null; commitment: number; readiness: number };
  quiz: { correct: number; total: number };
  cadence: { sessionsPerWeek: number; sessionsInRoadmap: number; retainerWeeks: number };
  faculty: { value: FacultyChoice; label: string; note: string };
  observations: string[];
}

const READING: Record<ReadingLevel, number> = { none: 0, letters: 25, "fluent-errors": 55, "fluent-sound": 80, certified: 100 };
const HIFZ: Record<HifzLevel, number> = { none: 0, amma: 10, "1-5": 25, "6-15": 45, "16-29": 70, complete: 100 };
const GRAMMAR: Record<GrammarLevel, number> = { none: 0, basics: 25, simple: 50, primer: 75, advanced: 100 };
const BREATH: Record<Exclude<BreathLevel, "untested">, number> = { "under-5": 15, "5-10": 40, "10-20": 70, "over-20": 95 };
const MAQAM: Record<Exclude<MaqamLevel, "skip">, number> = { none: 0, recognise: 35, "two-three": 70, modulate: 100 };
const SESSIONS: Record<SessionsChoice, number> = { 1: 35, 2: 60, 3: 80, 5: 100 };
const HORIZON_BONUS: Record<Horizon, number> = { "six-weeks": 0, term: 5, "long-term": 10 };

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

function tierFor(readiness: number): TierLevel {
  if (readiness >= 75) return 3;
  if (readiness >= 40) return 2;
  return 1;
}

function requireSyllabus(code: string): Syllabus {
  const syllabus = getSyllabus(code);
  if (!syllabus) throw new Error(`Syllabus ${code} is missing from the catalogue.`);
  return syllabus;
}

export function gradeQuiz(answers: Record<string, string>): { correct: number; total: number } {
  const correct = grammarQuiz.filter((question) => answers[question.id] === question.answer).length;
  return { correct, total: grammarQuiz.length };
}

/** True when the answers needed for a step are present. */
export function isStepComplete(step: number, answers: DiagnosticAnswers): boolean {
  switch (step) {
    case 0:
      return answers.track !== null;
    case 1:
      return answers.reading !== null && answers.hifz !== null;
    case 2:
      return answers.grammar !== null && grammarQuiz.every((question) => Boolean(answers.quiz[question.id]));
    case 3:
      return answers.breath !== null && answers.maqam !== null;
    case 4:
      return answers.sessionsPerWeek !== null && answers.windows.length > 0 && answers.horizon !== null && answers.faculty !== null;
    default:
      return false;
  }
}

export function computePlacement(answers: DiagnosticAnswers, options: { retainerSessions: number }): PlacementProfile {
  const trackId: TrackId = answers.track ?? "track-1";
  const track = tracks.find((item) => item.id === trackId) ?? tracks[0];
  const goals = new Set(answers.goals);

  const reading = READING[answers.reading ?? "none"];
  const hifz = HIFZ[answers.hifz ?? "none"];
  const quiz = gradeQuiz(answers.quiz);
  const grammar = clamp(0.7 * GRAMMAR[answers.grammar ?? "none"] + 0.3 * ((quiz.correct / quiz.total) * 100));

  const breath = answers.breath && answers.breath !== "untested" ? BREATH[answers.breath] : null;
  const maqam = answers.maqam && answers.maqam !== "skip" ? MAQAM[answers.maqam] : null;
  const vocal = maqam === null ? breath : breath === null ? maqam : clamp(0.4 * breath + 0.6 * maqam);

  const sessionsPerWeek = answers.sessionsPerWeek ?? 2;
  const commitment = clamp(SESSIONS[sessionsPerWeek] + HORIZON_BONUS[answers.horizon ?? "six-weeks"]);

  let readiness: number;
  let syllabus: Syllabus;
  let pairing: Syllabus | null = null;
  const observations: string[] = [];

  if (trackId === "track-1") {
    readiness = clamp(vocal === null ? reading : 0.45 * reading + 0.55 * vocal);
    const level = tierFor(readiness);
    const onlyHifz = goals.size > 0 && [...goals].every((goal) => goal === "hifz");
    if (reading <= 25) {
      syllabus = requireSyllabus("RIW-SYL-101");
      readiness = Math.min(readiness, 39);
      observations.push("Fluent reading of the muṣḥaf comes first: your roadmap opens with articulation and Nāẓirah.");
    } else if (onlyHifz || (goals.has("hifz") && !goals.has("maqamat") && !goals.has("adhan"))) {
      syllabus = requireSyllabus("RIW-SYL-102");
      readiness = clamp(0.5 * readiness + 0.5 * hifz);
      observations.push("Your memorisation plan will set a daily sabaq with structured sabqī and manzil revision.");
    } else if (level === 3) {
      syllabus = requireSyllabus("RIW-SYL-105");
      observations.push("Your breath and maqām experience place you in the advanced vocal suite.");
    } else if (level === 2 && (goals.has("maqamat") || goals.has("adhan") || (vocal ?? 0) >= 30)) {
      syllabus = requireSyllabus("RIW-SYL-104");
      observations.push("Your roadmap begins with breath and register work, then introduces Bayātī, the home maqām.");
    } else {
      syllabus = requireSyllabus("RIW-SYL-103");
      observations.push("Precise articulation will be refined before melodic work begins.");
    }
  } else if (trackId === "track-2") {
    readiness = clamp(0.75 * grammar + 0.25 * reading);
    const level = tierFor(readiness);
    const onlySpoken = goals.size > 0 && [...goals].every((goal) => goal === "spoken");
    if (onlySpoken) {
      syllabus = requireSyllabus("RIW-SYL-204");
      observations.push("Spoken Khaleeji is taught alongside the Fuṣḥā structures that underpin it.");
    } else {
      syllabus = requireSyllabus(level === 3 ? "RIW-SYL-203" : level === 2 ? "RIW-SYL-202" : "RIW-SYL-201");
      observations.push(
        level === 1
          ? "Your roadmap builds the grammatical architecture of Arabic from the ground up."
          : level === 2
            ? "You are ready for full classical iʿrāb and the derived verb forms."
            : "Your grammar supports advanced study of rhetoric and classical literature.",
      );
    }
  } else {
    readiness = clamp(0.55 * grammar + 0.3 * reading + 0.15 * commitment);
    // Classical text immersion presupposes Arabic: weak grammar caps the tier.
    if (grammar < 40) readiness = Math.min(readiness, 39);
    const level = tierFor(readiness);
    syllabus = requireSyllabus(level === 3 ? "RIW-SYL-303" : level === 2 ? "RIW-SYL-302" : "RIW-SYL-301");
    if (grammar < 40) {
      pairing = requireSyllabus("RIW-SYL-201");
      observations.push("Classical texts require Arabic: we recommend pairing this track with Arabic Foundations.");
    } else {
      observations.push("Your Arabic supports reading the Shariah sciences in their primary texts.");
    }
  }

  // The tier always follows the (capped) readiness score.
  const tier = tiers[tierFor(readiness)];

  observations.push(
    `Grammar check: ${quiz.correct} of ${quiz.total} correct${
      quiz.correct === quiz.total ? ", a sound foundation." : ". Your assessor will revisit the remaining points."
    }`,
  );

  const sessionsInRoadmap = sessionsPerWeek * 6;
  const retainerWeeks = Math.max(1, Math.round((options.retainerSessions / sessionsPerWeek) * 10) / 10);

  const facultyValue: FacultyChoice = answers.faculty ?? "no-preference";
  const defaultNote =
    trackId === "track-3"
      ? "Senior Scholar & Published Author Faculty lead the classical sciences."
      : "Matched by the Academic Director to your track and level.";
  const facultyNote =
    facultyValue === "no-preference"
      ? defaultNote
      : facultyValue === "female-faculty" || facultyValue === "male-faculty"
        ? "Same-gender instruction, available at every level."
        : facultyValue === "senior-scholar"
          ? "Senior faculty lead classical text immersion."
          : "Subject to the Director’s availability.";

  return {
    track,
    tier,
    syllabus,
    pairing,
    scores: { reading, grammar, vocal, commitment, readiness },
    quiz,
    cadence: { sessionsPerWeek, sessionsInRoadmap, retainerWeeks },
    faculty: { value: facultyValue, label: labelOf(FACULTY_OPTIONS, facultyValue), note: facultyNote },
    observations,
  };
}

/** The compact form attached to an application. */
export function toDiagnosticSummary(profile: PlacementProfile, completedAt = new Date()): DiagnosticSummary {
  return {
    version: 1,
    track: profile.track.id,
    syllabusCode: profile.syllabus.code,
    suite: profile.syllabus.title,
    tier: profile.tier.level,
    tierName: profile.tier.name,
    scores: profile.scores,
    quiz: profile.quiz,
    completedAt: completedAt.toISOString(),
  };
}
