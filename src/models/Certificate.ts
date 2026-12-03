import { Schema, model, models, type Model } from "mongoose";

/** A certificate of completion, verifiable at /verify/[certId]. */

export const CERTIFICATE_STATUSES = ["ISSUED", "REVOKED"] as const;
export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

export interface CertificateRecord {
  /** e.g. RIW-CERT-9QX4 */
  certId: string;
  studentName: string;
  studentId?: string | null;
  trackTitle: string;
  syllabusCode?: string | null;
  completionDate: Date;
  grade: string;
  issuedBy: string;
  status: CertificateStatus;
  revokedReason?: string | null;
  issuedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const CertificateSchema = new Schema<CertificateRecord>(
  {
    certId: { type: String, required: true, unique: true },
    studentName: { type: String, required: true, maxlength: 120 },
    studentId: { type: String, default: null, index: true },
    trackTitle: { type: String, required: true, maxlength: 200 },
    syllabusCode: { type: String, default: null },
    completionDate: { type: Date, required: true },
    grade: { type: String, required: true, maxlength: 60 },
    issuedBy: { type: String, required: true, maxlength: 160 },
    status: { type: String, enum: CERTIFICATE_STATUSES, default: "ISSUED" },
    revokedReason: { type: String, default: null, maxlength: 300 },
    issuedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true, collection: "certificates" },
);

export const Certificate: Model<CertificateRecord> =
  (models.Certificate as Model<CertificateRecord> | undefined) ?? model<CertificateRecord>("Certificate", CertificateSchema);
