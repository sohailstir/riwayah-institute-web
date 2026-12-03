"use client";

import { motion } from "framer-motion";
import { useRef, type KeyboardEvent } from "react";
import { maqamat, type MaqamSlug } from "@/content/maqamat";
import { cn } from "@/lib/cn";
import { toRoman } from "@/lib/music";

interface MaqamIndexProps {
  selected: MaqamSlug;
  onSelect: (slug: MaqamSlug) => void;
}

/** The Conservatory's index of the eight maqāmāt (vertical on desktop, a scrolling strip on mobile). */
export function MaqamIndex({ selected, onSelect }: MaqamIndexProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = maqamat.length;
    const keyMap: Record<string, number> = {
      ArrowDown: (index + 1) % count,
      ArrowRight: (index + 1) % count,
      ArrowUp: (index - 1 + count) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in keyMap)) return;
    event.preventDefault();
    const next = keyMap[event.key];
    onSelect(maqamat[next].slug);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <p className="eyebrow mb-4 hidden text-gold-ink lg:block">The Eight Maqāmāt</p>
      <div
        role="tablist"
        aria-label="Select a maqām"
        aria-orientation="vertical"
        className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0 lg:ring-1 lg:ring-hairline-gold"
      >
        {maqamat.map((maqam, index) => {
          const active = maqam.slug === selected;
          return (
            <button
              key={maqam.slug}
              ref={(element) => {
                refs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`maqam-tab-${maqam.slug}`}
              aria-selected={active}
              aria-controls="maqam-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => onSelect(maqam.slug)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "group relative flex min-w-[10.5rem] shrink-0 snap-start items-center gap-3 px-4 py-3.5 text-left ring-1 ring-hairline-gold transition-colors duration-500",
                "lg:min-w-0 lg:ring-0 lg:[&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-hairline-gold",
                active ? "bg-heritage text-ivory" : "bg-white/70 text-heritage hover:bg-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="maqam-index-marker"
                  className="absolute inset-y-0 left-0 w-[3px] bg-gold"
                  transition={{ type: "spring", stiffness: 380, damping: 36 }}
                />
              )}
              <span className={cn("w-7 font-display text-sm", active ? "text-gold" : "text-gold-ink/80")}>
                {toRoman(index + 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl leading-tight">{maqam.name}</span>
                <span className={cn("block text-[11px] tracking-[0.04em]", active ? "text-ivory/60" : "text-ink-muted")}>
                  {maqam.taathir.term}
                </span>
              </span>
              <span lang="ar" className={cn("font-arabic text-2xl leading-none", active ? "text-gold-soft" : "text-gold-ink")}>
                {maqam.arabic}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
