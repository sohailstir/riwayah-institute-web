import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/server-utils";

/** Small helpers shared by the API route handlers. */

export function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function fail(status: number, error: string, message: string) {
  return json({ ok: false, error, message }, status);
}

/**
 * Parses a JSON body, accepting only application/json from the same origin
 * and below a size limit. Returns null when the request is unacceptable.
 */
export async function readJson(request: Request, maxBytes = 32_000): Promise<Record<string, unknown> | null> {
  if (!isSameOrigin(request)) return null;
  if (!(request.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return null;
  const raw = await request.text();
  if (raw.length > maxBytes) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function field(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export const badRequest = () => fail(400, "bad-request", "The request could not be read.");
export const unauthorised = () => fail(401, "unauthorised", "Please sign in to continue.");
export const forbidden = () => fail(403, "forbidden", "You do not have access to this action.");
export const notFound = (what = "record") => fail(404, "not-found", `That ${what} could not be found.`);
export const databaseOffline = () =>
  fail(503, "database-unavailable", "Saving is not available yet: the database has not been connected.");
