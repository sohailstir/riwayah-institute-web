import type { TrackId } from "@/content/tracks";

/**
 * The five-step Self-Diagnostic: questions and options. Scoring lives in
 * src/lib/placement.ts. Option values are stable keys; labels may be edited.
 */

export type ReadingLevel = "none" | "letters" | "fluent-errors" | "fluent-sound" | "certified";
export type HifzLevel = "none" | "amma" | "1-5" | "6-15" | "16-29" | "complete";
export type GrammarLevel = "none" | "basics" | "simple" | "primer" | "advanced";
export type BreathLevel = "under-5" | "5-10" | "10-20" | "over-20" | "untested";
export type MaqamLevel = "none" | "recognise" | "two-three" | "modulate" | "skip";
export type Horizon = "six-weeks" | "term" | "long-term";

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export const diagnosticSteps = [
  { numeral: "I", title: "Track", description: "Your primary course of study and what you hope to achieve." },
  { numeral: "II", title: "Reading", description: "Your reading of the Arabic script and of the Quran." },
  { numeral: "III", title: "Grammar", description: "Your grammatical foundation, with a three-question check." },
  { numeral: "IV", title: "Voice", description: "Your breath, pitch and experience of the maqāmāt." },
  { numeral: "V", title: "Schedule", description: "Your weekly availability, goals and preferred faculty." },
] as const;

export const goalOptions: Record<TrackId, Option<string>[]> = {
  "track-1": [
    { value: "maqamat", label: "Tilāwah with the maqāmāt" },
    { value: "adhan", label: "The Adhān" },
    { value: "hifz", label: "Ḥifẓ (memorisation)" },
    { value: "tajwid", label: "Tajwīd and correct reading" },
  ],
  "track-2": [
    { value: "texts", label: "Reading classical texts" },
    { value: "grammar", label: "Grammar and iʿrāb" },
    { value: "rhetoric", label: "Rhetoric and literature" },
    { value: "spoken", label: "Spoken Gulf (Khaleeji) Arabic" },
  ],
  "track-3": [
    { value: "fiqh", label: "Fiqh and its legal theory" },
    { value: "hadith", label: "The Hadith sciences" },
    { value: "tafsir-aqidah", label: "Tafsīr and ʿAqīdah" },
    { value: "logic", label: "Classical logic (Manṭiq)" },
  ],
};

export const readingOptions: Option<ReadingLevel>[] = [
  { value: "none", label: "I cannot yet read the Arabic script" },
  { value: "letters", label: "I read slowly, letter by letter" },
  { value: "fluent-errors", label: "I read fluently, with some Tajwīd errors" },
  { value: "fluent-sound", label: "I read fluently, with sound Tajwīd" },
  { value: "certified", label: "I recite with a teacher’s certification (ijāzah) or equivalent" },
];

export const hifzOptions: Option<HifzLevel>[] = [
  { value: "none", label: "None yet" },
  { value: "amma", label: "Juzʾ ʿAmma or less" },
  { value: "1-5", label: "1–5 ajzāʾ" },
  { value: "6-15", label: "6–15 ajzāʾ" },
  { value: "16-29", label: "16–29 ajzāʾ" },
  { value: "complete", label: "The complete Quran" },
];

export const grammarOptions: Option<GrammarLevel>[] = [
  { value: "none", label: "No formal study yet" },
  { value: "basics", label: "The basics: nouns, verbs and particles" },
  { value: "simple", label: "I can parse simple sentences" },
  { value: "primer", label: "I have studied a primer such as al-Ājurrūmiyyah" },
  { value: "advanced", label: "Advanced texts such as Qaṭr al-Nadā or the Alfiyyah" },
];

export interface QuizQuestion {
  id: string;
  prompt: string;
  /** Arabic phrase shown prominently with the question. */
  arabic: string;
  options: Option<string>[];
  answer: string;
  explanation: string;
}

export const grammarQuiz: QuizQuestion[] = [
  {
    id: "case",
    prompt: "In this sentence (‘the student went’), what is the case of الطَّالِبُ?",
    arabic: "ذَهَبَ الطَّالِبُ",
    options: [
      { value: "marfu", label: "Marfūʿ (nominative)" },
      { value: "mansub", label: "Manṣūb (accusative)" },
      { value: "majrur", label: "Majrūr (genitive)" },
      { value: "unsure", label: "Not sure" },
    ],
    answer: "marfu",
    explanation: "It is the doer of the verb (fāʿil), and the fāʿil is always marfūʿ.",
  },
  {
    id: "root",
    prompt: "What is the three-letter root of مَكْتَبَة (library)?",
    arabic: "مَكْتَبَة",
    options: [
      { value: "ktb", label: "ك ت ب" },
      { value: "mkt", label: "م ك ت" },
      { value: "tba", label: "ت ب ة" },
      { value: "unsure", label: "Not sure" },
    ],
    answer: "ktb",
    explanation: "The mīm and the tāʾ marbūṭah are added letters; the root is k-t-b, ‘to write’.",
  },
  {
    id: "inna",
    prompt: "Why is the Divine Name manṣūb in this phrase?",
    arabic: "إِنَّ اللَّهَ غَفُورٌ",
    options: [
      { value: "ism-inna", label: "It is the noun (ism) of inna" },
      { value: "object", label: "It is the object of a verb" },
      { value: "preposition", label: "It follows a preposition" },
      { value: "unsure", label: "Not sure" },
    ],
    answer: "ism-inna",
    explanation: "Inna and its sisters make their noun manṣūb and their predicate marfūʿ.",
  },
];

export const breathOptions: Option<BreathLevel>[] = [
  { value: "under-5", label: "Under 5 seconds" },
  { value: "5-10", label: "5 to 10 seconds" },
  { value: "10-20", label: "10 to 20 seconds" },
  { value: "over-20", label: "More than 20 seconds" },
  { value: "untested", label: "I haven’t tried" },
];

export const maqamOptions: Option<MaqamLevel>[] = [
  { value: "none", label: "None yet" },
  { value: "recognise", label: "I recognise one or two by ear" },
  { value: "two-three", label: "I can recite in two or three maqāmāt" },
  { value: "modulate", label: "I move between several maqāmāt with control" },
  { value: "skip", label: "Not relevant to my studies" },
];

export const horizonOptions: Option<Horizon>[] = [
  { value: "six-weeks", label: "A focused six-week intensive" },
  { value: "term", label: "A full term of about three months" },
  { value: "long-term", label: "Long-term study of a year or more" },
];
