/** Browser-side helper for the JSON API routes. */

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string; error?: string };

export async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (response.ok && data.ok !== false) return { ok: true, data: data as T };
    return {
      ok: false,
      error: typeof data.error === "string" ? data.error : undefined,
      message: typeof data.message === "string" ? data.message : "Something went wrong. Please try again.",
    };
  } catch {
    return { ok: false, message: "We could not reach the server. Please check your connection and try again." };
  }
}
