import { randomInt } from "node:crypto";
import { REFERENCE_PREFIX } from "@/lib/admissions";

/** Server-only helpers: reference IDs and a best-effort rate limiter. */

// No 0/O, 1/I/L: reference IDs are read aloud and typed by hand.
const REFERENCE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function randomCode(length: number): string {
  let code = "";
  for (let i = 0; i < length; i++) code += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  return code;
}

/** e.g. RIW-REQ-7K2Q */
export function generateReferenceId(): string {
  return `${REFERENCE_PREFIX}${randomCode(4)}`;
}

/** e.g. RIW-CERT-9QX4 (never contains O, so it cannot collide with RIW-CERT-DEMO). */
export function generateCertificateId(): string {
  return `RIW-CERT-${randomCode(4)}`;
}

/**
 * Rejects cross-site browser requests to state-changing endpoints. Defence in
 * depth alongside SameSite=Lax session cookies; requests without an Origin
 * header (same-origin GETs, server-to-server calls) are allowed.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const hits = new Map<string, number[]>();

/**
 * Sliding-window limiter held in memory. Per server instance only, so it is
 * a courtesy brake on abuse rather than a security boundary.
 */
export function allowRequest(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [entry, times] of hits) {
      if (times.every((time) => now - time >= windowMs)) hits.delete(entry);
    }
  }
  return true;
}

export function clientAddress(headers: Pick<Headers, "get">): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim() || "unknown";
}
