import { isValidObjectId, type Types } from "mongoose";
import { institute } from "@/config/institute";
import { getSyllabus } from "@/content/syllabi";
import { tracks } from "@/content/tracks";
import { isValidTimeZone } from "@/lib/admissions";
import { field } from "@/lib/api";
import { toAdminSession, toAdminStudent } from "@/lib/data/admin";
import { seedWeeks, toCanvasCertificate, toCanvasInvoice, toWeeks, type WithId } from "@/lib/data/mappers";
import { connectToDatabase, isDatabaseConfigured, isDuplicateKeyError } from "@/lib/db";
import { buildDemoAdmin } from "@/lib/demo/fixtures";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import type {
  AdminCertificate,
  AdminInvoice,
  AdminSession,
  AdminStudent,
  CurrencyCode,
  InquiryStatus,
  RescheduleStatus,
  SessionStatus,
  WeekStatus,
} from "@/lib/lms-types";
import { generateTemporaryPassword, hashPassword } from "@/lib/passwords";
import { generateCertificateId, randomCode } from "@/lib/server-utils";
import type { Viewer } from "@/lib/viewer";
import { AudioSubmission } from "@/models/AudioSubmission";
import { Certificate } from "@/models/Certificate";
import { DiagnosticInquiry, INQUIRY_STATUSES } from "@/models/DiagnosticInquiry";
import { Enrollment, WEEK_STATUSES, type EnrollmentRecord, type ResourceRecord } from "@/models/Enrollment";
import { CURRENCIES, Invoice } from "@/models/Invoice";
import { RESCHEDULE_STATUSES, SESSION_STATUSES, SessionLog, type SessionLogRecord } from "@/models/SessionLog";
import { User, type UserRecord } from "@/models/User";

/**
 * Command Center actions. Every action validates its input, checks the
 * viewer's role, and in demonstration mode returns a simulated result
 * without touching the database. Logs never include personal details.
 */

type Success = { ok: true; demo?: boolean; [key: string]: unknown };
type Failure = { ok: false; status: number; error: string; message: string };
export type ActionOutcome = Success | Failure;

const failure = (status: number, error: string, message: string): Failure => ({ ok: false, status, error, message });
const invalid = (message: string) => failure(422, "invalid", message);
const missing = (what: string) => failure(404, "not-found", `That ${what} could not be found.`);
const directorOnly = () => failure(403, "director-only", "Only the Academic Director can perform this action.");

const zone = institute.timezone;
const { retainerSessions, sessionMinutes } = institute.academics;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STUDENT_ID = /^RIW-ST-\d{3,6}$/;

