import { Schema, model, models, type Model, type Types } from "mongoose";

/** A student's enrolment in a suite, with its six-week roadmap and resources. */

export const WEEK_STATUSES = ["COMPLETED", "IN_PROGRESS", "UPCOMING"] as const;
export type WeekStatus = (typeof WEEK_STATUSES)[number];

export const RESOURCE_KINDS = ["pdf", "audio", "link"] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export interface WeeklyModuleRecord {
  week: number;
  title: string;
  objectives: string[];
  /** Tajwīd, vocal or philological focus. */
  focus: string;
  deliverable: string;
  status: WeekStatus;
}

export interface ResourceRecord {
  title: string;
  kind: ResourceKind;
  url: string;
  note?: string | null;
}

export interface EnrollmentRecord {
  studentId: string;
  userId?: Types.ObjectId | null;
  trackId: string;
  trackTitle: string;
  syllabusCode: string;
  policyCode: string;
  facultyName: string;
  sessionMinutes: number;
  retainerSize: number;
  weeklyModules: WeeklyModuleRecord[];
  resources: ResourceRecord[];
  status: "ACTIVE" | "COMPLETED" | "PAUSED";
  startedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const WeeklyModuleSchema = new Schema<WeeklyModuleRecord>(
  {
    week: { type: Number, required: true },
    title: { type: String, required: true },
    objectives: { type: [String], default: [] },
    focus: { type: String, default: "" },
    deliverable: { type: String, default: "" },
    status: { type: String, enum: WEEK_STATUSES, default: "UPCOMING" },
  },
  { _id: false },
);

const ResourceSchema = new Schema<ResourceRecord>(
  {
    title: { type: String, required: true },
    kind: { type: String, enum: RESOURCE_KINDS, default: "link" },
    url: { type: String, default: "" },
    note: { type: String, default: null },
  },
  { _id: false },
);

const EnrollmentSchema = new Schema<EnrollmentRecord>(
  {
    studentId: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    trackId: { type: String, required: true },
    trackTitle: { type: String, required: true },
    syllabusCode: { type: String, required: true },
    policyCode: { type: String, default: "RIW-POL-24A" },
    facultyName: { type: String, default: "" },
    sessionMinutes: { type: Number, default: 40 },
    retainerSize: { type: Number, default: 8 },
    weeklyModules: { type: [WeeklyModuleSchema], default: [] },
    resources: { type: [ResourceSchema], default: [] },
    status: { type: String, enum: ["ACTIVE", "COMPLETED", "PAUSED"], default: "ACTIVE", index: true },
    startedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true, collection: "enrollments" },
);

export const Enrollment: Model<EnrollmentRecord> =
  (models.Enrollment as Model<EnrollmentRecord> | undefined) ?? model<EnrollmentRecord>("Enrollment", EnrollmentSchema);
