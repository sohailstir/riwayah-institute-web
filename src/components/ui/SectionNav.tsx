"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export interface SectionNavItem {
  id: string;
  label: string;
  numeral?: string;
}

interface SectionNavProps {
  items: SectionNavItem[];
  label: string;
  /** "bar": sticky horizontal strip under the header. "rail": sticky vertical list. */
  variant?: "bar" | "rail";
  className?: string;
}

/** In-page navigation that highlights the section currently in view. */
export function SectionNav({ items, label, variant = "bar", className }: SectionNavProps) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [items]);

  if (variant === "rail") {
    return (
      <nav aria-label={label} className={className}>
        <p className="eyebrow mb-4 text-gold-ink">{label}</p>
        <ol className="border-l border-hairline-gold">
          {items.map((item) => {
            const isActive = item.id === active;
            return (
              <li key={item.id} className="relative">
                {isActive && (
                  <motion.span layoutId={`${label}-rail`} className="absolute -left-px inset-y-0 w-0.5 bg-gold" />
                )}
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "flex gap-3 py-2.5 pl-5 pr-2 text-[13px] leading-snug transition-colors",
                    isActive ? "font-semibold text-heritage" : "text-ink-muted hover:text-heritage",
                  )}
                >
                  {item.numeral && <span className="w-6 shrink-0 font-display text-gold-ink">{item.numeral}</span>}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  return (
    <nav
      aria-label={label}
      className={cn("sticky top-[4.75rem] z-30 border-b border-hairline-gold bg-ivory/92 backdrop-blur-xl", className)}
    >
      <ol className="container-luxe flex gap-1 overflow-x-auto">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id} className="relative shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap px-3 py-4 text-[12.5px] font-medium tracking-[0.02em] transition-colors sm:px-4",
                  isActive ? "text-heritage" : "text-ink-muted hover:text-heritage",
                )}
              >
                {item.numeral && <span className="font-display text-[14px] text-gold-ink">{item.numeral}</span>}
                {item.label}
              </a>
              {isActive && (
                <motion.span layoutId={`${label}-bar`} className="absolute inset-x-3 bottom-0 h-px bg-gold sm:inset-x-4" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
