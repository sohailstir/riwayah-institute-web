import type { NextRequest } from "next/server";
import { badRequest, databaseOffline, fail, field, forbidden, json, unauthorised } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { DEMO_STUDENT } from "@/lib/demo/fixtures";
import { formatDateTime } from "@/lib/format";
import type { CanvasSubmission } from "@/lib/lms-types";
import { isSameOrigin } from "@/lib/server-utils";
import { getViewer, isStudent } from "@/lib/viewer";
import { AudioSubmission } from "@/models/AudioSubmission";
import { User } from "@/models/User";

/**
 * POST /api/portal/submissions: a practice recording for faculty review.
 * Multipart fields: audio (file), moduleTitle, note. Recordings are stored
 * inline (data URL) up to 4 MB, which stays within serverless body limits.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbidden();
  const viewer = await getViewer();
  if (!isStudent(viewer)) return unauthorised();

  const form = await request.formData().catch(() => null);
  if (!form) return badRequest();
  const file = form.get("audio");
  const moduleTitle = field(form.get("moduleTitle"), 200);
  const note = field(form.get("note"), 1000);

  if (!(file instanceof File) || file.size === 0) return fail(422, "missing-audio", "Please record or choose a recording first.");
  if (file.size > MAX_AUDIO_BYTES) return fail(413, "too-large", "Recordings must be under 4 MB (about four minutes).");
  const mimeType = (file.type || "audio/webm").split(";")[0].toLowerCase();
  if (!mimeType.startsWith("audio/")) return fail(415, "unsupported-type", "Please submit an audio recording.");
  if (!moduleTitle) return fail(422, "missing-module", "Please choose the module this recording belongs to.");

  if (viewer.kind === "demo") {
    const submission: CanvasSubmission = {
      id: `demo-${Date.now()}`,
      moduleTitle,
      submittedLabel: formatDateTime(new Date(), DEMO_STUDENT.timezone),
      studentNote: note,
      facultyFeedback: null,
      reviewedBy: null,
      reviewedLabel: null,
      audioUrl: null,
    };
    return json({ ok: true, demo: true, submission });
  }

  if (!isDatabaseConfigured()) return databaseOffline();
  try {
    await connectToDatabase();
    const user = await User.findOne({ studentId: viewer.studentId }).select("timezone").lean<{ timezone?: string }>();
    const bytes = Buffer.from(await file.arrayBuffer());
    const doc = await AudioSubmission.create({
      studentId: viewer.studentId,
      moduleTitle,
      audioDataOrUrl: `data:${mimeType};base64,${bytes.toString("base64")}`,
      mimeType,
      sizeBytes: file.size,
      studentNote: note,
      submittedAt: new Date(),
    });
    const submission: CanvasSubmission = {
      id: String(doc._id),
      moduleTitle,
      submittedLabel: formatDateTime(doc.submittedAt, user?.timezone),
      studentNote: note,
      facultyFeedback: null,
      reviewedBy: null,
      reviewedLabel: null,
      audioUrl: `/api/portal/submissions/${String(doc._id)}/audio`,
    };
    return json({ ok: true, submission }, 201);
  } catch (error) {
    console.error("[portal] Audio submission failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "save-failed", "The recording could not be saved. Please try again.");
  }
}
