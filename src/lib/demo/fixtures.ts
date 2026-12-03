import { institute } from "@/config/institute";
import { getSyllabus } from "@/content/syllabi";
import { tracks } from "@/content/tracks";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import type {
  AdminCertificate,
  AdminDataset,
  AdminInquiry,
  AdminInvoice,
  AdminSession,
  AdminStudent,
  AdminSubmission,
  CanvasInvoice,
  CanvasResource,
  CanvasSession,
  CanvasSubmission,
  CanvasWeek,
  CurrencyCode,
  InvoiceStatus,
  PaymentMethod,
  PublicCertificate,
  SessionStatus,
  StudentCanvas,
} from "@/lib/lms-types";

/**
 * Demonstration data for the one-click previews of the Student Canvas and
 * the Command Center. Every name, contact detail, amount and identifier
 * here is fictional and clearly labelled as a demonstration in the UI.
 * Retainer size, session length and the meeting link are read from the
 * master configuration, never redefined here.
 */

export const DEMO_CERT_ID = "RIW-CERT-DEMO";

export const DEMO_STUDENT = {
  name: "Yusuf Rahman",
  email: "demo.student@example.com",
  studentId: "RIW-ST-508",
  timezone: "Europe/London",
} as const;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const director = institute.leadership.academicDirector;
const directorSignature = `${director.name}, ${director.title}`;
const { retainerSessions, sessionMinutes } = institute.academics;
const meetingLink = institute.classroom.defaultMeetingBaseUrl;
const trackTitle = (id: string) => tracks.find((track) => track.id === id)?.title ?? id;

export function demoWeeks(syllabusCode: string, completed: number): CanvasWeek[] {
  const syllabus = getSyllabus(syllabusCode);
  return (syllabus?.weeks ?? []).map((week, index) => ({
    week: index + 1,
    title: week.title,
    objectives: [week.objective],
    focus: week.focus,
    deliverable: week.deliverable,
    status: index < completed ? "COMPLETED" : index === completed ? "IN_PROGRESS" : "UPCOMING",
  }));
}

interface PlannedSession {
  number: number;
  offset: number;
  status: SessionStatus;
  notes?: string;
}

/** Session 3 always falls inside the 24-hour notice window; later sessions fall outside it. */
function plannedSessions(now: number): Array<PlannedSession & { at: number }> {
  const anchor = Math.ceil(now / HOUR) * HOUR + 20 * HOUR;
  const plan: PlannedSession[] = [
    {
      number: 1,
      offset: -7 * DAY,
      status: "COMPLETED",
      notes:
        "Breath capacity measured at nine seconds on one note. Posture good; shoulders rise slightly on the in-breath. Practise the four-count breath daily.",
    },
    {
      number: 2,
      offset: -4 * DAY,
      status: "COMPLETED",
      notes:
        "Onset much cleaner. Ghunnah on nūn and mīm well placed. Next: locate a comfortable Qarār with the Tone Lab before Session 3.",
    },
    { number: 3, offset: 0, status: "SCHEDULED" },
    { number: 4, offset: 3 * DAY, status: "SCHEDULED" },
    { number: 5, offset: 7 * DAY, status: "SCHEDULED" },
  ];
  return plan.map((session) => ({ ...session, at: anchor + session.offset }));
}

function demoInvoice(
  invoiceNumber: string,
  description: string,
  amount: number,
  currency: CurrencyCode,
  status: InvoiceStatus,
  issuedAt: number,
  extra: { method?: PaymentMethod; reference?: string; paidAt?: number; dueAt?: number } = {},
): CanvasInvoice {
  return {
    invoiceNumber,
    description,
    amount,
    currency,
    amountLabel: formatMoney(amount, currency),
    status,
    paymentMethod: extra.method ?? null,
    remittanceReference: extra.reference ?? null,
    issuedLabel: formatDate(new Date(issuedAt)),
    dueLabel: extra.dueAt ? formatDate(new Date(extra.dueAt)) : null,
    paidLabel: extra.paidAt ? formatDate(new Date(extra.paidAt)) : null,
  };
}

