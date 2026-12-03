import { institute } from "@/config/institute";

/** Faculty architecture: the Academic Director and the two faculty bodies. */

export interface Credential {
  title: string;
  detail: string;
}

export const academicDirector = {
  ...institute.leadership.academicDirector,
  statement:
    "The Director unites classical Dars-e-Niẓāmī scholarship with a data scientist’s rigour, treating the reciting voice as both a sacred trust and a measurable instrument. Every student’s progress is diagnosed, mapped and reviewed with the same precision.",
  credentials: [
    { title: "Ḥāfiẓ of the Quran", detail: "Complete memorisation of the Noble Quran" },
    {
      title: "2nd-Place Laureate",
      detail: "National Arabic Grammar & Morphology (Naḥw & Ṣarf) Competition",
    },
    {
      title: "Quranic Vocal Science",
      detail: "Specialist in the eight principal maqāmāt as applied to Tilāwah and the Adhān",
    },
    { title: "Dars-e-Niẓāmī", detail: "Classical scholarship in the traditional seminary curriculum" },
    { title: "BSc (Hons) Data Science & AI", detail: "Scientific precision brought to pedagogy and assessment" },
  ] satisfies Credential[],
};

export interface FacultyBody {
  id: "senior-scholars" | "certified-faculty";
  eyebrow: string;
  title: string;
  arabic: string;
  summary: string;
  disciplines: string[];
  note?: string;
}

export const facultyBodies: FacultyBody[] = [
  {
    id: "senior-scholars",
    eyebrow: "Classical Sciences",
    title: "Senior Scholar & Published Author Faculty",
    arabic: "هيئة العلماء والمؤلفين",
    summary:
      "Direct immersion in the classical texts, led by senior scholars and published authors who read the works of the tradition with students line by line.",
    disciplines: ["Fiqh", "Uṣūl al-Fiqh", "Ḥadīth", "Tafsīr", "ʿAqīdah", "Manṭiq"],
  },
  {
    id: "certified-faculty",
    eyebrow: "Recitation & Language",
    title: "Dedicated Male & Female Certified Faculty",
    arabic: "المعلمون والمعلمات المعتمدون",
    summary:
      "Certified instructors at foundational, intermediate and executive levels for Quranic recitation and the Arabic language tracks.",
    disciplines: ["Quranic Recitation", "Ḥifẓ", "Nāẓirah", "Tajwīd", "Arabic Language"],
    note: "Every student may elect an instructor of the same gender.",
  },
];
