/**
 * Data for the interactive Iʿrāb & Ṣarf Analyzer on /programs.
 *
 * Three verses of Sūrat al-Fātiḥah in the riwāyah of Ḥafṣ ʿan ʿĀṣim, parsed
 * word by word: root (jidhr), pattern (wazn), morphology (ṣarf), grammatical
 * role (iʿrāb, in English and in the classical Arabic formulation) and
 * rhetorical nuance (balāghah), following the standard analyses.
 */

export type CaseLabel = "Marfūʿ" | "Manṣūb" | "Majrūr" | "Mabnī";

export interface IrabWord {
  arabic: string;
  transliteration: string;
  gloss: string;
  /** Root letters in order, or null for particles and pronouns. */
  root: { letters: string[]; latin: string } | null;
  rootNote?: string;
  pattern?: { arabic: string; latin: string };
  category: string;
  irab: {
    role: string;
    caseLabel: CaseLabel;
    sign: string;
    /** The classical parsing, as a student would write it. */
    arabic: string;
  };
  sarf: string;
  /** Principal forms of the word's root, where helpful. */
  paradigm?: Array<{ label: string; arabic: string }>;
  balaghah: string;
}

export interface IrabAyah {
  id: string;
  surah: string;
  verse: number;
  verseArabic: string;
  translation: string;
  words: IrabWord[];
}

