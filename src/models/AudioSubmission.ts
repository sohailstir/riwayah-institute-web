import { Schema, model, models, type Model } from "mongoose";

/** A practice recording submitted for faculty review. */

export interface AudioSubmissionRecord {
  studentId: string;
  moduleTitle: string;
  /** A data: URL (stored inline) or an https URL. Excluded from queries unless selected. */
  audioDataOrUrl: string;
  mimeType: string;
  sizeBytes: number;
  studentNote: string;
  facultyFeedback?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: Date | null;
  submittedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const AudioSubmissionSchema = new Schema<AudioSubmissionRecord>(
  {
    studentId: { type: String, required: true, index: true },
    moduleTitle: { type: String, required: true, maxlength: 200 },
    audioDataOrUrl: { type: String, required: true, select: false },
    mimeType: { type: String, default: "audio/webm" },
    sizeBytes: { type: Number, default: 0 },
    studentNote: { type: String, default: "", maxlength: 1000 },
    facultyFeedback: { type: String, default: null, maxlength: 4000 },
    reviewedBy: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
    submittedAt: { type: Date, default: () => new Date(), index: true },
  },
  { timestamps: true, collection: "audio_submissions" },
);

export const AudioSubmission: Model<AudioSubmissionRecord> =
  (models.AudioSubmission as Model<AudioSubmissionRecord> | undefined) ??
  model<AudioSubmissionRecord>("AudioSubmission", AudioSubmissionSchema);