const oneOf = <T extends string>(options: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (options as readonly string[]).includes(value);

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function defaultResources(trackId: string): ResourceRecord[] {
  const shared: ResourceRecord = { title: "The 40-minute session format", kind: "link", url: "/programs#session-format", note: null };
  if (trackId === "track-1") {
    return [
      { title: "Tone Lab: reference roots and scales", kind: "audio", url: "/conservatory", note: "Live synthesis of all eight maqāmāt" },
      { title: "Calibration Mirror", kind: "link", url: "/conservatory", note: "Sing against the Qarār and read your intonation" },
      shared,
    ];
  }
  if (trackId === "track-2") {
    return [{ title: "Iʿrāb & Ṣarf Analyzer", kind: "link", url: "/programs#analyzer", note: "Word-by-word analysis of al-Fātiḥah" }, shared];
  }
  return [{ title: "Track III curriculum", kind: "link", url: "/programs#track-3", note: null }, shared];
}

async function nextStudentNumber(): Promise<number> {
  return 501 + (await User.countDocuments({ studentId: { $ne: null } }));
}

async function nextInvoiceNumber(year: number): Promise<string> {
  const prefix = `RIW-${year}-`;
  const count = await Invoice.countDocuments({ invoiceNumber: { $regex: `^${prefix}` } });
  return `${prefix}${101 + count}`;
}

/* ── Actions ────────────────────────────────────────────────────────── */

async function setInquiryStatus(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const referenceId = field(body.referenceId, 20);
  const status = body.status;
  if (!/^RIW-REQ-[A-Z0-9]{4}$/.test(referenceId) || !oneOf(INQUIRY_STATUSES, status)) return invalid("Choose a valid status.");
  if (demo) return { ok: true, demo, referenceId, status: status as InquiryStatus };
  const result = await DiagnosticInquiry.updateOne({ referenceId }, { status });
  if (result.matchedCount === 0) return missing("application");
  return { ok: true, referenceId, status };
}

async function createStudent(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const name = field(body.fullName, 120);
  const email = field(body.email, 160).toLowerCase();
  const timezone = field(body.timezone, 64) || institute.timezone;
  const phone = field(body.phone, 24);
  const syllabusCode = field(body.syllabusCode, 20);
  const facultyName = field(body.facultyName, 160) || `${institute.leadership.academicDirector.name}, ${institute.leadership.academicDirector.title}`;
  const inquiryReference = field(body.inquiryReference, 20);
  const syllabus = getSyllabus(syllabusCode);

  if (name.length < 2) return invalid("Please enter the student’s full name.");
  if (!EMAIL.test(email)) return invalid("Please enter a valid email address.");
  if (!isValidTimeZone(timezone)) return invalid("Please choose a valid time zone.");
  if (!syllabus) return invalid("Please choose a suite (syllabus code).");

  const track = tracks.find((item) => item.id === syllabus.track);
  const weeks = seedWeeks(syllabus.code);
  const temporaryPassword = generateTemporaryPassword();

  if (demo) {
    const student: AdminStudent = {
      studentId: `RIW-ST-${600 + Math.floor(Math.random() * 300)}`,
      name,
      email,
      timezone,
      trackTitle: track?.title ?? syllabus.track,
      syllabusCode: syllabus.code,
      syllabusTitle: syllabus.title,
      facultyName,
      retainer: { size: retainerSessions, used: 0, current: 1 },
      weeks: toWeeks(weeks),
      sessions: [],
    };
    return { ok: true, demo, student, temporaryPassword, inquiryReference: inquiryReference || null };
  }

  if (await User.exists({ email })) return failure(409, "email-exists", "An account with this email address already exists.");
  const passwordHash = await hashPassword(temporaryPassword);
  let number = await nextStudentNumber();
  let created: (UserRecord & { _id: Types.ObjectId }) | null = null;
  for (let attempt = 0; attempt < 5 && !created; attempt++) {
    try {
      const doc = await User.create({
        name,
        email,
        passwordHash,
        role: "STUDENT",
        studentId: `RIW-ST-${number}`,
        assignedTrack: syllabus.track,
        assignedFaculty: facultyName,
        timezone,
        phone: phone || null,
        active: true,
        mustChangePassword: true,
      });
      created = doc.toObject() as unknown as UserRecord & { _id: Types.ObjectId };
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      number += 1;
    }
  }
  if (!created?.studentId) return failure(500, "save-failed", "A student number could not be assigned. Please try again.");

  const enrollment = await Enrollment.create({
    studentId: created.studentId,
    userId: created._id,
    trackId: syllabus.track,
    trackTitle: track?.title ?? syllabus.track,
    syllabusCode: syllabus.code,
    policyCode: "RIW-POL-24A",
    facultyName,
    sessionMinutes,
    retainerSize: retainerSessions,
    weeklyModules: weeks,
    resources: defaultResources(syllabus.track),
    status: "ACTIVE",
    startedAt: new Date(),
  });
  if (/^RIW-REQ-[A-Z0-9]{4}$/.test(inquiryReference)) {
    await DiagnosticInquiry.updateOne({ referenceId: inquiryReference }, { status: "ADMITTED" });
  }
  const student = toAdminStudent(created, enrollment.toObject() as unknown as WithId<EnrollmentRecord>, []);
  return { ok: true, student, temporaryPassword, inquiryReference: inquiryReference || null };
}

async function setWeekStatus(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const studentId = field(body.studentId, 20);
  const week = Number(body.week);
  const status = body.status;
  if (!STUDENT_ID.test(studentId) || !Number.isInteger(week) || week < 1 || week > 12 || !oneOf(WEEK_STATUSES, status)) {
    return invalid("Choose a valid week and status.");
  }
  if (demo) return { ok: true, demo, studentId, week, status: status as WeekStatus };
  const result = await Enrollment.updateOne(
    { studentId, status: { $ne: "COMPLETED" }, "weeklyModules.week": week },
    { $set: { "weeklyModules.$.status": status } },
  );
  if (result.matchedCount === 0) return missing("roadmap week");
  return { ok: true, studentId, week, status };
}

async function createSession(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const studentId = field(body.studentId, 20);
  const startsAt = parseDate(body.startsAt);
  if (!STUDENT_ID.test(studentId)) return invalid("Choose a student.");
  if (!startsAt || startsAt.getTime() < Date.now() - 60 * 60 * 1000) return invalid("Choose a date and time in the future.");

  if (demo) {
    const session: AdminSession = {
      id: `demo-session-${randomCode(6)}`,
      number: Math.max(1, Number(body.number) || 1),
      startsAt: startsAt.toISOString(),
      startsLabel: formatDateTime(startsAt, zone),
      status: "SCHEDULED",
      directorNotes: null,
      recordingUrl: null,
      reschedule: null,
    };
    return { ok: true, demo, studentId, session };
  }

  const enrollment = await Enrollment.findOne({ studentId, status: "ACTIVE" }).sort({ startedAt: -1 }).lean<WithId<EnrollmentRecord>>();
  if (!enrollment) return missing("active enrolment");
  const count = await SessionLog.countDocuments({ studentId, enrollmentId: enrollment._id });
  const doc = await SessionLog.create({
    studentId,
    enrollmentId: enrollment._id,
    sessionNumber: count + 1,
    date: startsAt,
    durationMinutes: enrollment.sessionMinutes,
    meetingLink: institute.classroom.defaultMeetingBaseUrl,
    status: "SCHEDULED",
  });
  return { ok: true, studentId, session: toAdminSession(doc.toObject() as unknown as WithId<SessionLogRecord>) };
}

async function updateSession(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const sessionId = field(body.sessionId, 64);
  const status = body.status;
  const decision = body.reschedule;
  const notes = typeof body.directorNotes === "string" ? body.directorNotes.trim().slice(0, 4000) : undefined;
  const recordingUrl = typeof body.recordingUrl === "string" ? body.recordingUrl.trim().slice(0, 500) : undefined;
  const newStartsAt = body.newStartsAt ? parseDate(body.newStartsAt) : null;

  if (!sessionId) return invalid("Choose a session.");
  if (status !== undefined && !oneOf(SESSION_STATUSES, status)) return invalid("Choose a valid session status.");
  if (decision !== undefined && !oneOf(RESCHEDULE_STATUSES, decision)) return invalid("Choose a valid decision.");
  if (recordingUrl && !/^https:\/\//i.test(recordingUrl)) return invalid("Recording links must begin with https://");
  if (body.newStartsAt && !newStartsAt) return invalid("Choose a valid new date and time.");

  const patch: Partial<AdminSession> = {};
  if (status !== undefined) patch.status = status as SessionStatus;
  if (notes !== undefined) patch.directorNotes = notes || null;
  if (recordingUrl !== undefined) patch.recordingUrl = recordingUrl || null;
  if (newStartsAt && decision === "APPROVED") {
    patch.startsAt = newStartsAt.toISOString();
    patch.startsLabel = formatDateTime(newStartsAt, zone);
  }

  if (demo) return { ok: true, demo, sessionId, patch, decision: (decision as RescheduleStatus | undefined) ?? null };

  if (!isValidObjectId(sessionId)) return missing("session");
  const doc = await SessionLog.findById(sessionId);
  if (!doc) return missing("session");
  if (patch.status) doc.status = patch.status;
  if (notes !== undefined) doc.directorNotes = notes || null;
  if (recordingUrl !== undefined) doc.recordingUrl = recordingUrl || null;
  if (decision && doc.rescheduleRequest) {
    doc.rescheduleRequest.status = decision as RescheduleStatus;
    if (decision === "APPROVED" && newStartsAt) doc.date = newStartsAt;
  }
  await doc.save();
  return { ok: true, sessionId, patch: toAdminSession(doc.toObject() as unknown as WithId<SessionLogRecord>) };
}

async function saveFeedback(body: Record<string, unknown>, demo: boolean, reviewer: string): Promise<ActionOutcome> {
  const submissionId = field(body.submissionId, 64);
  const feedback = typeof body.feedback === "string" ? body.feedback.trim().slice(0, 4000) : "";
  if (!submissionId) return invalid("Choose a submission.");
  if (feedback.length < 2) return invalid("Please write your feedback.");
  if (demo) return { ok: true, demo, submissionId, facultyFeedback: feedback };
  if (!isValidObjectId(submissionId)) return missing("submission");
  const result = await AudioSubmission.updateOne(
    { _id: submissionId },
    { facultyFeedback: feedback, reviewedBy: reviewer, reviewedAt: new Date() },
  );
  if (result.matchedCount === 0) return missing("submission");
  return { ok: true, submissionId, facultyFeedback: feedback };
}

async function createInvoice(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const studentId = field(body.studentId, 20);
  const description = field(body.description, 300);
  const amount = Math.round(Number(body.amount) * 100) / 100;
  const currency = body.currency;
  const dueAt = parseDate(body.dueAt);
  if (!STUDENT_ID.test(studentId)) return invalid("Choose a student.");
  if (description.length < 3) return invalid("Please describe the invoice.");
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) return invalid("Please enter a valid amount.");
  if (!oneOf(CURRENCIES, currency)) return invalid("Choose a currency.");
  const year = new Date().getFullYear();

  if (demo) {
    const studentName = buildDemoAdmin().students.find((student) => student.studentId === studentId)?.name ?? studentId;
    const invoice: AdminInvoice = {
      invoiceNumber: `RIW-${year}-${200 + Math.floor(Math.random() * 700)}`,
      description,
      amount,
      currency: currency as CurrencyCode,
      amountLabel: formatMoney(amount, currency),
      status: "PENDING",
      paymentMethod: null,
      remittanceReference: null,
      issuedLabel: formatDate(new Date()),
      dueLabel: dueAt ? formatDate(dueAt) : null,
      paidLabel: null,
      studentId,
      studentName,
    };
    return { ok: true, demo, invoice };
  }

  const student = await User.findOne({ studentId }).lean<UserRecord>();
  if (!student) return missing("student");
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const doc = await Invoice.create({
        invoiceNumber: await nextInvoiceNumber(year),
        studentId,
        description,
        amount,
        currency,
        status: "PENDING",
        issuedAt: new Date(),
        dueAt,
      });
      const invoice: AdminInvoice = { ...toCanvasInvoice(doc.toObject()), studentId, studentName: student.name };
      return { ok: true, invoice };
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }
  return failure(500, "save-failed", "An invoice number could not be assigned. Please try again.");
}

