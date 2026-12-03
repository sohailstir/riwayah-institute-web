import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Small presentational pieces shared by the Command Center panels.
 * Class strings set every base property themselves, so callers only add
 * spacing or layout utilities that never conflict with them.
 */

export const compactField =
  "block w-full rounded-[2px] bg-white px-3 py-2.5 text-[13.5px] text-ink ring-1 ring-inset ring-hairline placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-gold disabled:opacity-50";

export const compactSelect =
  "rounded-[2px] bg-white px-2.5 py-2 text-[12.5px] text-heritage ring-1 ring-inset ring-hairline focus:outline-none focus:ring-2 focus:ring-gold disabled:opacity-50";

export const smallLabel = "text-[11.5px] font-medium text-ink-muted";

type MiniTone = "solid" | "gold" | "outline" | "danger";

const MINI: Record<MiniTone, string> = {
  solid: "bg-heritage text-ivory ring-gold/40 hover:bg-forest",
  gold: "bg-gold text-forest ring-gold-soft/70 hover:bg-gold-soft",
  outline: "bg-white text-heritage ring-heritage/25 hover:ring-gold",
  danger: "bg-white text-oxblood ring-oxblood/40 hover:bg-oxblood hover:text-white",
};

/** A compact action button for rows and cards. */
export function miniButton(tone: MiniTone = "outline", className?: string): string {
  return cn(
    "inline-flex items-center justify-center gap-1.5 rounded-[2px] px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] ring-1 ring-inset transition-colors",
    "disabled:pointer-events-none disabled:opacity-45",
    MINI[tone],
    className,
  );
}

/** "1 session" / "3 sessions". */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Deterministic compact numbers (no Intl, so server and browser always agree). */
export function compactNumber(value: number): string {
  const n = Math.max(0, Math.round(value));
  if (n < 1000) return String(n);
  if (n < 10_000) return `${Math.floor(n / 1000)},${String(n % 1000).padStart(3, "0")}`;
  if (n < 1_000_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
}

export function PanelHeading({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow text-gold-ink">{eyebrow}</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-heritage sm:text-4xl">{title}</h2>
        {description && <p className="mt-2 text-[0.92rem] leading-7 text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

/** Toggle buttons that filter a list. */
export function FilterBar<T extends string>({ label, options, value, onChange }: { label: string; options: FilterOption<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium ring-1 ring-inset transition-colors",
              active ? "bg-heritage text-ivory ring-heritage" : "bg-white text-heritage ring-hairline hover:ring-gold",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn("text-[11px] tabular-nums", active ? "text-gold-soft" : "text-ink-muted")}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bg-white px-6 py-12 text-center ring-1 ring-hairline-gold">
      <p className="font-display text-2xl font-semibold text-heritage">{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-[0.9rem] leading-6 text-ink-muted">{children}</p>}
    </div>
  );
}

/** A label/value pair inside a <dl>. */
export function Meta({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-[10.5px] uppercase tracking-[0.16em] text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-[13px] leading-5 text-heritage">{children}</dd>
    </div>
  );
}
