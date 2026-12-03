import { getSyllabus } from "@/content/syllabi";
import type { TrackId } from "@/content/tracks";
import { toRoman } from "@/lib/music";

/**
 * Admissions: shared option lists, types and validation.
 * Imported by both the browser form (inline errors) and /api/admissions (the
 * authority), so client and server always agree. Contains no secrets.
 */

export const TRACK_OPTIONS = [
  { value: "track-1", label: "Track I · Quranic Vocal Science & the 8 Maqāmāt" },
  { value: "track-2", label: "Track II · Classical Arabic Philology & Spoken Mastery" },
  { value: "track-3", label: "Track III · Classical Shariah Sciences & Logic" },
  { value: "undecided", label: "Not yet decided: please advise me" },
] as const;

export const FACULTY_OPTIONS = [
  { value: "academic-director", label: "The Academic Director" },
  { value: "senior-scholar", label: "Senior Author-Scholar" },
  { value: "male-faculty", label: "Male Faculty" },
  { value: "female-faculty", label: "Female Faculty" },
  { value: "no-preference", label: "No preference" },
] as const;

export const LEVEL_OPTIONS = [
  { value: "foundational", label: "Foundational", hint: "New to the subject, or rebuilding the basics" },
  { value: "intermediate", label: "Intermediate", hint: "Sound basics, ready to consolidate" },
  { value: "executive", label: "Executive", hint: "Established, seeking refinement and mastery" },
  { value: "unsure", label: "Not sure", hint: "Please assess me" },
] as const;

export const DAY_OPTIONS = [
  { value: "mon", label: "Mon" },
  { value: "tue", label: "Tue" },
  { value: "wed", label: "Wed" },
  { value: "thu", label: "Thu" },
  { value: "fri", label: "Fri" },
  { value: "sat", label: "Sat" },
  { value: "sun", label: "Sun" },
] as const;

export const WINDOW_OPTIONS = [
  { value: "early", label: "Early morning", hint: "before 08:00" },
  { value: "morning", label: "Morning", hint: "08:00–12:00" },
  { value: "afternoon", label: "Afternoon", hint: "12:00–17:00" },
  { value: "evening", label: "Evening", hint: "17:00–21:00" },
  { value: "late", label: "Late evening", hint: "after 21:00" },
] as const;

export const SESSIONS_OPTIONS = [1, 2, 3, 5] as const;

export type TrackChoice = (typeof TRACK_OPTIONS)[number]["value"];
export type FacultyChoice = (typeof FACULTY_OPTIONS)[number]["value"];
export type LevelChoice = (typeof LEVEL_OPTIONS)[number]["value"];
export type DayChoice = (typeof DAY_OPTIONS)[number]["value"];
export type WindowChoice = (typeof WINDOW_OPTIONS)[number]["value"];
export type SessionsChoice = (typeof SESSIONS_OPTIONS)[number];

/** Compact result of the Self-Diagnostic, attached to an application. */
export interface DiagnosticSummary {
  version: 1;
  track: TrackId;
  syllabusCode: string;
  suite: string;
  tier: 1 | 2 | 3;
  tierName: string;
  scores: {
    reading: number;
    grammar: number;
    vocal: number | null;
    commitment: number;
    readiness: number;
  };
  quiz: { correct: number; total: number };
  completedAt: string;
}

export interface AdmissionsInput {
  fullName: string;
  email: string;
  whatsapp: string;
  country: string;
  timezone: string;
  track: TrackChoice;
  facultyPreference: FacultyChoice;
  currentLevel: LevelChoice;
  days: DayChoice[];
  windows: WindowChoice[];
  sessionsPerWeek: SessionsChoice | null;
  notes: string;
  consent: boolean;
  diagnostic: DiagnosticSummary | null;
  /** Honeypot: real visitors never fill this in. */
  website: string;
}

export type AdmissionsField = Exclude<keyof AdmissionsInput, "diagnostic" | "website">;
export type FieldErrors = Partial<Record<AdmissionsField, string>>;

/** JSON returned by POST /api/admissions. */
export interface AdmissionsResponse {
  ok: boolean;
  referenceId?: string;
  /** Saved in the database. */
  stored?: boolean;
  /** Receipt emailed to the applicant. */
  emailed?: boolean;
  /** True when the Institute has received the application (stored or notified by email). */
  delivered?: boolean;
  mode?: "live" | "demo";
  error?: "invalid-json" | "payload-too-large" | "rate-limited" | "validation";
  errors?: FieldErrors;
  message?: string;
}

export const REFERENCE_PREFIX = "RIW-REQ-";
/** Session-storage key used to hand the diagnostic result to the admissions form. */
export const PLACEMENT_STORAGE_KEY = "riwayah:placement";

const LIMITS = { name: 120, email: 160, country: 80, notes: 1500 } as const;

