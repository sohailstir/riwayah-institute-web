"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

export const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

type Trigger = "inView" | "mount";

function triggerProps(trigger: Trigger, amount = 0.2) {
  return trigger === "mount"
    ? ({ initial: "hidden", animate: "show" } as const)
    : ({ initial: "hidden", whileInView: "show", viewport: { once: true, amount } } as const);
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  /** Vertical travel in px. */
  y?: number;
  trigger?: Trigger;
  as?: "div" | "section" | "article" | "li" | "header";
}

/** Fades and lifts its content into place once it scrolls into view. */
export function Reveal({ children, className, id, delay = 0, y = 22, trigger = "inView", as = "div" }: RevealProps) {
  const variants: Variants = {
    hidden: { opacity: 0, y },
    show: { opacity: 1, y: 0, transition: { duration: 0.95, ease: EASE_LUXE, delay } },
  };
  const props = { className, id, variants, ...triggerProps(trigger) };

  switch (as) {
    case "section":
      return <motion.section {...props}>{children}</motion.section>;
    case "article":
      return <motion.article {...props}>{children}</motion.article>;
    case "li":
      return <motion.li {...props}>{children}</motion.li>;
    case "header":
      return <motion.header {...props}>{children}</motion.header>;
    default:
      return <motion.div {...props}>{children}</motion.div>;
  }
}

interface StaggerProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  gap?: number;
  trigger?: Trigger;
  as?: "div" | "ul" | "ol";
}

/** Reveals its <StaggerItem> children one after another. */
export function Stagger({ children, className, delay = 0, gap = 0.09, trigger = "inView", as = "div" }: StaggerProps) {
  const variants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: gap, delayChildren: delay } },
  };
  const props = { className, variants, ...triggerProps(trigger, 0.15) };

  switch (as) {
    case "ul":
      return <motion.ul {...props}>{children}</motion.ul>;
    case "ol":
      return <motion.ol {...props}>{children}</motion.ol>;
    default:
      return <motion.div {...props}>{children}</motion.div>;
  }
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  y?: number;
  as?: "div" | "li";
}

export function StaggerItem({ children, className, y = 18, as = "div" }: StaggerItemProps) {
  const variants: Variants = {
    hidden: { opacity: 0, y },
    show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_LUXE } },
  };
  return as === "li" ? (
    <motion.li className={className} variants={variants}>
      {children}
    </motion.li>
  ) : (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  );
}