const DEMO_RESOURCES: CanvasResource[] = [
  { title: "Bayātī: reference root & scale", kind: "audio", url: "/conservatory#bayati", note: "Live in the Tone Lab" },
  { title: "Qarār calibration drill", kind: "link", url: "/conservatory#bayati", note: "Sing against the drone in the Calibration Mirror" },
  { title: "The 40-minute session format", kind: "link", url: "/programs#session-format", note: "How each session is structured" },
  { title: "Week 2 practice sheet: onset & resonance", kind: "pdf", url: "", note: "Shared by your instructor with enrolled students" },
];

export function buildDemoCanvas(now = Date.now()): StudentCanvas {
  const zone = DEMO_STUDENT.timezone;
  const syllabus = getSyllabus("RIW-SYL-104");
  const sessions: CanvasSession[] = plannedSessions(now).map((session) => ({
    id: `demo-session-${session.number}`,
    number: session.number,
    startsAt: new Date(session.at).toISOString(),
    startsLabel: formatDateTime(new Date(session.at), zone),
    durationMinutes: sessionMinutes,
    status: session.status,
    meetingLink,
    recordingUrl: null,
    directorNotes: session.notes ?? null,
    reschedule: null,
  }));
  const used = sessions.filter((session) => session.status === "COMPLETED" || session.status === "MISSED").length;

  const submissions: CanvasSubmission[] = [
    {
      id: "demo-submission-2",
      moduleTitle: "Week 2 · Laryngeal stability and resonance",
      submittedLabel: formatDateTime(new Date(now - DAY), zone),
      studentNote: "Sūrat al-Ikhlāṣ on one steady pitch, second attempt.",
      facultyFeedback: null,
      reviewedBy: null,
      reviewedLabel: null,
      audioUrl: null,
    },
    {
      id: "demo-submission-1",
      moduleTitle: "Week 1 · Vocal physiology and breath anchoring",
      submittedLabel: formatDateTime(new Date(now - 5 * DAY), zone),
      studentNote: "Sustained-tone exercise, three attempts.",
      facultyFeedback:
        "A steady onset and good diaphragmatic support. Keep the shoulders still on the in-breath, and aim for twelve seconds on one note by next week. Your third attempt is the one to imitate.",
      reviewedBy: directorSignature,
      reviewedLabel: formatDateTime(new Date(now - 4 * DAY), zone),
      audioUrl: null,
    },
  ];

  return {
    mode: "demo",
    student: { ...DEMO_STUDENT, mustChangePassword: false },
    enrollment: {
      id: "demo-enrollment",
      trackId: "track-1",
      trackTitle: trackTitle("track-1"),
      syllabusCode: "RIW-SYL-104",
      syllabusTitle: syllabus?.title ?? "Executive Vocal & Bayātī Suite",
      policyCode: "RIW-POL-24A",
      facultyName: directorSignature,
      sessionMinutes,
      retainer: { size: retainerSessions, used, current: Math.min(retainerSessions, used + 1) },
      weeks: demoWeeks("RIW-SYL-104", 1),
      resources: DEMO_RESOURCES,
    },
    sessions,
    submissions,
    invoices: [
      demoInvoice(
        "RIW-2026-108",
        `Retainer · ${retainerSessions} sessions · Executive Vocal & Bayātī Suite (RIW-SYL-104)`,
        retainerSessions * 200,
        "AED",
        "PENDING",
        now - 2 * DAY,
        { dueAt: now + 5 * DAY },
      ),
      demoInvoice(
        "RIW-2026-097",
        `Retainer · ${retainerSessions} sessions · Foundations of Recitation (RIW-SYL-101)`,
        retainerSessions * 200,
        "AED",
        "PAID",
        now - 70 * DAY,
        { method: "UAE_WIRE", reference: "FT-DEMO-4420", paidAt: now - 68 * DAY },
      ),
    ],
    certificates: [
      {
        certId: DEMO_CERT_ID,
        trackTitle: trackTitle("track-1"),
        syllabusCode: "RIW-SYL-101",
        completionLabel: formatDate(new Date("2026-10-22T12:00:00Z")),
        grade: "Distinction",
        issuedBy: directorSignature,
        status: "ISSUED",
      },
    ],
  };
}

