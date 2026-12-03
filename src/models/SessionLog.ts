import { Schema, model, models, type Model, type Types } from "mongoose";

/** One scheduled or delivered one-to-one session. */

export const SESSION_STATUSES = ["SCHEDULED", "COMPLETED", "MISSED", "CANCELLED"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const RESCHEDULE_STATUSES = ["PENDING", "APPROVED", "DECLINED"] as const;
export type RescheduleStatus = (typeof RESCHEDULE_STATUSES)[number];

export interface RescheduleRequestRecord {
  requestedAt: Date;
  preferredTimes: string;
  reason: string;
  status: RescheduleStatus;
}

export interface SessionLogRecord {
  studentId: string;
  enrollmentId?: Types.ObjectId | null;
  sessionNumber: number;
  date: Date;
  durationMinutes: number;
  meetingLink: string;
  recordingUrl?: string | null;
  directorNotes?: string | null;
  status: SessionStatus;
  rescheduleRequest?: RescheduleRequestRecord | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const RescheduleRequestSchema = new Schema<RescheduleRequestRecord>(
  {
    requestedAt: { type: Date, required: true },
    preferredTimes: { type: String, default: "" },
    reason: { type: String, default: "" },
    status: { type: String, enum: RESCHEDULE_STATUSES, default: "PENDING" },
  },
  { _id: false },
);

const SessionLogSchema = new Schema<SessionLogRecord>(
  {
    studentId: { type: String, required: true, index: true },
    enrollmentId: { type: Schema.Types.ObjectId, ref: "Enrollment", default: null },
    sessionNumber: { type: Number, required: true },
    date: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 40 },
    meetingLink: { type: String, default: "" },
    recordingUrl: { type: String, default: null },
    directorNotes: { type: String, default: null, maxlength: 4000 },
    status: { type: String, enum: SESSION_STATUSES, default: "SCHEDULED" },
    rescheduleRequest: { type: RescheduleRequestSchema, default: null },
  },
  { timestamps: true, collection: "session_logs" },
);

export const SessionLog: Model<SessionLogRecord> =
  (models.SessionLog as Model<SessionLogRecord> | undefined) ?? model<SessionLogRecord>("SessionLog", SessionLogSchema);
