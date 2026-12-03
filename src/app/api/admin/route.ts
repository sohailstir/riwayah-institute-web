import type { NextRequest } from "next/server";
import { badRequest, fail, forbidden, json, readJson, unauthorised } from "@/lib/api";
import { runAdminAction } from "@/lib/admin-actions";
import { canUseCommandCenter, getViewer } from "@/lib/viewer";

/**
 * POST /api/admin: Command Center actions, as { action, ...fields }.
 * Requires a DIRECTOR or FACULTY viewer; demonstration viewers receive
 * simulated results and nothing is written.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return unauthorised();
  if (!canUseCommandCenter(viewer)) return forbidden();
  const body = await readJson(request, 64_000);
  if (!body) return badRequest();

  try {
    const outcome = await runAdminAction(viewer, body);
    return outcome.ok ? json(outcome) : fail(outcome.status, outcome.error, outcome.message);
  } catch (error) {
    console.error("[admin] Action failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "action-failed", "The action could not be completed. Please try again.");
  }
}
