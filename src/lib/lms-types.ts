/**
 * Serializable view models for the Student Canvas, the Command Center and
 * certificate verification. Shared by server data loaders and client
 * components; contains types only.
 */

export type DataMode = "live" | "demo";
export type WeekStatus = "COMPLETED" | "IN_PROGRESS" | "UPCOMING";
export type SessionStatus = "SCHEDULED" | "COMPLETED" | "MISSED" | "CANCELLED";
export type RescheduleStatus = "PENDING" | "APPROVED" | "DECLINED";
export type InvoiceStatus = "PENDING" | "PROOF_UPLOADED" | "PAID";
export type PaymentMethod = "STRIPE" | "UAE_WIRE";
export type CertificateStatus = "ISSUED" | "REVOKED";
export type InquiryStatus = "NEW" | "SCHEDULED" | "ADMITTED";
export type CurrencyCode = "AED" | "GBP" | "USD";

export interface CanvasWeek {
  week: number;
  title: string;
  objectives: string[];
  focus: string;
  deliverable: string;
  status: WeekStatus;
}

export interface CanvasResource {
  title: string;
  kind: "pdf" | "audio" | "link";
  url: string;
  note?: string | null;
}

export interface CanvasRetainer {
  size: number;
  /** Sessions delivered (or counted as delivered) in the current retainer. */
  used: number;
  /** The session the student is now working towards, e.g. 3 (of 8). */
  current: number;
}

export interface CanvasEnrollment {
  id: string;
  trackId: string;
  trackTitle: string;
  syllabusCode: string;
  syllabusTitle: string;
  policyCode: string;
  facultyName: string;
  sessionMinutes: number;
  retainer: CanvasRetainer;
  weeks: CanvasWeek[];
  resources: CanvasResource[];
}

export interface CanvasSession {
  id: string;
  number: number;
  startsAt: string;
  /** Formatted in the student's time zone on the server. */
  startsLabel: string;
  durationMinutes: number;
  status: SessionStatus;
  meetingLink: string;
  recordingUrl: string | null;
  directorNotes: string | null;
  reschedule: { status: RescheduleStatus; preferredTimes: string; requestedLabel: string } | null;
}

export interface CanvasSubmission {
  id: string;
  moduleTitle: string;
  submittedLabel: string;
  studentNote: string;
  facultyFeedback: string | null;
  reviewedBy: string | null;
  reviewedLabel: string | null;
  /** Playable URL, or null when the recording is not available (e.g. demo samples). */
  audioUrl: string | null;
}

export interface CanvasInvoice {
  invoiceNumber: string;
  description: string;
  amount: number;
  currency: CurrencyCode;
  amountLabel: string;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod | null;
  remittanceReference: string | null;
  issuedLabel: string;
  dueLabel: string | null;
  paidLabel: string | null;
}

export interface CanvasCertificate {
  certId: string;
  trackTitle: string;
  syllabusCode: string | null;
  completionLabel: string;
  grade: string;
  issuedBy: string;
  status: CertificateStatus;
}

export interface CanvasStudent {
  name: string;
  email: string;
  studentId: string;
  timezone: string;
  mustChangePassword: boolean;
}

export interface StudentCanvas {
  mode: DataMode;
  student: CanvasStudent;
  enrollment: CanvasEnrollment | null;
  sessions: CanvasSession[];
  submissions: CanvasSubmission[];
  invoices: CanvasInvoice[];
  certificates: CanvasCertificate[];
}

/* ── Command Center ─────────────────────────────────────────────────── */

export interface AdminInquiry {
  referenceId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  country: string;
  timezone: string;
  track: string;
  facultyPreference: string;
  currentLevel: string;
  placement: string | null;
  notes: string;
  status: InquiryStatus;
  createdLabel: string;
}

export interface AdminSession {
  id: string;
  number: number;
  startsAt: string;
  startsLabel: string;
  status: SessionStatus;
  directorNotes: string | null;
  recordingUrl: string | null;
  reschedule: { status: RescheduleStatus; preferredTimes: string; reason: string } | null;
}

export interface AdminStudent {
  studentId: string;
  name: string;
  email: string;
  timezone: string;
  trackTitle: string | null;
  syllabusCode: string | null;
  syllabusTitle: string | null;
  facultyName: string | null;
  retainer: CanvasRetainer | null;
  weeks: CanvasWeek[];
  sessions: AdminSession[];
}

export interface AdminSubmission {
  id: string;
  studentId: string;
  studentName: string;
  moduleTitle: string;
  submittedLabel: string;
  studentNote: string;
  facultyFeedback: string | null;
  audioUrl: string | null;
}

export interface AdminInvoice extends CanvasInvoice {
  studentId: string;
  studentName: string;
}

export interface AdminCertificate extends CanvasCertificate {
  studentName: string;
  /** Demonstration only: issued in this browser session and never saved. */
  unsaved?: boolean;
}

export interface AdminDataset {
  mode: DataMode;
  viewer: { name: string; role: "DIRECTOR" | "FACULTY" };
  inquiries: AdminInquiry[];
  students: AdminStudent[];
  submissions: AdminSubmission[];
  invoices: AdminInvoice[];
  certificates: AdminCertificate[];
}

/* ── Verification ───────────────────────────────────────────────────── */

export interface PublicCertificate {
  certId: string;
  studentName: string;
  trackTitle: string;
  syllabusCode: string | null;
  syllabusTitle: string | null;
  completionLabel: string;
  grade: string;
  issuedBy: string;
  issuedLabel: string;
  revokedReason: string | null;
}

export type VerificationResult =
  | { state: "valid" | "revoked" | "demo"; certId: string; certificate: PublicCertificate }
  | { state: "not-found" | "invalid" | "unavailable"; certId: string };
