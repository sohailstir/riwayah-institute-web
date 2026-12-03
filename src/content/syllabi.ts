import type { TrackId } from "@/content/tracks";

/**
 * The syllabus catalogue. Each RIW-SYL code is a modular suite with a
 * six-week roadmap. The Self-Diagnostic assigns one of these codes as the
 * student's batch, the Programs page shows samples, and enrolment roadmaps
 * (Stage 3) are seeded from the same weeks.
 *
 * Wording, set texts and weekly content are editable here.
 */

export type TierLevel = 1 | 2 | 3;

export interface Tier {
  level: TierLevel;
  numeral: "I" | "II" | "III";
  name: string;
  arabic: string;
  meaning: string;
  /** The public level label used across the site. */
  levelLabel: "Foundational" | "Intermediate" | "Executive";
  description: string;
}

export const tiers: Record<TierLevel, Tier> = {
  1: {
    level: 1,
    numeral: "I",
    name: "Al-Taʾsīs",
    arabic: "التأسيس",
    meaning: "Foundation",
    levelLabel: "Foundational",
    description: "Laying sound foundations: correct articulation, reading and first principles, built slowly and well.",
  },
  2: {
    level: 2,
    numeral: "II",
    name: "Al-Tamkīn",
    arabic: "التمكين",
    meaning: "Consolidation",
    levelLabel: "Intermediate",
    description: "Consolidating command of the discipline: rules internalised, texts read with growing independence.",
  },
  3: {
    level: 3,
    numeral: "III",
    name: "Al-Itqān",
    arabic: "الإتقان",
    meaning: "Mastery",
    levelLabel: "Executive",
    description: "Refinement towards mastery: advanced texts and performance under the close supervision of senior faculty.",
  },
};

export interface RoadmapWeek {
  title: string;
  objective: string;
  /** The Tajwīd, vocal or philological focus of the week. */
  focus: string;
  deliverable: string;
}

export interface Syllabus {
  code: string;
  track: TrackId;
  tier: TierLevel;
  title: string;
  summary: string;
  texts?: string[];
  weeks: RoadmapWeek[];
}

const w = (title: string, objective: string, focus: string, deliverable: string): RoadmapWeek => ({
  title,
  objective,
  focus,
  deliverable,
});

