/**
 * The Eight Principal Maqāmāt of Tilāwah and the Adhān.
 *
 * Scales are written in conventional maqām notation (after the Arab
 * theoretical tradition) and approximated in 24-tone equal temperament:
 * `offset` is the distance above the Qarār in semitones, with quarter-tones
 * expressed as .5 (e.g. 1.5 = three quarter-tones = 150 cents).
 *
 * Living practice inflects several of these pitches (notably the neutral
 * second of Bayātī and the Sīkāh degree); the reference synthesizer uses
 * the theoretical values.
 */

export type MaqamSlug = "bayati" | "rast" | "nahawand" | "hijaz" | "saba" | "sikah" | "ajam" | "kurd";

export interface ScaleNote {
  /** Spelled pitch in maqām notation, e.g. "E½♭". */
  note: string;
  /** Distance above the Qarār in semitones (quarter-tones as .5). */
  offset: number;
}

export interface Jins {
  /** Name of the genus, e.g. "Bayātī". */
  name: string;
  arabic: string;
  /** Pitch on which the jins is built. */
  root: string;
  /** First and last index (inclusive) within the ascending scale. */
  from: number;
  to: number;
}

export interface Maqam {
  slug: MaqamSlug;
  name: string;
  arabic: string;
  epithet: string;
  etymology: string;
  taathir: {
    /** Transliterated term for the affect. */
    term: string;
    arabic: string;
    gloss: string;
  };
  description: string;
  /** Tonic (Qarār). `midi` is the reference pitch in the lower register. */
  qarar: { note: string; arabicName: string; arabicScript: string; midi: number };
  /** Dominant (Ghammāz): the pitch where the upper jins begins. */
  ghammaz: { note: string; degree: number };
  /** Lower and upper genera. */
  ajnas: [Jins, Jins];
  /** The interval that gives the maqām its signature colour. */
  signature: string;
  ascending: ScaleNote[];
  /** Descending form (top → bottom, same length) where it differs from the ascent. */
  descending?: ScaleNote[];
  contexts: {
    tilawah: string[];
    adhan: string;
  };
}

const n = (note: string, offset: number): ScaleNote => ({ note, offset });

