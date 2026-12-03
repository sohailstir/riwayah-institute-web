import { cn } from "@/lib/cn";

type Tone = "solid" | "gold" | "outline" | "muted" | "alert";

const TONES: Record<Tone, string> = {
  solid: "bg-heritage text-ivory",
  gold: "bg-gold text-forest",
  outline: "bg-white text-heritage ring-1 ring-inset ring-hairline-gold",
  muted: "bg-parchment text-ink-muted",
  alert: "bg-white text-oxblood ring-1 ring-inset ring-oxblood/40",
};

const MAP: Record<string, Record<string, [string, Tone]>> = {
  week: { COMPLETED: ["Completed", "solid"], IN_PROGRESS: ["In progress", "gold"], UPCOMING: ["Upcoming", "outline"] },
  session: { SCHEDULED: ["Scheduled", "outline"], COMPLETED: ["Completed", "solid"], MISSED: ["Missed", "alert"], CANCELLED: ["Cancelled", "muted"] },
  invoice: { PENDING: ["Awaiting payment", "gold"], PROOF_UPLOADED: ["Transfer under review", "outline"], PAID: ["Paid", "solid"] },
  certificate: { ISSUED: ["Valid", "solid"], REVOKED: ["Revoked", "alert"] },
  inquiry: { NEW: ["New", "gold"], SCHEDULED: ["Scheduled", "outline"], ADMITTED: ["Admitted", "solid"] },
  reschedule: { PENDING: ["Reschedule requested", "gold"], APPROVED: ["Reschedule approved", "solid"], DECLINED: ["Reschedule declined", "alert"] },
  submission: { AWAITING: ["Awaiting review", "gold"], REVIEWED: ["Reviewed", "solid"] },
};

export type BadgeKind = keyof typeof MAP;

/** A compact, consistently styled status label. */
export function StatusBadge({ kind, status, className }: { kind: BadgeKind; status: string; className?: string }) {
  const [label, tone] = MAP[kind]?.[status] ?? [status, "muted" as Tone];
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold", TONES[tone], className)}>
      {label}
    </span>
  );
}
