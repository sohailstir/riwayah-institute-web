import { cookies } from "next/headers";
import { cache } from "react";
import { auth } from "@/auth";
import { institute } from "@/config/institute";
import { DEMO_STUDENT } from "@/lib/demo/fixtures";
import { isAccountsEnabled } from "@/lib/integrations";

/**
 * Who is looking at the page: a signed-in account, a visitor previewing a
 * demonstration (cookie set by /api/demo), or nobody. Demo viewers only ever
 * see fixture data and their actions are never written to the database.
 */

export const DEMO_COOKIE = "riwayah_demo";
export type DemoRole = "student" | "director";
export type ViewerRole = "STUDENT" | "FACULTY" | "DIRECTOR";

export type Viewer =
  | { kind: "user"; userId: string; name: string; email: string; role: ViewerRole; studentId: string | null }
  | { kind: "demo"; demo: DemoRole; name: string; role: ViewerRole; studentId: string | null };

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (isAccountsEnabled()) {
    try {
      const session = await auth();
      if (session?.user?.email) {
        return {
          kind: "user",
          userId: session.user.id,
          name: session.user.name ?? "",
          email: session.user.email,
          role: session.user.role,
          studentId: session.user.studentId ?? null,
        };
      }
    } catch (error) {
      console.error("[auth] Session lookup failed:", error instanceof Error ? error.message : "unknown error");
    }
  }

  const demo = (await cookies()).get(DEMO_COOKIE)?.value;
  if (demo === "student") {
    return { kind: "demo", demo, name: DEMO_STUDENT.name, role: "STUDENT", studentId: DEMO_STUDENT.studentId };
  }
  if (demo === "director") {
    return { kind: "demo", demo, name: institute.leadership.academicDirector.name, role: "DIRECTOR", studentId: null };
  }
  return null;
});

export function isStudent(viewer: Viewer | null): viewer is Viewer & { studentId: string } {
  return viewer?.role === "STUDENT" && Boolean(viewer.studentId);
}

export function canUseCommandCenter(viewer: Viewer | null): boolean {
  return viewer?.role === "DIRECTOR" || viewer?.role === "FACULTY";
}
