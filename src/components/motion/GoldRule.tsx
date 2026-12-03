"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { EASE_LUXE } from "@/components/motion/Reveal";

interface GoldRuleProps {
  className?: string;
  delay?: number;
  trigger?: "inView" | "mount";
  /** Draw from the left edge or from the centre outwards. */
  origin?: "left" | "center";
  tone?: "gold" | "soft";
}

/** A 1px gold hairline that draws itself across its container. */
export function GoldRule({ className, delay = 0, trigger = "inView", origin = "left", tone = "gold" }: GoldRuleProps) {
  const reveal =
    trigger === "mount" ? { animate: { scaleX: 1 } } : { whileInView: { scaleX: 1 }, viewport: { once: true, amount: 0.5 } };

  return (
    <motion.span
      aria-hidden
      className={cn(
        "block h-px",
        origin === "left" ? "origin-left" : "origin-center",
        tone === "gold" ? "bg-gold" : "bg-gold-soft",
        className,
      )}
      initial={{ scaleX: 0 }}
      {...reveal}
      transition={{ duration: 1.4, ease: EASE_LUXE, delay }}
    />
  );
}