/** The public demonstration certificate shown at /verify/RIW-CERT-DEMO. */
export function demoPublicCertificate(): PublicCertificate {
  const completed = new Date("2026-10-22T12:00:00Z");
  return {
    certId: DEMO_CERT_ID,
    studentName: DEMO_STUDENT.name,
    trackTitle: trackTitle("track-1"),
    syllabusCode: "RIW-SYL-101",
    syllabusTitle: getSyllabus("RIW-SYL-101")?.title ?? null,
    completionLabel: formatDate(completed),
    grade: "Distinction",
    issuedBy: directorSignature,
    issuedLabel: formatDate(completed),
    revokedReason: null,
  };
}

/* ── Command Center demonstration ───────────────────────────────────── */

function adminSessions(zone: string, sessions: CanvasSession[]): AdminSession[] {
  return sessions.map((session) => ({
    id: session.id,
    number: session.number,
    startsAt: session.startsAt,
    startsLabel: formatDateTime(session.startsAt, zone),
    status: session.status,
    directorNotes: session.directorNotes,
    recordingUrl: session.recordingUrl,
    reschedule:
      session.number === 4
        ? { status: "PENDING", preferredTimes: "Any evening after 18:00 London time", reason: "Work travel that week." }
        : null,
  }));
}

export function buildDemoAdmin(now = Date.now()): AdminDataset {
  const canvas = buildDemoCanvas(now);
  const zone = institute.timezone;
  const ago = (ms: number) => formatDateTime(new Date(now - ms), zone);

  const inquiries: AdminInquiry[] = [
    {
      referenceId: "RIW-REQ-7K2Q",
      fullName: "Hamza Idris",
      email: "hamza.idris@example.com",
      whatsapp: "+447700900142",
      country: "United Kingdom",
      timezone: "Europe/London",
      track: "track-1",
      facultyPreference: "male-faculty",
      currentLevel: "intermediate",
      placement: "RIW-SYL-104 · Tier II Al-Tamkīn",
      notes: "Would like to begin with the Adhān.",
      status: "NEW",
      createdLabel: ago(3 * HOUR),
    },
    {
      referenceId: "RIW-REQ-M4TV",
      fullName: "Khadijah Bello",
      email: "khadijah.bello@example.com",
      whatsapp: "+2348000000317",
      country: "Nigeria",
      timezone: "Africa/Lagos",
      track: "track-2",
      facultyPreference: "female-faculty",
      currentLevel: "foundational",
      placement: null,
      notes: "",
      status: "NEW",
      createdLabel: ago(DAY),
    },
    {
      referenceId: "RIW-REQ-9XEP",
      fullName: "Zayd Al-Mansoori",
      email: "zayd.almansoori@example.com",
      whatsapp: "+971500000294",
      country: "United Arab Emirates",
      timezone: "Asia/Dubai",
      track: "track-3",
      facultyPreference: "senior-scholar",
      currentLevel: "executive",
      placement: "RIW-SYL-303 · Tier III Al-Itqān",
      notes: "Prefers weekend mornings.",
      status: "SCHEDULED",
      createdLabel: ago(3 * DAY),
    },
    {
      referenceId: "RIW-REQ-C8WD",
      fullName: "Aisha Karim",
      email: "aisha.karim@example.com",
      whatsapp: "+12025550187",
      country: "United States",
      timezone: "America/New_York",
      track: "track-1",
      facultyPreference: "female-faculty",
      currentLevel: "unsure",
      placement: null,
      notes: "",
      status: "ADMITTED",
      createdLabel: ago(9 * DAY),
    },
  ];

  const yusuf: AdminStudent = {
    studentId: DEMO_STUDENT.studentId,
    name: DEMO_STUDENT.name,
    email: DEMO_STUDENT.email,
    timezone: DEMO_STUDENT.timezone,
    trackTitle: canvas.enrollment?.trackTitle ?? null,
    syllabusCode: canvas.enrollment?.syllabusCode ?? null,
    syllabusTitle: canvas.enrollment?.syllabusTitle ?? null,
    facultyName: canvas.enrollment?.facultyName ?? null,
    retainer: canvas.enrollment?.retainer ?? null,
    weeks: canvas.enrollment?.weeks ?? [],
    sessions: adminSessions(zone, canvas.sessions),
  };

  const maryam: AdminStudent = {
    studentId: "RIW-ST-512",
    name: "Maryam Siddiqui",
    email: "maryam.siddiqui@example.com",
    timezone: "America/Toronto",
    trackTitle: trackTitle("track-2"),
    syllabusCode: "RIW-SYL-202",
    syllabusTitle: getSyllabus("RIW-SYL-202")?.title ?? null,
    facultyName: "Female certified faculty",
    retainer: { size: retainerSessions, used: 6, current: Math.min(retainerSessions, 7) },
    weeks: demoWeeks("RIW-SYL-202", 3),
    sessions: [
      {
        id: "demo-session-m7",
        number: 7,
        startsAt: new Date(now + 2 * DAY).toISOString(),
        startsLabel: formatDateTime(new Date(now + 2 * DAY), zone),
        status: "SCHEDULED",
        directorNotes: null,
        recordingUrl: null,
        reschedule: null,
      },
    ],
  };

  const abdullah: AdminStudent = {
    studentId: "RIW-ST-517",
    name: "Abdullah Noor",
    email: "abdullah.noor@example.com",
    timezone: "Asia/Karachi",
    trackTitle: trackTitle("track-3"),
    syllabusCode: "RIW-SYL-301",
    syllabusTitle: getSyllabus("RIW-SYL-301")?.title ?? null,
    facultyName: "Senior Scholar & Published Author Faculty",
    retainer: { size: retainerSessions, used: 0, current: 1 },
    weeks: demoWeeks("RIW-SYL-301", 0),
    sessions: [],
  };

  const submissions: AdminSubmission[] = [
    {
      id: "demo-submission-m1",
      studentId: maryam.studentId,
      studentName: maryam.name,
      moduleTitle: "Week 4 · Ḥāl, tamyīz and istithnāʾ",
      submittedLabel: ago(6 * HOUR),
      studentNote: "Recited translation with grammatical commentary, as assigned.",
      facultyFeedback: null,
      audioUrl: null,
    },
    ...canvas.submissions.map((submission) => ({
      id: submission.id,
      studentId: DEMO_STUDENT.studentId,
      studentName: DEMO_STUDENT.name,
      moduleTitle: submission.moduleTitle,
      submittedLabel: submission.submittedLabel,
      studentNote: submission.studentNote,
      facultyFeedback: submission.facultyFeedback,
      audioUrl: null,
    })),
  ];

  const withStudent = (invoice: CanvasInvoice, studentId: string, studentName: string): AdminInvoice => ({
    ...invoice,
    studentId,
    studentName,
  });

  const invoices: AdminInvoice[] = [
    ...canvas.invoices.map((invoice) => withStudent(invoice, DEMO_STUDENT.studentId, DEMO_STUDENT.name)),
    withStudent(
      demoInvoice("RIW-2026-109", `Retainer · ${retainerSessions} sessions · Classical Grammar & Iʿrāb (RIW-SYL-202)`, 360, "GBP", "PROOF_UPLOADED", now - 3 * DAY, {
        method: "UAE_WIRE",
        reference: "FT-DEMO-0812",
      }),
      maryam.studentId,
      maryam.name,
    ),
    withStudent(
      demoInvoice("RIW-2026-110", `Retainer · ${retainerSessions} sessions · Foundations of the Shariah Sciences (RIW-SYL-301)`, 440, "USD", "PAID", now - DAY, {
        method: "STRIPE",
        paidAt: now - DAY,
      }),
      abdullah.studentId,
      abdullah.name,
    ),
  ];

  const certificates: AdminCertificate[] = canvas.certificates.map((certificate) => ({
    ...certificate,
    studentName: DEMO_STUDENT.name,
  }));

  return {
    mode: "demo",
    viewer: { name: director.name, role: "DIRECTOR" },
    inquiries,
    students: [yusuf, maryam, abdullah],
    submissions,
    invoices,
    certificates,
  };
}
