/** The three core curriculum tracks (academic faculties). */

export type TrackId = "track-1" | "track-2" | "track-3";

export interface Discipline {
  name: string;
  gloss: string;
}

export interface Track {
  id: TrackId;
  numeral: "I" | "II" | "III";
  title: string;
  strapline: string;
  arabic: string;
  summary: string;
  disciplines: Discipline[];
  faculty: string;
}

export const academicLevels = ["Foundational", "Intermediate", "Executive"] as const;

export const tracks: Track[] = [
  {
    id: "track-1",
    numeral: "I",
    title: "Quranic Vocal Science & The 8 Maqāmāt",
    strapline: "Tilāwah, Adhān & Ḥifẓ",
    arabic: "علوم الأداء القرآني والمقامات",
    summary:
      "The science of the reciting voice: acoustic vocal physiology, diaphragmatic breath anchoring, laryngeal stability and the blending of chest and head registers (Qarār and Jawāb), joined to microtonal command of the eight principal maqāmāt and to precision Tajwīd, Makhārij, Nāẓirah and structured Ḥifẓ.",
    disciplines: [
      { name: "Acoustic Vocal Physiology", gloss: "Resonance, posture and the anatomy of the reciting voice" },
      { name: "Breath & Laryngeal Stability", gloss: "Diaphragmatic anchoring and steady, sustained phonation" },
      { name: "Qarār & Jawāb", gloss: "Blending chest and head registers across the octave" },
      { name: "The Eight Maqāmāt", gloss: "Bayātī, Rāst, Nahāwand, Ḥijāz, Ṣabā, Sīkāh, ʿAjam and Kurd" },
      { name: "Tajwīd & Makhārij", gloss: "Points of articulation, attributes and the rules of recitation" },
      { name: "Nāẓirah & Ḥifẓ", gloss: "Fluent reading from the muṣḥaf and structured memorisation" },
    ],
    faculty: "The Academic Director with dedicated male & female certified faculty",
  },
  {
    id: "track-2",
    numeral: "II",
    title: "Classical Arabic Philology & Spoken Mastery",
    strapline: "Naḥw, Ṣarf, Balāghah & Fuṣḥā",
    arabic: "فقه اللغة العربية والبيان",
    summary:
      "The grammar, morphology and rhetoric that open the classical corpus, read through the literature of the tradition, together with academic Fuṣḥā and executive Gulf (Khaleeji) Arabic for professional life in the region.",
    disciplines: [
      { name: "Naḥw", gloss: "Classical syntax and grammatical analysis (iʿrāb)" },
      { name: "Ṣarf", gloss: "Morphology: roots, patterns and derivation" },
      { name: "Balāghah", gloss: "Rhetoric: meaning, eloquence and figurative speech" },
      { name: "Adab", gloss: "Classical literature, poetry and prose" },
      { name: "Academic Fuṣḥā", gloss: "Formal written and spoken Arabic" },
      { name: "Executive Khaleeji", gloss: "Gulf Arabic for professional and civic life" },
    ],
    faculty: "The Academic Director with certified Arabic faculty",
  },
  {
    id: "track-3",
    numeral: "III",
    title: "Classical Shariah Sciences & Logic",
    strapline: "Fiqh, Uṣūl, Ḥadīth, Tafsīr, ʿAqīdah & Manṭiq",
    arabic: "العلوم الشرعية والمنطق",
    summary:
      "Direct immersion in the classical texts of the Shariah sciences, read line by line with senior scholars and published authors: jurisprudence and its legal theory, hadith methodology, exegesis, theology and logic.",
    disciplines: [
      { name: "Fiqh", gloss: "Islamic jurisprudence" },
      { name: "Uṣūl al-Fiqh", gloss: "Legal theory and the principles of derivation" },
      { name: "Muṣṭalaḥ al-Ḥadīth", gloss: "Hadith methodology and criticism" },
      { name: "Tafsīr", gloss: "Quranic exegesis" },
      { name: "ʿAqīdah", gloss: "Theology and creed" },
      { name: "Manṭiq", gloss: "Classical logic" },
    ],
    faculty: "Senior Scholar & Published Author Faculty",
  },
];
