import { getSyllabus } from "@/content/syllabi";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db";
import { DEMO_CERT_ID, demoPublicCertificate } from "@/lib/demo/fixtures";
import { formatDate } from "@/lib/format";
import type { VerificationResult } from "@/lib/lms-types";
import { allowRequest } from "@/lib/server-utils";
import { Certificate, type CertificateRecord } from "@/models/Certificate";

/** Registry lookups allowed per connection per minute, shared by /verify/[certId] and /api/verify. */
const LOOKUPS_PER_MINUTE = 30;

/** Certificate IDs: RIW-CERT- followed by four letters or digits. */
export const CERT_ID_PATTERN = /^RIW-CERT-[A-Z0-9]{4}$/;

export function normaliseCertId(raw: string): string {
  return decodeURIComponent(raw).trim().toUpperCase().replace(/\s+/g, "");
}

/**
 * Looks up a certificate for public verification. Without a database the
 * registry reports "unavailable" rather than "not found", so a genuine
 * certificate is never declared invalid. Registry lookups are rate-limited
 * per connection (`client`) so identifiers cannot be enumerated.
 */
export async function verifyCertificate(raw: string, { client }: { client: string }): Promise<VerificationResult> {
  let certId: string;
  try {
    certId = normaliseCertId(raw);
  } catch {
    return { state: "invalid", certId: raw.slice(0, 40) };
  }
  if (!CERT_ID_PATTERN.test(certId)) return { state: "invalid", certId: certId.slice(0, 40) };
  if (certId === DEMO_CERT_ID) return { state: "demo", certId, certificate: demoPublicCertificate() };
  if (!isDatabaseConfigured()) return { state: "unavailable", certId };
  if (!allowRequest(`verify-lookup:${client}`, LOOKUPS_PER_MINUTE, 60_000)) return { state: "unavailable", certId };

  try {
    await connectToDatabase();
    const doc = await Certificate.findOne({ certId }).lean<CertificateRecord>();
    if (!doc) return { state: "not-found", certId };
    return {
      state: doc.status === "REVOKED" ? "revoked" : "valid",
      certId,
      certificate: {
        certId: doc.certId,
        studentName: doc.studentName,
        trackTitle: doc.trackTitle,
        syllabusCode: doc.syllabusCode ?? null,
        syllabusTitle: doc.syllabusCode ? (getSyllabus(doc.syllabusCode)?.title ?? null) : null,
        completionLabel: formatDate(doc.completionDate),
        grade: doc.grade,
        issuedBy: doc.issuedBy,
        issuedLabel: formatDate(doc.issuedAt),
        revokedReason: doc.status === "REVOKED" ? (doc.revokedReason ?? null) : null,
      },
    };
  } catch (error) {
    console.error("[verify] Registry lookup failed:", error instanceof Error ? error.message : "unknown error");
    return { state: "unavailable", certId };
  }
}
