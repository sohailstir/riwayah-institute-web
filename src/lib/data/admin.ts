import { cache } from "react";
import { institute } from "@/config/institute";
import { getSyllabus } from "@/content/syllabi";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { buildDemoAdmin } from "@/lib/demo/fixtures";
import { formatDate, formatDateTime } from "@/lib/format";
import { retainerFor, toCanvasCertificate, toCanvasInvoice, toWeeks, type WithId } from "@/lib/data/mappers";
import type { AdminDataset, AdminInquiry, AdminSession, AdminStudent, InquiryStatus } from "@/lib/lms-types";
import { canUseCommandCenter, getViewer } from "@/lib/viewer";
import { AudioSubmission, type AudioSubmissionRecord } from "@/models/AudioSubmission";
import { Certificate, type CertificateRecord } from "@/models/Certificate";
import { DiagnosticInquiry, type DiagnosticInquiryRecord } from "@/models/DiagnosticInquiry";
import { Enrollment, type EnrollmentRecord } from "@/models/Enrollment";
import { Invoice, type InvoiceRecord } from "@/models/Invoice";
import { SessionLog, type SessionLogRecord } from "@/models/SessionLog";
import { User, type UserRecord } from "@/models/User";

export type AdminLoad =
  | { status: "ok"; data: AdminDataset }
  | { status: "none" }
  | { status: "forbidden" }
  | { status: "unavailable" };

const zone = institute.timezone;

function placementOf(data: Record<string, unknown> | null): string | null {
  if (!data || typeof data.syllabusCode !== "string") return null;
  const tier = typeof data.tierName === "string" && data.tierName ? ` · ${data.tierName}` : "";
  return `${data.syllabusCode}${tier}`;
}

export function toAdminSession(doc: WithId<SessionLogRecord>): AdminSession {
  return {
    id: String(doc._id),
    number: doc.sessionNumber,
    startsAt: doc.date.toISOString(),
    startsLabel: formatDateTime(doc.date, zone),
    status: doc.status,
    directorNotes: doc.directorNotes ?? null,
    recordingUrl: doc.recordingUrl ?? null,
    reschedule: doc.rescheduleRequest
      ? {
          status: doc.rescheduleRequest.status,
          preferredTimes: doc.rescheduleRequest.preferredTimes,
          reason: doc.rescheduleRequest.reason,
        }
      : null,
  };
}

export function toAdminInquiry(doc: DiagnosticInquiryRecord & { createdAt?: Date }): AdminInquiry {
  return {
    referenceId: doc.referenceId,
    fullName: doc.fullName,
    email: doc.email,
    whatsapp: doc.whatsapp,
    country: doc.country,
    timezone: doc.timezone,
    track: doc.track,
    facultyPreference: doc.facultyPreference,
    currentLevel: doc.currentLevel,
    placement: placementOf(doc.diagnosticScoreData),
    notes: doc.notes ?? "",
    status: doc.status as InquiryStatus,
    createdLabel: doc.createdAt ? formatDateTime(doc.createdAt, zone) : formatDate(doc.consentAt, zone),
  };
}

export function toAdminStudent(
  user: UserRecord,
  enrollment: WithId<EnrollmentRecord> | undefined,
  sessions: Array<WithId<SessionLogRecord>>,
): AdminStudent {
  return {
    studentId: user.studentId ?? "",
    name: user.name,
    email: user.email,
    timezone: user.timezone,
    trackTitle: enrollment?.trackTitle ?? null,
    syllabusCode: enrollment?.syllabusCode ?? null,
    syllabusTitle: enrollment ? (getSyllabus(enrollment.syllabusCode)?.title ?? enrollment.syllabusCode) : null,
    facultyName: enrollment?.facultyName ?? null,
    retainer: enrollment ? retainerFor(enrollment.retainerSize, sessions) : null,
    weeks: enrollment ? toWeeks(enrollment.weeklyModules) : [],
    sessions: sessions.map(toAdminSession),
  };
}

/** The Command Center dataset: fixtures for the demo, the database otherwise. */
export const loadAdminDataset = cache(async (): Promise<AdminLoad> => {
  const viewer = await getViewer();
  if (!viewer) return { status: "none" };
  if (!canUseCommandCenter(viewer)) return { status: "forbidden" };
  if (viewer.kind === "demo") return { status: "ok", data: buildDemoAdmin() };
  if (!isDatabaseConfigured()) return { status: "unavailable" };

  try {
    await connectToDatabase();
    const [inquiries, students, enrollments, sessions, submissions, invoices, certificates] = await Promise.all([
      DiagnosticInquiry.find().sort({ createdAt: -1 }).limit(200).lean<Array<WithId<DiagnosticInquiryRecord>>>(),
      User.find({ role: "STUDENT" }).sort({ createdAt: -1 }).limit(300).lean<Array<WithId<UserRecord>>>(),
      Enrollment.find({ status: { $ne: "COMPLETED" } }).sort({ startedAt: -1 }).lean<Array<WithId<EnrollmentRecord>>>(),
      SessionLog.find().sort({ date: 1 }).limit(2000).lean<Array<WithId<SessionLogRecord>>>(),
      AudioSubmission.find().sort({ submittedAt: -1 }).limit(80).lean<Array<WithId<AudioSubmissionRecord>>>(),
      Invoice.find().sort({ issuedAt: -1 }).limit(200).lean<Array<WithId<InvoiceRecord>>>(),
      Certificate.find().sort({ issuedAt: -1 }).limit(200).lean<Array<WithId<CertificateRecord>>>(),
    ]);

    const names = new Map(students.map((student) => [student.studentId ?? "", student.name]));
    const nameOf = (studentId: string | null | undefined) => names.get(studentId ?? "") ?? studentId ?? "";

    return {
      status: "ok",
      data: {
        mode: "live",
        viewer: { name: viewer.name, role: viewer.role === "FACULTY" ? "FACULTY" : "DIRECTOR" },
        inquiries: inquiries.map(toAdminInquiry),
        students: students
          .filter((student) => student.studentId)
          .map((student) => {
            const enrollment = enrollments.find((item) => item.studentId === student.studentId);
            const own = sessions.filter(
              (session) =>
                session.studentId === student.studentId &&
                (!enrollment || !session.enrollmentId || String(session.enrollmentId) === String(enrollment._id)),
            );
            return toAdminStudent(student, enrollment, own);
          }),
        submissions: submissions.map((submission) => ({
          id: String(submission._id),
          studentId: submission.studentId,
          studentName: nameOf(submission.studentId),
          moduleTitle: submission.moduleTitle,
          submittedLabel: formatDateTime(submission.submittedAt, zone),
          studentNote: submission.studentNote ?? "",
          facultyFeedback: submission.facultyFeedback ?? null,
          audioUrl: `/api/portal/submissions/${String(submission._id)}/audio`,
        })),
        invoices: invoices.map((invoice) => ({
          ...toCanvasInvoice(invoice),
          studentId: invoice.studentId,
          studentName: nameOf(invoice.studentId),
        })),
        certificates: certificates.map((certificate) => ({
          ...toCanvasCertificate(certificate),
          studentName: certificate.studentName,
        })),
      },
    };
  } catch (error) {
    console.error("[admin] Could not load the Command Center:", error instanceof Error ? error.message : "unknown error");
    return { status: "unavailable" };
  }
});
