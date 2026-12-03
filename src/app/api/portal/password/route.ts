import type { NextRequest } from "next/server";
import { badRequest, databaseOffline, fail, json, readJson, unauthorised } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { hashPassword, PASSWORD_RULES, verifyPassword } from "@/lib/passwords";
import { getViewer } from "@/lib/viewer";
import { User } from "@/models/User";

/** POST /api/portal/password: { currentPassword, newPassword } for signed-in accounts. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return unauthorised();
  if (viewer.kind === "demo") return fail(403, "demo-mode", "Passwords cannot be changed in the demonstration.");
  const body = await readJson(request);
  if (!body) return badRequest();

  const current = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const next = typeof body.newPassword === "string" ? body.newPassword : "";
  if (next.length < PASSWORD_RULES.min || next.length > PASSWORD_RULES.max) {
    return fail(422, "weak-password", `Please choose a password of at least ${PASSWORD_RULES.min} characters.`);
  }
  if (next === current) return fail(422, "same-password", "Please choose a password different from your current one.");

  if (!isDatabaseConfigured()) return databaseOffline();
  try {
    await connectToDatabase();
    const user = await User.findOne({ email: viewer.email }).select("+passwordHash");
    if (!user || !(await verifyPassword(current, user.passwordHash))) {
      return fail(422, "wrong-password", "Your current password is not correct.");
    }
    user.passwordHash = await hashPassword(next);
    user.mustChangePassword = false;
    await user.save();
    return json({ ok: true });
  } catch (error) {
    console.error("[portal] Password change failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "save-failed", "Your password could not be changed. Please try again.");
  }
}
