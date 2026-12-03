import type { Types } from "mongoose";
import { getSyllabus } from "@/content/syllabi";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import type {
  CanvasCertificate,
  CanvasInvoice,
  CanvasRetainer,
  CanvasSession,
  CanvasSubmission,
  CanvasWeek,
  CurrencyCode,
} from "@/lib/lms-types";
import type { AudioSubmissionRecord } from "@/models/AudioSubmission";
import type { CertificateRecord } from "@/models/Certificate";
import type { WeeklyModuleRecord } from "@/models/Enrollment";
import type { InvoiceRecord } from "@/models/Invoice";
import type { SessionLogRecord } from "@/models/SessionLog";

/** Mapping from database records (lean documents) to serializable view models. */

export type WithId<T> = T & { _id: Types.ObjectId };

export function toWeeks(modules: WeeklyModuleRecord[]): CanvasWeek[] {
  return [...modules]
    .sort((a, b) => a.week - b.week)
    .map((module) => ({
      week: module.week,
      title: module.title,
      objectives: module.objectives ?? [],
      focus: module.focus ?? "",
      deliverable: module.deliverable ?? "",
      status: module.status,
    }));
}

/** Weekly modules seeded from the syllabus catalogue (first week in progress). */
export function seedWeeks(syllabusCode: string): WeeklyModuleRecord[] {
  return (getSyllabus(syllabusCode)?.weeks ?? []).map((week, index) => ({
    week: index + 1,
    title: week.title,
    objectives: [week.objective],
    focus: week.focus,
    deliverable: week.deliverable,
    status: index === 0 ? "IN_PROGRESS" : "UPCOMING",
  }));
}

export function retainerFor(size: number, sessions: Array<{ status: string }>): CanvasRetainer {
  const safeSize = Math.max(1, size);
  const delivered = sessions.filter((session) => session.status === "COMPLETED" || session.status === "MISSED").length;
  const used = delivered % safeSize;
  return { size: safeSize, used, current: Math.min(safeSize, used + 1) };
}

export function toCanvasSession(doc: WithId<SessionLogRecord>, timeZone: string): CanvasSession {
  return {
    id: String(doc._id),
    number: doc.sessionNumber,
    startsAt: doc.date.toISOString(),
    startsLabel: formatDateTime(doc.date, timeZone),
    durationMinutes: doc.durationMinutes,
    status: doc.status,
    meetingLink: doc.meetingLink,
    recordingUrl: doc.recordingUrl ?? null,
    directorNotes: doc.directorNotes ?? null,
    reschedule: doc.rescheduleRequest
      ? {
          status: doc.rescheduleRequest.status,
          preferredTimes: doc.rescheduleRequest.preferredTimes,
          requestedLabel: formatDateTime(doc.rescheduleRequest.requestedAt, timeZone),
        }
      : null,
  };
}

export function toCanvasSubmission(doc: WithId<AudioSubmissionRecord>, timeZone: string): CanvasSubmission {
  return {
    id: String(doc._id),
    moduleTitle: doc.moduleTitle,
    submittedLabel: formatDateTime(doc.submittedAt, timeZone),
    studentNote: doc.studentNote ?? "",
    facultyFeedback: doc.facultyFeedback ?? null,
    reviewedBy: doc.reviewedBy ?? null,
    reviewedLabel: doc.reviewedAt ? formatDateTime(doc.reviewedAt, timeZone) : null,
    audioUrl: `/api/portal/submissions/${String(doc._id)}/audio`,
  };
}

export function toCanvasInvoice(doc: InvoiceRecord): CanvasInvoice {
  return {
    invoiceNumber: doc.invoiceNumber,
    description: doc.description,
    amount: doc.amount,
    currency: doc.currency as CurrencyCode,
    amountLabel: formatMoney(doc.amount, doc.currency),
    status: doc.status,
    paymentMethod: doc.paymentMethod ?? null,
    remittanceReference: doc.remittanceReference ?? null,
    issuedLabel: formatDate(doc.issuedAt),
    dueLabel: doc.dueAt ? formatDate(doc.dueAt) : null,
    paidLabel: doc.paidAt ? formatDate(doc.paidAt) : null,
  };
}

export function toCanvasCertificate(doc: CertificateRecord): CanvasCertificate {
  return {
    certId: doc.certId,
    trackTitle: doc.trackTitle,
    syllabusCode: doc.syllabusCode ?? null,
    completionLabel: formatDate(doc.completionDate),
    grade: doc.grade,
    issuedBy: doc.issuedBy,
    status: doc.status,
  };
}