export const maqamat: Maqam[] = [
  {
    slug: "bayati",
    name: "Bayātī",
    arabic: "بياتي",
    epithet: "The Mother of the Maqāmāt",
    etymology:
      "Known in the recitation tradition as umm al-maqāmāt, the home mode from which reciters set out and to which they return.",
    taathir: { term: "Khushūʿ", arabic: "خشوع", gloss: "Reverent humility, warmth and nearness" },
    description:
      "Grounded and intimately human, Bayātī draws the listener inward. Its neutral second, three quarter-tones above the Qarār, lends a warmth no Western scale can reproduce. Reciters traditionally open (istiftāḥ) and seal (qaflah) a recitation in Bayātī, returning to it between excursions into other modes.",
    qarar: { note: "D", arabicName: "Dūkāh", arabicScript: "دوكاه", midi: 50 },
    ghammaz: { note: "G", degree: 4 },
    ajnas: [
      { name: "Bayātī", arabic: "بياتي", root: "D", from: 0, to: 3 },
      { name: "Nahāwand", arabic: "نهاوند", root: "G", from: 3, to: 7 },
    ],
    signature: "Neutral second (¾ tone) between D and E½♭",
    ascending: [n("D", 0), n("E½♭", 1.5), n("F", 3), n("G", 5), n("A", 7), n("B♭", 8), n("C", 10), n("D", 12)],
    contexts: {
      tilawah: [
        "Opening (istiftāḥ) and closing (qaflah) of a recitation",
        "Sūrat al-Fātiḥah and the short sūrahs of prayer",
        "Verses of guidance and gentle exhortation",
      ],
      adhan: "A widely loved mode for the Adhān: dignified, warm and unhurried.",
    },
  },
  {
    slug: "rast",
    name: "Rāst",
    arabic: "راست",
    epithet: "The Upright",
    etymology: "From the Persian rāst, ‘straight, true’: the foundational mode against which much of maqām theory is measured.",
    taathir: { term: "Haybah", arabic: "هيبة", gloss: "Majesty, resolve and clarity of mind" },
    description:
      "Rāst stands upright. Its open intervals and neutral third convey authority, firmness of conviction and luminous clarity. In ascent the upper genus keeps its neutral seventh; in descent it commonly yields to Nahāwand, with a true B♭.",
    qarar: { note: "C", arabicName: "Rāst", arabicScript: "راست", midi: 48 },
    ghammaz: { note: "G", degree: 5 },
    ajnas: [
      { name: "Rāst", arabic: "راست", root: "C", from: 0, to: 4 },
      { name: "Rāst", arabic: "راست", root: "G", from: 4, to: 7 },
    ],
    signature: "Neutral third (E½♭) and neutral seventh (B½♭)",
    ascending: [n("C", 0), n("D", 2), n("E½♭", 3.5), n("F", 5), n("G", 7), n("A", 9), n("B½♭", 10.5), n("C", 12)],
    descending: [n("C", 12), n("B♭", 10), n("A", 9), n("G", 7), n("F", 5), n("E½♭", 3.5), n("D", 2), n("C", 0)],
    contexts: {
      tilawah: [
        "Verses of divine sovereignty and majesty",
        "Commands and legislation (āyāt al-aḥkām)",
        "Proclamations of tawḥīd",
      ],
      adhan: "A stately, proclamatory Adhān of firmness and resolve.",
    },
  },
  {
    slug: "nahawand",
    name: "Nahāwand",
    arabic: "نهاوند",
    epithet: "The Tender Heart",
    etymology: "Named after the Persian city of Nahāwand.",
    taathir: { term: "Riqqah", arabic: "رقّة", gloss: "Tenderness, longing and compassion" },
    description:
      "Soft-hearted and lyrical, Nahāwand carries tenderness and a gentle sorrow. It rises through Ḥijāz on its fifth degree and descends through Kurd, a contour suited to passages that turn the heart toward mercy.",
    qarar: { note: "C", arabicName: "Rāst", arabicScript: "راست", midi: 48 },
    ghammaz: { note: "G", degree: 5 },
    ajnas: [
      { name: "Nahāwand", arabic: "نهاوند", root: "C", from: 0, to: 4 },
      { name: "Ḥijāz", arabic: "حجاز", root: "G", from: 4, to: 7 },
    ],
    signature: "Augmented second (A♭–B) of the upper Ḥijāz in ascent",
    ascending: [n("C", 0), n("D", 2), n("E♭", 3), n("F", 5), n("G", 7), n("A♭", 8), n("B", 11), n("C", 12)],
    descending: [n("C", 12), n("B♭", 10), n("A♭", 8), n("G", 7), n("F", 5), n("E♭", 3), n("D", 2), n("C", 0)],
    contexts: {
      tilawah: [
        "Verses of mercy and compassion",
        "Narratives of family and longing, as in Sūrat Yūsuf and Sūrat Maryam",
        "The supplications of the Prophets",
      ],
      adhan: "A tender, lyrical Adhān, valued for its gentleness.",
    },
  },
  {
    slug: "hijaz",
    name: "Ḥijāz",
    arabic: "حجاز",
    epithet: "The Call Across the Desert",
    etymology: "Named after the Ḥijāz, the western region of Arabia that is home to Makkah and Madinah.",
    taathir: { term: "Ḥanīn", arabic: "حنين", gloss: "Yearning, awe and spiritual distance" },
    description:
      "The wide augmented second at the heart of Ḥijāz evokes vast distance: the desert, the journey and the soul’s yearning for its Lord. It is among the most recognisable colours of the Adhān. Its upper genus, Rāst on G, often softens to Nahāwand in descent.",
    qarar: { note: "D", arabicName: "Dūkāh", arabicScript: "دوكاه", midi: 50 },
    ghammaz: { note: "G", degree: 4 },
    ajnas: [
      { name: "Ḥijāz", arabic: "حجاز", root: "D", from: 0, to: 3 },
      { name: "Rāst", arabic: "راست", root: "G", from: 3, to: 7 },
    ],
    signature: "Augmented second (E♭–F♯) in the lower genus",
    ascending: [n("D", 0), n("E♭", 1), n("F♯", 4), n("G", 5), n("A", 7), n("B½♭", 8.5), n("C", 10), n("D", 12)],
    descending: [n("D", 12), n("C", 10), n("B♭", 8), n("A", 7), n("G", 5), n("F♯", 4), n("E♭", 1), n("D", 0)],
    contexts: {
      tilawah: [
        "Verses of the Hereafter and the Unseen",
        "Warning and admonition",
        "Remembrance of death and humility",
      ],
      adhan: "A classic choice for the Adhān: its augmented second carries the call across distance.",
    },
  },
  {
    slug: "saba",
    name: "Ṣabā",
    arabic: "صبا",
    epithet: "The Dawn Breeze",
    etymology: "Ṣabā is the gentle easterly breeze of the morning, celebrated in classical Arabic poetry.",
    taathir: { term: "Ḥuzn", arabic: "حزن", gloss: "Grief, contrition and tears" },
    description:
      "Ṣabā never comes home to its octave. A diminished fourth and a lowered eighth degree leave it suspended, like a heart that cannot settle, which makes it the mode of grief, repentance and tears.",
    qarar: { note: "D", arabicName: "Dūkāh", arabicScript: "دوكاه", midi: 50 },
    ghammaz: { note: "F", degree: 3 },
    ajnas: [
      { name: "Ṣabā", arabic: "صبا", root: "D", from: 0, to: 3 },
      { name: "Ḥijāz", arabic: "حجاز", root: "F", from: 2, to: 5 },
    ],
    signature: "Diminished fourth (G♭) and a lowered octave (D♭)",
    ascending: [n("D", 0), n("E½♭", 1.5), n("F", 3), n("G♭", 4), n("A", 7), n("B♭", 8), n("C", 10), n("D♭", 11)],
    contexts: {
      tilawah: [
        "Verses of punishment and the Day of Reckoning",
        "Repentance (tawbah) and contrition",
        "Passages of grief and loss",
      ],
      adhan: "Associated with the dawn; favoured for the Fajr Adhān in several traditions.",
    },
  },
  {
    slug: "sikah",
    name: "Sīkāh",
    arabic: "سيكاه",
    epithet: "The Storyteller",
    etymology: "From the Persian sih-gāh, ‘the third position’: the third degree of the Rāst scale, on which it rests.",
    taathir: { term: "Maḥabbah", arabic: "محبّة", gloss: "Love, devotion and narrative intimacy" },
    description:
      "Resting on a neutral pitch between E♭ and E, Sīkāh has a floating, devotional quality. It is the storyteller’s mode, suited to narrative passages and to the enumeration of divine favour.",
    qarar: { note: "E½♭", arabicName: "Sīkāh", arabicScript: "سيكاه", midi: 51.5 },
    ghammaz: { note: "G", degree: 3 },
    ajnas: [
      { name: "Sīkāh", arabic: "سيكاه", root: "E½♭", from: 0, to: 2 },
      { name: "Rāst", arabic: "راست", root: "G", from: 2, to: 6 },
    ],
    signature: "A tonic that is itself a quarter-tone (E½♭)",
    ascending: [n("E½♭", 0), n("F", 1.5), n("G", 3.5), n("A", 5.5), n("B½♭", 7), n("C", 8.5), n("D", 10.5), n("E½♭", 12)],
    contexts: {
      tilawah: [
        "Qaṣaṣ: the narratives of the Prophets and past nations",
        "The enumeration of divine blessings",
        "Verses of love and devotion",
      ],
      adhan: "An expressive, ornamented Adhān of great tenderness.",
    },
  },
  {
    slug: "ajam",
    name: "ʿAjam",
    arabic: "عجم",
    epithet: "The Bright Proclamation",
    etymology: "From ʿajam, the classical Arabic term for the Persians and other non-Arab peoples.",
    taathir: { term: "Faraḥ", arabic: "فرح", gloss: "Joy, glad tidings and brightness" },
    description:
      "Bright and resolute, its intervals mirroring the Western major scale, ʿAjam conveys joy, triumph and gratitude: the colour of glad tidings.",
    qarar: { note: "B♭", arabicName: "ʿAjam ʿUshayrān", arabicScript: "عجم عشيران", midi: 46 },
    ghammaz: { note: "F", degree: 5 },
    ajnas: [
      { name: "ʿAjam", arabic: "عجم", root: "B♭", from: 0, to: 3 },
      { name: "ʿAjam", arabic: "عجم", root: "F", from: 4, to: 7 },
    ],
    signature: "Major third and a bright leading tone (A–B♭)",
    ascending: [n("B♭", 0), n("C", 2), n("D", 4), n("E♭", 5), n("F", 7), n("G", 9), n("A", 11), n("B♭", 12)],
    contexts: {
      tilawah: [
        "Glad tidings (bushrā) and descriptions of Paradise",
        "Victory and gratitude",
        "The celebratory takbīrāt of the ʿĪd",
      ],
      adhan: "A bright, festive Adhān of celebration.",
    },
  },
  {
    slug: "kurd",
    name: "Kurd",
    arabic: "كرد",
    epithet: "The Contemplative",
    etymology: "Named after the Kurdish people.",
    taathir: { term: "Inkisār", arabic: "انكسار", gloss: "Brokenness of heart, contemplation and humility" },
    description:
      "Opening with a half-step, Kurd turns inward. Its sober, contemplative colour suits the posture of the servant before the Lord, in supplication and self-accounting.",
    qarar: { note: "D", arabicName: "Dūkāh", arabicScript: "دوكاه", midi: 50 },
    ghammaz: { note: "G", degree: 4 },
    ajnas: [
      { name: "Kurd", arabic: "كرد", root: "D", from: 0, to: 3 },
      { name: "Nahāwand", arabic: "نهاوند", root: "G", from: 3, to: 7 },
    ],
    signature: "Minor second (D–E♭) at the opening of the scale",
    ascending: [n("D", 0), n("E♭", 1), n("F", 3), n("G", 5), n("A", 7), n("B♭", 8), n("C", 10), n("D", 12)],
    contexts: {
      tilawah: [
        "Supplication (duʿāʾ) and intimate address (munājāh)",
        "Contemplation of creation",
        "Humility and self-accounting",
      ],
      adhan: "A sober, contemplative Adhān.",
    },
  },
];

export const maqamSlugs: MaqamSlug[] = maqamat.map((maqam) => maqam.slug);

export function isMaqamSlug(value: string): value is MaqamSlug {
  return (maqamSlugs as string[]).includes(value);
}

export function getMaqam(slug: MaqamSlug): Maqam {
  const found = maqamat.find((maqam) => maqam.slug === slug);
  if (!found) throw new Error(`Unknown maqām: ${slug}`);
  return found;
}

/** Descending form, top → bottom. Falls back to the reversed ascent. */
export function descendingOf(maqam: Maqam): ScaleNote[] {
  return maqam.descending ?? [...maqam.ascending].reverse();
}

/** Interval in cents between consecutive ascending degrees. */
export function stepCents(maqam: Maqam): number[] {
  return maqam.ascending.slice(1).map((note, index) => Math.round((note.offset - maqam.ascending[index].offset) * 100));
}

/** True when the degree sits on a quarter-tone. */
export function isMicrotonal(note: ScaleNote, qararMidi: number): boolean {
  return Math.abs(((qararMidi + note.offset) % 1 + 1) % 1 - 0.5) < 1e-6;
}
