import type { DefaultSession } from "next-auth";

/**
 * Session and user fields added by src/auth.ts. JWT fields are narrowed at
 * runtime in the session callback, so no JWT augmentation is needed.
 */

type RiwayahRole = "STUDENT" | "FACULTY" | "DIRECTOR";

declare module "next-auth" {
  interface User {
    role?: RiwayahRole;
    studentId?: string;
  }

  interface Session {
    user: {
      id: string;
      role: RiwayahRole;
      studentId?: string;
    } & DefaultSession["user"];
  }
}
