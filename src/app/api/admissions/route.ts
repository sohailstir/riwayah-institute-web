import { NextResponse, type NextRequest } from "next/server";
import { institute } from "@/config/institute";
import { validateAdmissions, type AdmissionsInput, type AdmissionsResponse } from "@/lib/admissions";
import { connectToDatabase, isDatabaseConfigured, isDuplicateKeyError } from "@/lib/db";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { admissionsNotification, applicantReceipt } from "@/lib/emails/admissions-emails";
import { allowRequest, clientAddress, generateReferenceId } from "@/lib/server-utils";
import { DiagnosticInquiry } from "@/models/DiagnosticInquiry";

/**
 * POST /api/admissions
 * Receives a Virtual Diagnostic Assessment application.
 *
 *   • MONGODB_URI set    → stored as a DiagnosticInquiry (status NEW)
 *   • RESEND_API_KEY set → receipt to the applicant + notice to Admissions
 *   • neither            → demo mode: nothing is stored or sent, and the
 *                          response says so, so the page can ask the
 *                          applicant to send the details by WhatsApp or email.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 32_000;

function respond(body: AdmissionsResponse, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function store(data: AdmissionsInput): Promise<{ referenceId: string; stored: boolean }> {
  let referenceId = generateReferenceId();
  if (!isDatabaseConfigured()) return { referenceId, stored: false };

  try {
    await connectToDatabase();
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await DiagnosticInquiry.create({
          referenceId,
          fullName: data.fullName,
          email: data.email,
          whatsapp: data.whatsapp,
          country: data.country,
          timezone: data.timezone,
          track: data.track,
          facultyPreference: data.facultyPreference,
          currentLevel: data.currentLevel,
          diagnosticScoreData: data.diagnostic ? { ...data.diagnostic } : null,
          preferredSchedule: { days: data.days, windows: data.windows, sessionsPerWeek: data.sessionsPerWeek },
          notes: data.notes,
          status: "NEW",
          consentAt: new Date(),
          source: "admissions-form",
        });
        return { referenceId, stored: true };
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;
        referenceId = generateReferenceId();
      }
    }
  } catch (error) {
    console.error("[admissions] Could not store the inquiry:", error instanceof Error ? error.message : error);
  }
  return { referenceId, stored: false };
}

export async function POST(request: NextRequest) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return respond({ ok: false, error: "payload-too-large" }, 413);

  if (!allowRequest(`admissions:${clientAddress(request.headers)}`, 5, 10 * 60 * 1000)) {
    return respond(
      {
        ok: false,
        error: "rate-limited",
        message: "Too many applications from this connection. Please try again shortly, or contact us by WhatsApp.",
      },
      429,
    );
  }

  let payload: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return respond({ ok: false, error: "payload-too-large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return respond({ ok: false, error: "invalid-json" }, 400);
  }

  const result = validateAdmissions(payload);
  if (!result.ok) return respond({ ok: false, error: "validation", errors: result.errors }, 422);
  const data = result.data;

  // Honeypot filled in: answer as if accepted, but do nothing.
  if (data.website.trim() !== "") {
    return respond({ ok: true, referenceId: generateReferenceId(), stored: false, emailed: false, delivered: false, mode: "demo" }, 201);
  }

  const { referenceId, stored } = await store(data);

  let emailed = false;
  let notified = false;
  if (isEmailConfigured()) {
    const receipt = applicantReceipt(data, referenceId);
    const notice = admissionsNotification(data, referenceId, stored);
    const [receiptResult, noticeResult] = await Promise.all([
      sendEmail({ to: data.email, ...receipt, replyTo: institute.emails.admissions }),
      sendEmail({ to: institute.emails.admissions, ...notice, replyTo: data.email }),
    ]);
    emailed = receiptResult.sent;
    notified = noticeResult.sent;
    if (!receiptResult.sent) console.error("[admissions] Receipt email failed:", receiptResult.error);
    if (!noticeResult.sent) console.error("[admissions] Admissions notice failed:", noticeResult.error);
  }

  const delivered = stored || notified;
  if (!delivered) {
    // Demo mode: log only non-identifying details.
    console.info(`[admissions] ${referenceId} received in demo mode (track ${data.track}); not stored or emailed.`);
  }

  return respond({ ok: true, referenceId, stored, emailed, delivered, mode: delivered ? "live" : "demo" }, 201);
}
