"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface SegmentedProps<T extends string> {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: "dark" | "light";
  className?: string;
}

/** An accessible radio group styled as a hairline segmented control. */
export function Segmented<T extends string>({ label, options, value, onChange, tone = "dark", className }: SegmentedProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const dark = tone === "dark";

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (delta === 0) return;
    event.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex w-full rounded-[2px] p-1 ring-1 ring-inset", dark ? "ring-gold/30" : "ring-hairline-gold", className)}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            title={option.hint}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "flex-1 rounded-[1px] px-3 py-2 text-[12px] font-semibold tracking-[0.04em] transition-colors duration-300",
              selected
                ? dark
                  ? "bg-gold text-forest"
                  : "bg-heritage text-ivory"
                : dark
                  ? "text-ivory/70 hover:text-gold-soft"
                  : "text-ink-muted hover:text-heritage",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
