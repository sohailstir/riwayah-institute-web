import { isValidObjectId } from "mongoose";
import { NextResponse, type NextRequest } from "next/server";
import { databaseOffline, forbidden, notFound, unauthorised } from "@/lib/api";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { canUseCommandCenter, getViewer } from "@/lib/viewer";
import { AudioSubmission } from "@/models/AudioSubmission";

/** GET /api/portal/submissions/[id]/audio: streams a recording to its student or to faculty. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer || viewer.kind !== "user") return unauthorised();
  if (!isValidObjectId(id)) return notFound("recording");
  if (!isDatabaseConfigured()) return databaseOffline();

  await connectToDatabase();
  const doc = await AudioSubmission.findById(id)
    .select("+audioDataOrUrl studentId mimeType")
    .lean<{ audioDataOrUrl: string; studentId: string; mimeType: string }>();
  if (!doc) return notFound("recording");

  const isOwner = viewer.role === "STUDENT" && viewer.studentId === doc.studentId;
  if (!isOwner && !canUseCommandCenter(viewer)) return forbidden();

  if (doc.audioDataOrUrl.startsWith("data:")) {
    const comma = doc.audioDataOrUrl.indexOf(",");
    const bytes = new Uint8Array(Buffer.from(doc.audioDataOrUrl.slice(comma + 1), "base64"));
    return new Response(bytes, {
      headers: {
        "Content-Type": doc.mimeType || "audio/webm",
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "private, max-age=300",
      },
    });
  }
  if (/^https:\/\//i.test(doc.audioDataOrUrl)) return NextResponse.redirect(doc.audioDataOrUrl);
  return notFound("recording");
}