async function markInvoicePaid(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const invoiceNumber = field(body.invoiceNumber, 40);
  if (!/^RIW-\d{4}-\d{3,6}$/.test(invoiceNumber)) return invalid("Choose an invoice.");
  const paidLabel = formatDate(new Date());
  if (demo) return { ok: true, demo, invoiceNumber, status: "PAID", paidLabel };
  const doc = await Invoice.findOne({ invoiceNumber });
  if (!doc) return missing("invoice");
  doc.status = "PAID";
  doc.paidAt = new Date();
  doc.paymentMethod = doc.paymentMethod ?? "UAE_WIRE";
  await doc.save();
  return { ok: true, invoiceNumber, status: "PAID", paidLabel, paymentMethod: doc.paymentMethod };
}

async function issueCertificate(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const studentId = field(body.studentId, 20);
  const studentName = field(body.studentName, 120);
  const trackTitle = field(body.trackTitle, 200);
  const syllabusCode = field(body.syllabusCode, 20);
  const grade = field(body.grade, 60);
  const completionDate = parseDate(body.completionDate);
  if (studentName.length < 2) return invalid("Please enter the student’s name as it should appear.");
  if (trackTitle.length < 3) return invalid("Please enter the track or programme completed.");
  if (!grade) return invalid("Please enter a grade.");
  if (!completionDate || completionDate.getTime() > Date.now() + 24 * 60 * 60 * 1000) return invalid("Please enter the completion date.");
  const issuedBy = `${institute.leadership.academicDirector.name}, ${institute.leadership.academicDirector.title}`;

  const build = (certId: string): AdminCertificate => ({
    certId,
    trackTitle,
    syllabusCode: syllabusCode || null,
    completionLabel: formatDate(completionDate),
    grade,
    issuedBy,
    status: "ISSUED",
    studentName,
  });

  if (demo) return { ok: true, demo, certificate: build(generateCertificateId()) };

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const doc = await Certificate.create({
        certId: generateCertificateId(),
        studentName,
        studentId: STUDENT_ID.test(studentId) ? studentId : null,
        trackTitle,
        syllabusCode: syllabusCode || null,
        completionDate,
        grade,
        issuedBy,
        status: "ISSUED",
        issuedAt: new Date(),
      });
      return { ok: true, certificate: { ...toCanvasCertificate(doc.toObject()), studentName } };
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }
  return failure(500, "save-failed", "A certificate number could not be assigned. Please try again.");
}