export const irabAyat: IrabAyah[] = [
  {
    id: "fatihah-2",
    surah: "Sūrat al-Fātiḥah",
    verse: 2,
    verseArabic: "٢",
    translation: "All praise belongs to Allah, Lord of all the worlds.",
    words: [
      {
        arabic: "الْحَمْدُ",
        transliteration: "al-ḥamdu",
        gloss: "the praise (all praise)",
        root: { letters: ["ح", "م", "د"], latin: "ḥ-m-d" },
        pattern: { arabic: "فَعْل", latin: "faʿl" },
        category: "Ism (noun) · maṣdar, made definite with al-",
        irab: {
          role: "Subject of the nominal sentence (mubtadaʾ)",
          caseLabel: "Marfūʿ",
          sign: "Ḍammah on the final letter",
          arabic: "مبتدأ مرفوع وعلامة رفعه الضمة الظاهرة على آخره.",
        },
        sarf: "Verbal noun (maṣdar) of the Form I verb ḥamida, ‘to praise’, on the pattern faʿl.",
        paradigm: [
          { label: "Past", arabic: "حَمِدَ" },
          { label: "Present", arabic: "يَحْمَدُ" },
          { label: "Verbal noun", arabic: "حَمْد" },
        ],
        balaghah:
          "The definite article encompasses praise in its entirety (istighrāq): every praise, by anyone, belongs to Him. The nominal sentence conveys permanence (thubūt), where a verb such as naḥmadu would tie the praise to our own passing act.",
      },
      {
        arabic: "لِلَّهِ",
        transliteration: "lillāhi",
        gloss: "belongs to Allah",
        root: { letters: ["أ", "ل", "ه"], latin: "ʾ-l-h" },
        rootNote: "On the majority view the Name is derived from ilāh; some grammarians hold it to be underived (jāmid).",
        category: "Ḥarf jarr (lām) + the Divine Name",
        irab: {
          role: "Preposition and its object, attached to the omitted predicate (khabar)",
          caseLabel: "Majrūr",
          sign: "Kasrah on the Divine Name",
          arabic:
            "اللام حرف جر، ولفظ الجلالة اسم مجرور وعلامة جره الكسرة، والجار والمجرور متعلقان بمحذوف خبر المبتدأ.",
        },
        sarf: "The lām is a single-letter particle; the Divine Name is a proper noun (ʿalam).",
        balaghah:
          "The lām expresses entitlement and exclusivity (istiḥqāq, ikhtiṣāṣ): praise is His by right and belongs to Him alone.",
      },
      {
        arabic: "رَبِّ",
        transliteration: "rabbi",
        gloss: "Lord",
        root: { letters: ["ر", "ب", "ب"], latin: "r-b-b" },
        pattern: { arabic: "فَعْل", latin: "faʿl" },
        category: "Ism (noun) · descriptive, first term of a construct (muḍāf)",
        irab: {
          role: "Adjective (naʿt) of the Divine Name, and first term of a construct",
          caseLabel: "Majrūr",
          sign: "Kasrah",
          arabic: "نعت للفظ الجلالة مجرور وعلامة جره الكسرة، وهو مضاف.",
        },
        sarf: "From a doubled (muḍaʿʿaf) root; originally a verbal noun meaning nurturing to completion (tarbiyah), used as a description.",
        paradigm: [
          { label: "Past", arabic: "رَبَّ" },
          { label: "Present", arabic: "يَرُبُّ" },
          { label: "Verbal noun", arabic: "رَبّ" },
        ],
        balaghah:
          "Rubūbiyyah gathers creation, ownership, sustenance and nurture: the One praised is the One who brings each thing, stage by stage, to its completion.",
      },
      {
        arabic: "الْعَالَمِينَ",
        transliteration: "al-ʿālamīna",
        gloss: "of the worlds",
        root: { letters: ["ع", "ل", "م"], latin: "ʿ-l-m" },
        pattern: { arabic: "فَاعَل", latin: "fāʿal" },
        category: "Ism (noun) · treated as a sound masculine plural",
        irab: {
          role: "Second term of the construct (muḍāf ilayh)",
          caseLabel: "Majrūr",
          sign: "Yāʾ, as it is attached to the sound masculine plural",
          arabic: "مضاف إليه مجرور وعلامة جره الياء لأنه ملحق بجمع المذكر السالم.",
        },
        sarf: "Plural of ʿālam, ‘world’, from the root of ʿalāmah (sign): that through which the Maker is known.",
        paradigm: [
          { label: "Singular", arabic: "عَالَم" },
          { label: "Plural (nom.)", arabic: "عَالَمُونَ" },
          { label: "Plural (acc./gen.)", arabic: "عَالَمِينَ" },
        ],
        balaghah:
          "The plural, made definite, takes in every class of creation, so His lordship is declared over all that exists, not over one people or one world.",
      },
    ],
  },
  {
    id: "fatihah-4",
    surah: "Sūrat al-Fātiḥah",
    verse: 4,
    verseArabic: "٤",
    translation: "Master of the Day of Judgement.",
    words: [
      {
        arabic: "مَالِكِ",
        transliteration: "māliki",
        gloss: "Master, Owner",
        root: { letters: ["م", "ل", "ك"], latin: "m-l-k" },
        pattern: { arabic: "فَاعِل", latin: "fāʿil" },
        category: "Ism fāʿil (active participle) · first term of a construct",
        irab: {
          role: "Adjective (naʿt) of the Divine Name, and first term of a construct",
          caseLabel: "Majrūr",
          sign: "Kasrah",
          arabic: "نعت للفظ الجلالة مجرور وعلامة جره الكسرة، وهو مضاف.",
        },
        sarf: "Active participle of the Form I verb malaka, ‘to own’, on the pattern fāʿil.",
        paradigm: [
          { label: "Past", arabic: "مَلَكَ" },
          { label: "Present", arabic: "يَمْلِكُ" },
          { label: "Active participle", arabic: "مَالِك" },
        ],
        balaghah:
          "In the riwāyah of Ḥafṣ ʿan ʿĀṣim it is read māliki (Owner); other canonical readings have maliki (King). Taken together, the readings unite complete ownership with sovereign rule.",
      },
      {
        arabic: "يَوْمِ",
        transliteration: "yawmi",
        gloss: "of the Day",
        root: { letters: ["ي", "و", "م"], latin: "y-w-m" },
        pattern: { arabic: "فَعْل", latin: "faʿl" },
        category: "Ism (noun) · both second and first term of a construct",
        irab: {
          role: "Second term of the construct (muḍāf ilayh), itself governing the next word",
          caseLabel: "Majrūr",
          sign: "Kasrah",
          arabic: "مضاف إليه مجرور وعلامة جره الكسرة، وهو مضاف.",
        },
        sarf: "A primitive noun of time on the pattern faʿl; its plural is ayyām.",
        paradigm: [
          { label: "Singular", arabic: "يَوْم" },
          { label: "Plural", arabic: "أَيَّام" },
        ],
        balaghah:
          "He owns every day, yet the Day of Judgement is singled out, for on that Day no other claim to ownership or rule remains, even in appearance.",
      },
      {
        arabic: "الدِّينِ",
        transliteration: "al-dīni",
        gloss: "of Judgement, of Recompense",
        root: { letters: ["د", "ي", "ن"], latin: "d-y-n" },
        pattern: { arabic: "فِعْل", latin: "fiʿl" },
        category: "Ism (noun) · maṣdar, made definite with al-",
        irab: {
          role: "Second term of the construct (muḍāf ilayh)",
          caseLabel: "Majrūr",
          sign: "Kasrah",
          arabic: "مضاف إليه مجرور وعلامة جره الكسرة.",
        },
        sarf: "Verbal noun of the hollow Form I verb dāna, yadīnu, ‘to requite’, on the pattern fiʿl.",
        paradigm: [
          { label: "Past", arabic: "دَانَ" },
          { label: "Present", arabic: "يَدِينُ" },
          { label: "Verbal noun", arabic: "دِين" },
        ],
        balaghah:
          "Here dīn means requital and reckoning (al-jazāʾ wa al-ḥisāb), as in the Arabic proverb ‘as you judge, so shall you be judged’ (kamā tadīnu tudān).",
      },
    ],
  },
  {
    id: "fatihah-5",
    surah: "Sūrat al-Fātiḥah",
    verse: 5,
    verseArabic: "٥",
    translation: "You alone we worship, and You alone we ask for help.",
    words: [
      {
        arabic: "إِيَّاكَ",
        transliteration: "iyyāka",
        gloss: "You alone",
        root: null,
        category: "Ḍamīr munfaṣil (detached pronoun) + particle of address",
        irab: {
          role: "Object (mafʿūl bihi), placed before its verb",
          caseLabel: "Mabnī",
          sign: "Built on sukūn, in the position of naṣb",
          arabic: "ضمير منفصل مبني على السكون في محل نصب مفعول به مقدم، والكاف حرف خطاب.",
        },
        sarf: "A pronoun is fixed (mabnī) and has no root. Iyyā carries the accusative; the kāf is a particle indicating address.",
        balaghah:
          "Fronting the object (taqdīm al-mafʿūl) restricts worship to Him: ‘You alone’. The verse also turns from speaking about Him to speaking to Him (iltifāt), as the servant enters His presence.",
      },
      {
        arabic: "نَعْبُدُ",
        transliteration: "naʿbudu",
        gloss: "we worship",
        root: { letters: ["ع", "ب", "د"], latin: "ʿ-b-d" },
        pattern: { arabic: "نَفْعُلُ", latin: "nafʿulu" },
        category: "Fiʿl muḍāriʿ (present-tense verb), first person plural",
        irab: {
          role: "Verb, with its subject a hidden pronoun (naḥnu)",
          caseLabel: "Marfūʿ",
          sign: "Ḍammah",
          arabic: "فعل مضارع مرفوع وعلامة رفعه الضمة، والفاعل ضمير مستتر وجوبًا تقديره نحن.",
        },
        sarf: "Present tense of the Form I verb ʿabada, yaʿbudu.",
        paradigm: [
          { label: "Past", arabic: "عَبَدَ" },
          { label: "Present", arabic: "يَعْبُدُ" },
          { label: "Verbal noun", arabic: "عِبَادَة" },
        ],
        balaghah:
          "The plural ‘we’ joins the individual worshipper to the whole community of worshippers; the present tense conveys continuity.",
      },
      {
        arabic: "وَإِيَّاكَ",
        transliteration: "wa-iyyāka",
        gloss: "and You alone",
        root: null,
        category: "Wāw al-ʿaṭf (conjunction) + detached pronoun",
        irab: {
          role: "Conjunction, then the object placed before its verb",
          caseLabel: "Mabnī",
          sign: "Built on sukūn, in the position of naṣb",
          arabic:
            "الواو حرف عطف، وإيّا ضمير منفصل مبني على السكون في محل نصب مفعول به مقدم، والكاف حرف خطاب.",
        },
        sarf: "The conjunction wāw joined to the detached accusative pronoun.",
        balaghah:
          "Repeating iyyāka, rather than saying ‘You alone we worship and ask for help’, gives seeking help its own exclusive address: each act is directed to Him alone.",
      },
      {
        arabic: "نَسْتَعِينُ",
        transliteration: "nastaʿīnu",
        gloss: "we ask for help",
        root: { letters: ["ع", "و", "ن"], latin: "ʿ-w-n" },
        pattern: { arabic: "نَسْتَفْعِلُ", latin: "nastafʿilu" },
        category: "Fiʿl muḍāriʿ (present-tense verb), Form X",
        irab: {
          role: "Verb, with its subject a hidden pronoun (naḥnu)",
          caseLabel: "Marfūʿ",
          sign: "Ḍammah",
          arabic: "فعل مضارع مرفوع وعلامة رفعه الضمة، والفاعل ضمير مستتر وجوبًا تقديره نحن.",
        },
        sarf:
          "Form X (istafʿala) of a hollow root: the sīn and tāʾ express seeking. The original nastaʿwinu moved its vowel back to the ʿayn, and the wāw became yāʾ after the kasrah (iʿlāl).",
        paradigm: [
          { label: "Past", arabic: "اِسْتَعَانَ" },
          { label: "Present", arabic: "يَسْتَعِينُ" },
          { label: "Verbal noun", arabic: "اِسْتِعَانَة" },
        ],
        balaghah:
          "Worship is placed before the request for help: the means comes before the petition, and the help sought includes help in worship itself.",
      },
    ],
  },
];