export const syllabi: Syllabus[] = [
  /* ── Track I · Quranic Vocal Science & the 8 Maqāmāt ─────────────── */
  {
    code: "RIW-SYL-101",
    track: "track-1",
    tier: 1,
    title: "Foundations of Recitation: Nāẓirah & Tajwīd",
    summary: "From the Arabic letters to fluent reading of the muṣḥaf: articulation, vowels and the first rules of Tajwīd.",
    texts: ["Al-Qāʿidah al-Nūrāniyyah", "Tuḥfat al-Aṭfāl"],
    weeks: [
      w("The letters and their points of articulation", "Pronounce every letter from its correct makhraj.", "Makhārij of the throat, tongue and lips", "Recorded recitation of the alphabet"),
      w("Vowels, sukūn and shaddah", "Join letters into words with the correct vowels.", "Ḥarakāt and the joining of syllables", "Reading drill of twenty joined words"),
      w("Long vowels and natural elongation", "Hold the natural madd for its full two counts.", "Madd ṭabīʿī", "Audio submission: Sūrat al-Fātiḥah"),
      w("Nūn sākinah and tanwīn", "Recognise and apply the four rules in recitation.", "Iẓhār, idghām, iqlāb and ikhfāʾ", "Rule-identification worksheet on Juzʾ ʿAmma"),
      w("Mīm sākinah, ghunnah and qalqalah", "Apply nasalisation and the echoing letters cleanly.", "Ghunnah and qalqalah", "Audio submission: Sūrat al-Ikhlāṣ to al-Nās"),
      w("Fluent reading from the muṣḥaf", "Read a continuous passage with correct pauses.", "Waqf and continuous Nāẓirah", "Assessed recitation of an unseen page"),
    ],
  },
  {
    code: "RIW-SYL-102",
    track: "track-1",
    tier: 2,
    title: "Structured Ḥifẓ Programme",
    summary:
      "Measured memorisation with a daily new portion (sabaq), recent revision (sabqī) and long-term revision (manzil), each tested in session.",
    weeks: [
      w("Memorisation diagnostic", "Set a sustainable daily portion from a measured baseline.", "Retention baseline and sabaq size", "Personal ḥifẓ plan with daily targets"),
      w("Sabaq technique", "Memorise new portions through structured repetition.", "Repetition cycles and verse linking", "Sabaq recited on five consecutive days"),
      w("Sabqī consolidation", "Secure the most recent portions before moving on.", "Revision of recent memorisation", "Weekly sabqī recited without prompting"),
      w("Manzil architecture", "Build a long-term revision cycle that never lapses.", "Revision across all memorised ajzāʾ", "Manzil timetable and first full cycle"),
      w("Mutashābihāt", "Distinguish similar verses with confidence.", "Similar verses and their differences", "Mutashābihāt notebook for the current juzʾ"),
      w("Consolidation test", "Recite from any starting point without hesitation.", "Random-start testing", "Assessed recitation from random starting points"),
    ],
  },
  {
    code: "RIW-SYL-103",
    track: "track-1",
    tier: 2,
    title: "Precision Tajwīd & Makhārij",
    summary:
      "For fluent readers: a forensic refinement of articulation, the attributes of the letters and the rules of the Jazariyyah, applied to continuous recitation.",
    texts: ["Al-Muqaddimah al-Jazariyyah"],
    weeks: [
      w("Articulation audit", "Map every recurring articulation error.", "Recorded diagnostic and makhārij mapping", "Personal error map"),
      w("The attributes of the letters", "Distinguish the ṣifāt in slow, deliberate recitation.", "Hams, jahr, shiddah, rakhāwah and istiʿlāʾ", "Attribute drill on heavy and light letters"),
      w("Tafkhīm and tarqīq", "Control heaviness and lightness, including rāʾ and lām.", "Heavy and light letters", "Audio submission: Sūrat al-Fajr"),
      w("The madd system", "Measure every category of elongation consistently.", "Muttaṣil, munfaṣil, lāzim and ʿāriḍ", "Timed madd measurement exercise"),
      w("Waqf and ibtidāʾ", "Pause and resume in harmony with the meaning.", "Pausing and resuming", "Annotated pausing plan for a page"),
      w("Continuous recitation", "Integrate every rule at a steady tempo.", "Full integration of the rules", "Assessed recitation of a full page"),
    ],
  },
  {
    code: "RIW-SYL-104",
    track: "track-1",
    tier: 2,
    title: "Executive Vocal & Bayātī Suite",
    summary:
      "The reciting voice as a disciplined instrument: breath, register and resonance, then the first maqām, Bayātī, applied to Tilāwah and the Adhān.",
    weeks: [
      w("Vocal physiology and breath anchoring", "Establish diaphragmatic support and a steady, sustained tone.", "Breath capacity and posture · Tajwīd: makhārij of the throat", "Recorded breath-hold and sustained-tone exercise"),
      w("Laryngeal stability and resonance", "Produce a clean onset and forward resonance without strain.", "Onset, steadiness and resonance · Tajwīd: ghunnah", "Audio submission: Sūrat al-Ikhlāṣ on one steady pitch"),
      w("Finding the Qarār", "Locate a comfortable tonic and match it reliably.", "Pitch-matching with the Tone Lab", "Calibration Mirror log within ±10 cents of the Qarār"),
      w("Jins Bayātī", "Sing the lower genus of Bayātī with its neutral second.", "The neutral second (¾ tone)", "Recorded lower jins over a drone"),
      w("Bayātī in Tilāwah", "Open and close a recitation in Bayātī with control.", "Istiftāḥ and qaflah · Tajwīd: madd within melodic phrases", "Audio submission: Sūrat al-Fātiḥah in Bayātī"),
      w("Bayātī in the Adhān", "Carry Bayātī from the Qarār towards the Jawāb without strain.", "Register blending", "Assessed Adhān or recitation in Bayātī"),
    ],
  },
  {
    code: "RIW-SYL-105",
    track: "track-1",
    tier: 3,
    title: "Maqām Mastery & Adhān Suite",
    summary:
      "For established reciters: command of the eight maqāmāt, modulation (intiqāl) between them, and the Adhān in several modes.",
    weeks: [
      w("Maqām diagnostic", "Profile range, register blend and current maqām vocabulary.", "Range and register assessment", "Recorded maqām range profile"),
      w("Rāst and Sīkāh", "Command the neutral third and the Sīkāh tonic.", "Neutral intervals", "Audio submission: a passage in Rāst"),
      w("Nahāwand and Kurd", "Express tenderness and contemplation with control.", "The minor second and the upper Ḥijāz", "Audio submission: a narrative passage in Nahāwand"),
      w("Ḥijāz and Ṣabā", "Sing the augmented second and Ṣabā’s lowered fourth.", "Augmented and diminished intervals", "Recorded Adhān in Ḥijāz"),
      w("Intiqāl: modulation", "Move between maqāmāt through their shared notes.", "Modulation pathways", "Recitation modulating from Bayātī to Ḥijāz and back"),
      w("ʿAjam and the full arc", "Shape a complete recitation arc that returns home.", "Large-scale structure", "Assessed recitation of an extended passage"),
    ],
  },

  /* ── Track II · Classical Arabic Philology & Spoken Mastery ──────── */
  {
    code: "RIW-SYL-201",
    track: "track-2",
    tier: 1,
    title: "Arabic Foundations: Script, Naḥw & Ṣarf I",
    summary: "The architecture of Arabic from the ground up: the word, the sentence, the cases and the system of roots and patterns.",
    texts: ["Al-Ājurrūmiyyah"],
    weeks: [
      w("Script, sounds and the word", "Classify any word as ism, fiʿl or ḥarf.", "The three parts of speech", "Word-classification worksheet"),
      w("Gender, number and definiteness", "Transform nouns across gender and number.", "Singular, dual and plural; the definite article", "Noun-transformation exercise"),
      w("The nominal sentence", "Build and parse mubtadaʾ–khabar sentences.", "Mubtadaʾ and khabar", "Ten parsed nominal sentences"),
      w("The verbal sentence", "Conjugate the past tense with its subject.", "Fiʿl māḍī and the fāʿil", "Conjugation table of a Form I verb"),
      w("The three cases", "Identify rafʿ, naṣb and jarr with their signs.", "Case endings and their signs", "Case identification on a Quranic passage"),
      w("Roots and patterns", "Extract roots and recognise the first patterns.", "The trilateral root and the awzān", "Assessed parsing of a short passage"),
    ],
  },
  {
    code: "RIW-SYL-202",
    track: "track-2",
    tier: 2,
    title: "Classical Grammar & Iʿrāb",
    summary:
      "Full grammatical analysis in the classical manner, with the derived verb forms and weak roots of Ṣarf, read through Quranic and classical examples.",
    texts: ["Al-Ājurrūmiyyah (review)", "Qaṭr al-Nadā"],
    weeks: [
      w("The method of iʿrāb", "Parse a sentence fully, in Arabic terminology.", "The parsing sequence and its terms", "Full iʿrāb of Sūrat al-Fātiḥah, verses 2–5"),
      w("Kāna, inna and their sisters", "Parse nominal sentences governed by the nawāsikh.", "The abrogators of the nominal sentence", "Parsing set on Quranic examples"),
      w("The objects", "Distinguish the five mafāʿīl in context.", "Mafʿūl bihi, muṭlaq, li-ajlih, fīhi and maʿahu", "Identification exercise across a page of text"),
      w("Ḥāl, tamyīz and istithnāʾ", "Translate circumstantial and exceptive constructions precisely.", "Further accusative constructions", "Translation with grammatical commentary"),
      w("The derived forms", "Derive and explain Forms II to X.", "Ṣarf: augmented verb forms and their meanings", "Derivation table for three roots"),
      w("Weak verbs", "Explain the changes in hollow and defective verbs.", "Ṣarf: iʿlāl and ibdāl", "Assessed iʿrāb and ṣarf of an unseen passage"),
    ],
  },
  {
    code: "RIW-SYL-203",
    track: "track-2",
    tier: 3,
    title: "Balāghah, Adab & Classical Texts",
    summary: "The sciences of eloquence applied to the Quran and to classical poetry and prose, read closely and in the original.",
    texts: ["Durūs al-Balāghah", "Selections of classical poetry and prose"],
    weeks: [
      w("ʿIlm al-Maʿānī I", "Explain the purposes behind statements and requests.", "Khabar and inshāʾ", "Analysis of five Quranic statements"),
      w("ʿIlm al-Maʿānī II", "Explain the effect of word order and restriction.", "Taqdīm, taʾkhīr and qaṣr", "Commentary on ‘iyyāka naʿbudu’"),
      w("ʿIlm al-Bayān", "Identify and interpret figurative language.", "Simile, metaphor and metonymy", "Figurative-language catalogue from a sūrah"),
      w("ʿIlm al-Badīʿ", "Recognise the ornaments of style.", "Antithesis, paronomasia and rhymed prose", "Annotated reading of a classical poem"),
      w("Classical prose", "Read and render classical prose faithfully.", "Close reading of adab", "Translated and annotated extract"),
      w("Integrated reading", "Unite grammar, rhetoric and meaning in one reading.", "Synthesis", "Assessed rhetorical commentary on an unseen passage"),
    ],
  },
  {
    code: "RIW-SYL-204",
    track: "track-2",
    tier: 2,
    title: "Executive Khaleeji Arabic",
    summary: "Spoken Gulf Arabic for professional and civic life in the region, anchored in a sound understanding of Fuṣḥā.",
    weeks: [
      w("Greetings and introductions", "Introduce yourself professionally and courteously.", "Gulf pronunciation and courtesy formulas", "Recorded self-introduction"),
      w("The workplace", "Handle meetings, scheduling and numbers.", "Professional vocabulary", "Role-play: arranging a meeting"),
      w("Hospitality and etiquette", "Converse in the majlis with customary expressions.", "Social conventions", "Role-play: hosting a guest"),
      w("Services and daily life", "Navigate services, transport and commerce.", "Listening comprehension", "Listening comprehension task"),
      w("From Fuṣḥā to Khaleeji", "Move confidently between the two registers.", "Differences of vocabulary and grammar", "Register-conversion exercise"),
      w("Executive conversation", "Sustain a discussion on a professional topic.", "Fluency and accuracy", "Assessed ten-minute conversation"),
    ],
  },

  /* ── Track III · Classical Shariah Sciences & Logic ─────────────── */
  {
    code: "RIW-SYL-301",
    track: "track-3",
    tier: 1,
    title: "Foundations of the Shariah Sciences",
    summary: "An ordered entry into the Islamic sciences: the fiqh of worship, the foundations of creed, and first principles of Hadith and Tafsīr.",
    texts: ["A foundational fiqh primer in the student’s madhhab", "Al-ʿAqīdah al-Ṭaḥāwiyyah"],
    weeks: [
      w("The map of the sciences", "Explain how the Islamic sciences relate to one another.", "Sources and disciplines", "Annotated map of the sciences"),
      w("The fiqh of purification", "State the rulings of ṭahārah in your madhhab.", "Ṭahārah", "Summary chart of the rulings"),
      w("The fiqh of prayer", "State the conditions, pillars and obligations of prayer.", "Ṣalāh", "Structured notes with evidences"),
      w("Foundations of ʿAqīdah", "Define the core terms of creed accurately.", "Opening sections of al-ʿAqīdah al-Ṭaḥāwiyyah", "Glossary of key terms"),
      w("Introduction to Hadith", "Distinguish isnād and matn and the categories of hadith.", "Hadith terminology", "Classification exercise"),
      w("Introduction to Tafsīr", "Explain the principles and sources of exegesis.", "Uṣūl al-Tafsīr", "Assessed written review"),
    ],
  },
  {
    code: "RIW-SYL-302",
    track: "track-3",
    tier: 2,
    title: "Uṣūl al-Fiqh & Muṣṭalaḥ al-Ḥadīth",
    summary: "The legal theory by which rulings are derived, and the critical science by which hadith are authenticated.",
    texts: ["Al-Waraqāt or Uṣūl al-Shāshī", "Nukhbat al-Fikar"],
    weeks: [
      w("What is Uṣūl al-Fiqh?", "Define the discipline and its sources.", "Definitions and aims", "Concept map of the sources"),
      w("The legal rulings", "Classify rulings into the five categories.", "The aḥkām and their divisions", "Ruling-classification exercise"),
      w("Language and law", "Read commands, prohibitions and generalities precisely.", "Amr, nahy, ʿāmm and khāṣṣ", "Textual analysis of selected verses"),
      w("Consensus and analogy", "Construct an analogy with its four pillars.", "Ijmāʿ and qiyās", "Worked analogy"),
      w("Muṣṭalaḥ al-Ḥadīth", "Grade a narration and give reasons.", "Ṣaḥīḥ, ḥasan and ḍaʿīf", "Grading exercise with reasons"),
      w("From hadith to ruling", "Trace a ruling from its evidence to its conclusion.", "Integration", "Assessed written analysis"),
    ],
  },
  {
    code: "RIW-SYL-303",
    track: "track-3",
    tier: 3,
    title: "Classical Text Immersion",
    summary:
      "Line-by-line reading of classical works in Fiqh, Tafsīr, ʿAqīdah and Manṭiq with senior scholars and published authors.",
    texts: ["An advanced fiqh text in the student’s madhhab", "Tafsīr al-Jalālayn", "Īsāghūjī"],
    weeks: [
      w("Reading a classical text", "Read matn, sharḥ and ḥāshiyah in their proper relation.", "The scholarly method of reading", "Annotated reading of an opening chapter"),
      w("Fiqh immersion", "Read an advanced fiqh chapter with its evidences.", "Advanced fiqh in the original", "Translated and annotated passage"),
      w("Tafsīr immersion", "Read Tafsīr al-Jalālayn with its linguistic notes.", "Exegesis and language", "Commentary on a selected passage"),
      w("ʿAqīdah", "Present a classical theological question with its positions.", "Theological debates in a classical creed", "Structured essay"),
      w("Manṭiq", "Define precisely and construct valid syllogisms.", "Concepts, definitions and the syllogism", "Logic exercises"),
      w("Scholarly synthesis", "Bring language, law and logic to bear on one question.", "Synthesis", "Assessed presentation to the faculty"),
    ],
  },
];

export function getSyllabus(code: string): Syllabus | undefined {
  return syllabi.find((syllabus) => syllabus.code === code);
}

export function syllabiForTrack(track: TrackId): Syllabus[] {
  return syllabi.filter((syllabus) => syllabus.track === track);
}

/** The three flagship roadmaps shown as samples on /programs. */
export const sampleRoadmapCodes = ["RIW-SYL-104", "RIW-SYL-202", "RIW-SYL-303"] as const;
