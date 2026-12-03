import { NextResponse, type NextRequest } from "next/server";
import { fail } from "@/lib/api";
import { isSameOrigin } from "@/lib/server-utils";
import { DEMO_COOKIE } from "@/lib/viewer";

/**
 * POST /api/demo: enters or leaves a demonstration preview.
 * Form fields: role = "student" | "director", intent = "enter" | "exit".
 * The cookie only selects fixture data; it grants no access to real records.
 */

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail(403, "cross-origin", "This request must come from the Riwayah Institute website.");
  const form = await request.formData().catch(() => null);
  const role = form?.get("role") === "director" ? "director" : "student";
  const exiting = form?.get("intent") === "exit";

  const destination = new URL(role === "director" ? "/admin" : "/portal", request.url);
  const response = NextResponse.redirect(destination, 303);

  if (exiting) {
    response.cookies.delete(DEMO_COOKIE);
  } else {
    response.cookies.set(DEMO_COOKIE, role, {
      httpOnly: true,
      sameSite: "lax",
      secure: destination.protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 2,
    });
  }
  return response;
}
