/**
 * Pedagogical content shared by /programs and /faculty. The faculty standards
 * are institutional commitments: review and confirm them before launch.
 */

export interface SessionSegment {
  key: string;
  term: string;
  arabic: string;
  title: string;
  /** Share of the session, out of 40 (scaled to the configured session length). */
  weight: number;
  description: string;
}

/** The anatomy of one executive session (weights sum to 40). */
export const sessionSegments: SessionSegment[] = [
  {
    key: "murajaah",
    term: "Murājaʿah",
    arabic: "مراجعة",
    title: "Review & warm-up",
    weight: 5,
    description:
      "Recall of the previous session. Vocal students begin with breath and resonance; text students with vocabulary and the last passage read.",
  },
  {
    key: "talaqqi",
    term: "Talaqqī",
    arabic: "تلقّي",
    title: "Direct transmission",
    weight: 15,
    description:
      "New material received from the teacher in the classical manner: the teacher recites or reads, explains, and the student receives.",
  },
  {
    key: "tatbiq",
    term: "Taṭbīq",
    arabic: "تطبيق",
    title: "Guided application",
    weight: 12,
    description: "The student recites, parses or translates while the teacher corrects in real time, letter by letter and line by line.",
  },
  {
    key: "taqwim",
    term: "Taqwīm",
    arabic: "تقويم",
    title: "Assessment",
    weight: 5,
    description: "A targeted check against the week’s objective, so that progress is measured rather than assumed.",
  },
  {
    key: "wajib",
    term: "Wājib",
    arabic: "واجب",
    title: "Assignment & roadmap",
    weight: 3,
    description: "A precise practice task (an audio submission, a parsing set or a reading) and an update to the six-week roadmap.",
  },
];

/** Splits the configured session length across the segments, keeping whole minutes. */
export function sessionTimeline(sessionMinutes: number): Array<SessionSegment & { start: number; end: number }> {
  const total = sessionSegments.reduce((sum, segment) => sum + segment.weight, 0);
  let cursor = 0;
  return sessionSegments.map((segment, index) => {
    const isLast = index === sessionSegments.length - 1;
    const minutes = isLast ? sessionMinutes - cursor : Math.round((segment.weight / total) * sessionMinutes);
    const start = cursor;
    cursor += minutes;
    return { ...segment, start, end: cursor };
  });
}

export interface MethodStage {
  numeral: string;
  term: string;
  arabic: string;
  title: string;
  description: string;
}

/** The Riwayah Method: five stages from diagnosis to evaluation. */
export const methodStages: MethodStage[] = [
  {
    numeral: "I",
    term: "Tashkhīṣ",
    arabic: "التشخيص",
    title: "Diagnose",
    description:
      "Every student begins with a self-diagnostic and a live assessment. Nothing is taught until the starting point is known.",
  },
  {
    numeral: "II",
    term: "Talaqqī",
    arabic: "التلقّي",
    title: "Receive",
    description:
      "Knowledge is received from a teacher, not merely read about: recitation heard and corrected, texts read aloud and explained, as the tradition has always taught.",
  },
  {
    numeral: "III",
    term: "Taṭbīq",
    arabic: "التطبيق",
    title: "Apply",
    description:
      "Each principle is applied at once, in recitation, parsing or translation, under live correction, until it holds without prompting.",
  },
  {
    numeral: "IV",
    term: "Murājaʿah",
    arabic: "المراجعة",
    title: "Review",
    description:
      "Structured revision protects what has been learned. Practice is set after every session and reviewed at the start of the next.",
  },
  {
    numeral: "V",
    term: "Taqwīm",
    arabic: "التقويم",
    title: "Evaluate",
    description:
      "Progress is measured against each week’s objective and reviewed at the close of every six-week roadmap, leading to certification on completion of a track.",
  },
];

export interface FacultyStandard {
  title: string;
  description: string;
}

/** Standards the Institute holds its faculty to. Confirm before launch. */
export const facultyStandards: FacultyStandard[] = [
  {
    title: "Appointed by assessment",
    description:
      "Every instructor is assessed in recitation or subject knowledge, and in teaching, by the Academic Director before appointment.",
  },
  {
    title: "Same-gender instruction",
    description: "Sisters may study exclusively with female faculty and brothers with male faculty, at every level and on every track.",
  },
  {
    title: "The classical method",
    description: "Faculty teach through talaqqī and primary texts, correcting in real time rather than lecturing at a distance.",
  },
  {
    title: "Preparation and punctuality",
    description:
      "Sessions begin on time, follow the student’s roadmap, and close with written notes and a clear assignment.",
  },
  {
    title: "Safeguarding and conduct",
    description:
      "Professional conduct at all times; younger students study with a parent or guardian present or within reach of the session.",
  },
  {
    title: "Continuous review",
    description:
      "Sessions are periodically reviewed by the Academic Director, and student feedback is gathered at the close of every retainer.",
  },
];