async function revokeCertificate(body: Record<string, unknown>, demo: boolean): Promise<ActionOutcome> {
  const certId = field(body.certId, 20).toUpperCase();
  const reason = field(body.reason, 300);
  if (!/^RIW-CERT-[A-Z0-9]{4}$/.test(certId)) return invalid("Choose a certificate.");
  if (reason.length < 3) return invalid("Please record the reason for revocation.");
  if (demo) return { ok: true, demo, certId, status: "REVOKED" };
  const result = await Certificate.updateOne({ certId }, { status: "REVOKED", revokedReason: reason });
  if (result.matchedCount === 0) return missing("certificate");
  return { ok: true, certId, status: "REVOKED" };
}

/* ── Dispatcher ─────────────────────────────────────────────────────── */

const DIRECTOR_ACTIONS = new Set(["student.create", "invoice.create", "invoice.markPaid", "certificate.issue", "certificate.revoke"]);

export async function runAdminAction(viewer: Viewer, body: Record<string, unknown>): Promise<ActionOutcome> {
  const action = field(body.action, 40);
  const demo = viewer.kind === "demo";
  if (DIRECTOR_ACTIONS.has(action) && viewer.role !== "DIRECTOR") return directorOnly();
  if (!demo) {
    if (!isDatabaseConfigured()) return failure(503, "database-unavailable", "The database has not been connected yet.");
    await connectToDatabase();
  }

  switch (action) {
    case "inquiry.status":
      return setInquiryStatus(body, demo);
    case "student.create":
      return createStudent(body, demo);
    case "enrollment.week":
      return setWeekStatus(body, demo);
    case "session.create":
      return createSession(body, demo);
    case "session.update":
      return updateSession(body, demo);
    case "submission.feedback":
      return saveFeedback(body, demo, viewer.name);
    case "invoice.create":
      return createInvoice(body, demo);
    case "invoice.markPaid":
      return markInvoicePaid(body, demo);
    case "certificate.issue":
      return issueCertificate(body, demo);
    case "certificate.revoke":
      return revokeCertificate(body, demo);
    default:
      return failure(400, "unknown-action", "That action is not recognised.");
  }
}
