import { Schema, model, models, type Model } from "mongoose";

/** An application for the Virtual Diagnostic Assessment, submitted via /admissions. */

export const INQUIRY_STATUSES = ["NEW", "SCHEDULED", "ADMITTED"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface DiagnosticInquiryRecord {
  referenceId: string;
  fullName: string;
  email: string;
  whatsapp: string;
  country: string;
  timezone: string;
  track: string;
  facultyPreference: string;
  currentLevel: string;
  diagnosticScoreData: Record<string, unknown> | null;
  preferredSchedule: {
    days: string[];
    windows: string[];
    sessionsPerWeek: number | null;
  };
  notes: string;
  status: InquiryStatus;
  consentAt: Date;
  source: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const DiagnosticInquirySchema = new Schema<DiagnosticInquiryRecord>(
  {
    referenceId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160, index: true },
    whatsapp: { type: String, required: true, trim: true, maxlength: 20 },
    country: { type: String, required: true, trim: true, maxlength: 80 },
    timezone: { type: String, required: true, trim: true, maxlength: 64 },
    track: { type: String, required: true },
    facultyPreference: { type: String, required: true },
    currentLevel: { type: String, required: true },
    diagnosticScoreData: { type: Schema.Types.Mixed, default: null },
    preferredSchedule: {
      days: { type: [String], default: [] },
      windows: { type: [String], default: [] },
      sessionsPerWeek: { type: Number, default: null },
    },
    notes: { type: String, default: "", maxlength: 1500 },
    status: { type: String, enum: INQUIRY_STATUSES, default: "NEW", index: true },
    consentAt: { type: Date, required: true },
    source: { type: String, default: "admissions-form" },
  },
  { timestamps: true, collection: "diagnostic_inquiries" },
);

export const DiagnosticInquiry: Model<DiagnosticInquiryRecord> =
  (models.DiagnosticInquiry as Model<DiagnosticInquiryRecord> | undefined) ??
  model<DiagnosticInquiryRecord>("DiagnosticInquiry", DiagnosticInquirySchema);
