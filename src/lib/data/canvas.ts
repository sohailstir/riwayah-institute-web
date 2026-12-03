import { cache } from "react";
import { getSyllabus } from "@/content/syllabi";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { buildDemoCanvas } from "@/lib/demo/fixtures";
import {
  retainerFor,
  toCanvasCertificate,
  toCanvasInvoice,
  toCanvasSession,
  toCanvasSubmission,
  toWeeks,
  type WithId,
} from "@/lib/data/mappers";
import type { StudentCanvas } from "@/lib/lms-types";
import { getViewer } from "@/lib/viewer";
import { AudioSubmission, type AudioSubmissionRecord } from "@/models/AudioSubmission";
import { Certificate, type CertificateRecord } from "@/models/Certificate";
import { Enrollment, type EnrollmentRecord } from "@/models/Enrollment";
import { Invoice, type InvoiceRecord } from "@/models/Invoice";
import { SessionLog, type SessionLogRecord } from "@/models/SessionLog";
import { User, type UserRecord } from "@/models/User";

export type CanvasLoad = { status: "ok"; canvas: StudentCanvas } | { status: "unavailable" } | { status: "none" };

/**
 * The signed-in student's canvas: fixtures for the demo viewer, the
 * database for real students. Memoised per request.
 */
export const loadStudentCanvas = cache(async (): Promise<CanvasLoad> => {
  const viewer = await getViewer();
  if (!viewer || viewer.role !== "STUDENT" || !viewer.studentId) return { status: "none" };
  if (viewer.kind === "demo") return { status: "ok", canvas: buildDemoCanvas() };
  if (!isDatabaseConfigured()) return { status: "unavailable" };

  const studentId = viewer.studentId;
  try {
    await connectToDatabase();
    const [user, enrollment, sessions, submissions, invoices, certificates] = await Promise.all([
      User.findOne({ studentId }).lean<WithId<UserRecord>>(),
      Enrollment.findOne({ studentId, status: { $ne: "COMPLETED" } })
        .sort({ startedAt: -1 })
        .lean<WithId<EnrollmentRecord>>(),
      SessionLog.find({ studentId }).sort({ date: 1 }).lean<Array<WithId<SessionLogRecord>>>(),
      AudioSubmission.find({ studentId }).sort({ submittedAt: -1 }).limit(30).lean<Array<WithId<AudioSubmissionRecord>>>(),
      Invoice.find({ studentId }).sort({ issuedAt: -1 }).lean<Array<WithId<InvoiceRecord>>>(),
      Certificate.find({ studentId }).sort({ completionDate: -1 }).lean<Array<WithId<CertificateRecord>>>(),
    ]);
    if (!user) return { status: "none" };

    const zone = user.timezone;
    const enrollmentSessions = enrollment
      ? sessions.filter((session) => !session.enrollmentId || String(session.enrollmentId) === String(enrollment._id))
      : [];

    return {
      status: "ok",
      canvas: {
        mode: "live",
        student: {
          name: user.name,
          email: user.email,
          studentId,
          timezone: zone,
          mustChangePassword: user.mustChangePassword,
        },
        enrollment: enrollment
          ? {
              id: String(enrollment._id),
              trackId: enrollment.trackId,
              trackTitle: enrollment.trackTitle,
              syllabusCode: enrollment.syllabusCode,
              syllabusTitle: getSyllabus(enrollment.syllabusCode)?.title ?? enrollment.syllabusCode,
              policyCode: enrollment.policyCode,
              facultyName: enrollment.facultyName,
              sessionMinutes: enrollment.sessionMinutes,
              retainer: retainerFor(enrollment.retainerSize, enrollmentSessions),
              weeks: toWeeks(enrollment.weeklyModules),
              resources: enrollment.resources.map((resource) => ({
                title: resource.title,
                kind: resource.kind,
                url: resource.url,
                note: resource.note ?? null,
              })),
            }
          : null,
        sessions: sessions.map((session) => toCanvasSession(session, zone)),
        submissions: submissions.map((submission) => toCanvasSubmission(submission, zone)),
        invoices: invoices.map(toCanvasInvoice),
        certificates: certificates.map(toCanvasCertificate),
      },
    };
  } catch (error) {
    console.error("[portal] Could not load the Student Canvas:", error instanceof Error ? error.message : "unknown error");
    return { status: "unavailable" };
  }
});
