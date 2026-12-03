import { institute } from "@/config/institute";

/**
 * Display formatting done on the server, so the strings sent to the browser
 * are fixed (no hydration drift from differing ICU builds).
 */

function safeZone(timeZone: string | null | undefined): string {
  if (!timeZone) return institute.timezone;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone });
    return timeZone;
  } catch {
    return institute.timezone;
  }
}

const asDate = (value: Date | string) => (value instanceof Date ? value : new Date(value));

/** e.g. "Thu 4 Dec, 17:00 GMT" */
export function formatDateTime(value: Date | string, timeZone?: string | null): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: safeZone(timeZone),
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(asDate(value));
}

/** e.g. "4 December 2026" */
export function formatDate(value: Date | string, timeZone?: string | null): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: safeZone(timeZone),
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(asDate(value));
}

/** e.g. "AED 1,600.00" */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, currencyDisplay: "code" }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function hoursUntil(value: Date | string, now = Date.now()): number {
  return (asDate(value).getTime() - now) / 3_600_000;
}
