import type { NextRequest } from "next/server";
import { fail, json } from "@/lib/api";
import { verifyCertificate } from "@/lib/data/certificates";
import { allowRequest, clientAddress } from "@/lib/server-utils";

/**
 * GET /api/verify/[certId]: public, machine-readable certificate verification.
 * Rate-limited to discourage enumeration of identifiers.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUS: Record<string, number> = { valid: 200, revoked: 200, demo: 200, "not-found": 404, invalid: 400, unavailable: 503 };

export async function GET(request: NextRequest, { params }: { params: Promise<{ certId: string }> }) {
  const client = clientAddress(request.headers);
  if (!allowRequest(`verify:${client}`, 30, 60_000)) {
    return fail(429, "rate-limited", "Too many verification requests. Please wait a minute and try again.");
  }
  const { certId } = await params;
  const result = await verifyCertificate(certId, { client });
  return json({ ok: result.state === "valid" || result.state === "revoked" || result.state === "demo", ...result }, STATUS[result.state] ?? 200);
}
