import { Schema, model, models, type Model } from "mongoose";

/** A student, faculty member or the Academic Director. */

export const ROLES = ["STUDENT", "FACULTY", "DIRECTOR"] as const;
export type Role = (typeof ROLES)[number];

export interface UserRecord {
  name: string;
  email: string;
  /** scrypt hash; excluded from queries unless explicitly selected. */
  passwordHash: string;
  role: Role;
  /** e.g. RIW-ST-508 (students only). */
  studentId?: string | null;
  assignedTrack?: string | null;
  assignedFaculty?: string | null;
  timezone: string;
  phone?: string | null;
  active: boolean;
  mustChangePassword: boolean;
  lastLoginAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<UserRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 160 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "STUDENT", index: true },
    studentId: { type: String, unique: true, sparse: true },
    assignedTrack: { type: String, default: null },
    assignedFaculty: { type: String, default: null },
    timezone: { type: String, default: "Asia/Dubai" },
    phone: { type: String, default: null },
    active: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "users" },
);

export const User: Model<UserRecord> = (models.User as Model<UserRecord> | undefined) ?? model<UserRecord>("User", UserSchema);