export function isValidTimeZone(value: string): boolean {
  if (!value) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function normaliseWhatsApp(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

function isOptionValue<O extends { readonly value: string }>(options: readonly O[], value: unknown): value is O["value"] {
  return options.some((option) => option.value === value);
}

function isSessionsChoice(value: unknown): value is SessionsChoice {
  return (SESSIONS_OPTIONS as readonly unknown[]).includes(value);
}

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

const score = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : null;

/** Accepts only a well-formed diagnostic summary; anything else becomes null. */
export function sanitiseDiagnostic(raw: unknown): DiagnosticSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  const syllabus = typeof value.syllabusCode === "string" ? getSyllabus(value.syllabusCode) : undefined;
  const scores = (value.scores ?? {}) as Record<string, unknown>;
  const quiz = (value.quiz ?? {}) as Record<string, unknown>;
  const tier = value.tier;
  if (!syllabus || (tier !== 1 && tier !== 2 && tier !== 3)) return null;
  const reading = score(scores.reading);
  const grammar = score(scores.grammar);
  const commitment = score(scores.commitment);
  const readiness = score(scores.readiness);
  if (reading === null || grammar === null || commitment === null || readiness === null) return null;
  return {
    version: 1,
    track: syllabus.track,
    syllabusCode: syllabus.code,
    suite: syllabus.title,
    tier,
    tierName: text(value.tierName, 40),
    scores: { reading, grammar, vocal: score(scores.vocal), commitment, readiness },
    quiz: {
      correct: Math.max(0, Math.min(10, Number(quiz.correct) || 0)),
      total: Math.max(0, Math.min(10, Number(quiz.total) || 0)),
    },
    completedAt: text(value.completedAt, 40),
  };
}

/** Validates and normalises an application. Used by the form and by the API. */
export function validateAdmissions(raw: unknown): { ok: true; data: AdmissionsInput } | { ok: false; errors: FieldErrors } {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const fullName = text(input.fullName, LIMITS.name);
  if (fullName.length < 2) errors.fullName = "Please enter your full name.";

  const email = text(input.email, LIMITS.email).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Please enter a valid email address.";

  const whatsapp = normaliseWhatsApp(typeof input.whatsapp === "string" ? input.whatsapp : "");
  if (!/^\+?\d{7,15}$/.test(whatsapp)) errors.whatsapp = "Please include your country code, e.g. +971 50 123 4567.";

  const country = text(input.country, LIMITS.country);
  if (country.length < 2) errors.country = "Please tell us your country of residence.";

  const timezone = text(input.timezone, 64);
  if (!isValidTimeZone(timezone)) errors.timezone = "Please choose your time zone.";

  const track = input.track;
  if (!isOptionValue(TRACK_OPTIONS, track)) errors.track = "Please choose a primary track.";

  const facultyPreference = input.facultyPreference;
  if (!isOptionValue(FACULTY_OPTIONS, facultyPreference)) errors.facultyPreference = "Please choose a faculty preference.";

  const currentLevel = input.currentLevel;
  if (!isOptionValue(LEVEL_OPTIONS, currentLevel)) errors.currentLevel = "Please choose your current level.";

  const days: DayChoice[] = Array.isArray(input.days)
    ? input.days.filter((day): day is DayChoice => isOptionValue(DAY_OPTIONS, day))
    : [];
  if (days.length === 0) errors.days = "Please choose at least one day.";

  const windows: WindowChoice[] = Array.isArray(input.windows)
    ? input.windows.filter((window): window is WindowChoice => isOptionValue(WINDOW_OPTIONS, window))
    : [];
  if (windows.length === 0) errors.windows = "Please choose at least one time of day.";

  const sessions = Number(input.sessionsPerWeek);
  const sessionsPerWeek = isSessionsChoice(sessions) ? sessions : null;

  const notes = typeof input.notes === "string" ? input.notes.trim().slice(0, LIMITS.notes) : "";

  const consent = input.consent === true;
  if (!consent) errors.consent = "Please confirm that you have read the privacy policy.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      fullName,
      email,
      whatsapp,
      country,
      timezone,
      track: track as TrackChoice,
      facultyPreference: facultyPreference as FacultyChoice,
      currentLevel: currentLevel as LevelChoice,
      days: Array.from(new Set(days)),
      windows: Array.from(new Set(windows)),
      sessionsPerWeek,
      notes,
      consent,
      diagnostic: sanitiseDiagnostic(input.diagnostic),
      website: typeof input.website === "string" ? input.website : "",
    },
  };
}

export function labelOf<T extends string>(options: readonly { value: T; label: string }[], value: T): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

/** A plain-text summary of an application, for emails, WhatsApp and mailto fallbacks. */
export function summariseApplication(data: AdmissionsInput, referenceId?: string): string {
  const lines = [
    referenceId ? `Reference: ${referenceId}` : null,
    `Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `WhatsApp: ${data.whatsapp}`,
    `Country: ${data.country}`,
    `Time zone: ${data.timezone}`,
    `Primary track: ${labelOf(TRACK_OPTIONS, data.track)}`,
    `Preferred faculty: ${labelOf(FACULTY_OPTIONS, data.facultyPreference)}`,
    `Current level: ${labelOf(LEVEL_OPTIONS, data.currentLevel)}`,
    `Days: ${data.days.map((day) => labelOf(DAY_OPTIONS, day)).join(", ")}`,
    `Times: ${data.windows.map((window) => labelOf(WINDOW_OPTIONS, window)).join(", ")}`,
    data.sessionsPerWeek ? `Sessions per week: ${data.sessionsPerWeek}` : null,
    data.diagnostic
      ? `Placement profile: ${data.diagnostic.syllabusCode} · Tier ${toRoman(data.diagnostic.tier)} ${data.diagnostic.tierName} · ${data.diagnostic.suite}`
      : null,
    data.notes ? `Notes: ${data.notes}` : null,
  ];
  return lines.filter((line): line is string => line !== null).join("\n");
}
