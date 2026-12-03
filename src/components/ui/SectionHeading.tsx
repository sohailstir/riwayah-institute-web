import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { StarGlyph } from "@/components/brand/Ornaments";
import { GoldRule } from "@/components/motion/GoldRule";
import { Reveal } from "@/components/motion/Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  /** Optional Arabic line set above the title. */
  arabic?: string;
  lede?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  arabic,
  lede,
  align = "left",
  tone = "light",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  const centered = align === "center";

  return (
    <Reveal className={cn("max-w-3xl", centered ? "mx-auto text-center" : "text-left", className)}>
      <p
        className={cn(
          "eyebrow flex items-center gap-3",
          centered && "justify-center",
          dark ? "text-gold-soft" : "text-gold-ink",
        )}
      >
        <StarGlyph className="size-3" filled />
        {eyebrow}
      </p>
      {arabic && (
        <p
          lang="ar"
          dir="rtl"
          className={cn(
            "mt-6 font-arabic text-2xl leading-relaxed",
            centered ? "text-center" : "text-left",
            dark ? "text-gold-soft/90" : "text-gold-ink",
          )}
        >
          {arabic}
        </p>
      )}
      <Heading
        className={cn(
          "font-display text-4xl font-semibold leading-[1.06] tracking-[-0.01em] text-balance sm:text-5xl lg:text-[3.35rem]",
          arabic ? "mt-2" : "mt-5",
          dark ? "text-ivory" : "text-heritage",
        )}
      >
        {title}
      </Heading>
      <GoldRule className={cn("mt-7 w-20", centered && "mx-auto")} origin={centered ? "center" : "left"} />
      {lede && (
        <p className={cn("mt-7 text-[1.02rem] leading-8 text-pretty", dark ? "text-ivory/70" : "text-ink-muted")}>{lede}</p>
      )}
    </Reveal>
  );
}
