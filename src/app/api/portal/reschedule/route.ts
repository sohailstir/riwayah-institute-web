import { isValidObjectId } from "mongoose";
import type { NextRequest } from "next/server";
import { institute } from "@/config/institute";
import { badRequest, databaseOffline, fail, field, json, notFound, readJson, unauthorised } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { buildDemoCanvas, DEMO_STUDENT } from "@/lib/demo/fixtures";
import { formatDateTime, hoursUntil } from "@/lib/format";
import { getViewer, isStudent } from "@/lib/viewer";
import { SessionLog } from "@/models/SessionLog";
import { User } from "@/models/User";

/**
 * POST /api/portal/reschedule: a reschedule request under RIW-POL-24A.
 * Body: { sessionId, preferredTimes, reason }. Requests inside the notice
 * window are refused here; the Office of the Director handles exceptions.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function insideWindow() {
  const hours = institute.academics.rescheduleNoticeHours;
  return fail(
    422,
    "inside-notice-window",
    `This session begins in less than ${hours} hours. Under RIW-POL-24A it can no longer be moved online; for illness or an emergency, please write to the Office of the Director.`,
  );
}

export async function POST(request: NextRequest) {
  const viewer = await getViewer();
  if (!isStudent(viewer)) return unauthorised();
  const body = await readJson(request);
  if (!body) return badRequest();

  const sessionId = field(body.sessionId, 64);
  const preferredTimes = field(body.preferredTimes, 300);
  const reason = field(body.reason, 600);
  if (!sessionId) return badRequest();
  if (preferredTimes.length < 3) return fail(422, "missing-times", "Please suggest one or more alternative times.");

  const noticeHours = institute.academics.rescheduleNoticeHours;

  if (viewer.kind === "demo") {
    const session = buildDemoCanvas().sessions.find((item) => item.id === sessionId && item.status === "SCHEDULED");
    if (!session) return notFound("session");
    if (hoursUntil(session.startsAt) < noticeHours) return insideWindow();
    return json({
      ok: true,
      demo: true,
      reschedule: { status: "PENDING", preferredTimes, requestedLabel: formatDateTime(new Date(), DEMO_STUDENT.timezone) },
    });
  }

  if (!isDatabaseConfigured()) return databaseOffline();
  if (!isValidObjectId(sessionId)) return notFound("session");
  try {
    await connectToDatabase();
    const session = await SessionLog.findOne({ _id: sessionId, studentId: viewer.studentId });
    if (!session || session.status !== "SCHEDULED") return notFound("session");
    if (hoursUntil(session.date) < noticeHours) return insideWindow();
    if (session.rescheduleRequest?.status === "PENDING") {
      return fail(409, "already-requested", "A reschedule request for this session is already with the Admissions Desk.");
    }
    const requestedAt = new Date();
    session.rescheduleRequest = { requestedAt, preferredTimes, reason, status: "PENDING" };
    await session.save();
    const user = await User.findOne({ studentId: viewer.studentId }).select("timezone").lean<{ timezone?: string }>();
    return json({
      ok: true,
      reschedule: { status: "PENDING", preferredTimes, requestedLabel: formatDateTime(requestedAt, user?.timezone) },
    });
  } catch (error) {
    console.error("[portal] Reschedule request failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "save-failed", "The request could not be saved. Please try again.");
  }
}
