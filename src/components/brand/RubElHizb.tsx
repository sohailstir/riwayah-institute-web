"use client";

import { motion, useReducedMotion } from "framer-motion";
import { octagramInnerRadius, octagramPath, polygonPath, spokesPath } from "@/components/brand/geometry";

interface RubElHizbProps {
  className?: string;
  /** Stroke width in viewBox units (the artwork is drawn on a 200 × 200 grid). */
  strokeWidth?: number;
  /** "architectural" = layered rosette for section framing; "simple" = star within a circle. */
  variant?: "architectural" | "simple";
  /** Draw the line-art progressively when it enters the viewport. */
  animate?: boolean;
  delay?: number;
}

const C = 100;

const ARCHITECTURAL: Array<{ d: string; opacity: number }> = [
  { d: polygonPath(C, C, 99, 64), opacity: 0.55 },
  { d: octagramPath(C, C, 95), opacity: 1 },
  { d: polygonPath(C, C, octagramInnerRadius(95), 8, 22.5), opacity: 0.8 },
  { d: polygonPath(C, C, 66, 64), opacity: 0.6 },
  { d: octagramPath(C, C, 66, 22.5), opacity: 0.95 },
  { d: polygonPath(C, C, 44, 64), opacity: 0.55 },
  { d: octagramPath(C, C, 44), opacity: 0.9 },
  { d: spokesPath(C, C, 22, 95, 8), opacity: 0.45 },
  { d: polygonPath(C, C, 22, 64), opacity: 0.7 },
  { d: octagramPath(C, C, 14, 22.5), opacity: 0.8 },
];

const SIMPLE: Array<{ d: string; opacity: number }> = [
  { d: polygonPath(C, C, 98, 64), opacity: 0.6 },
  { d: octagramPath(C, C, 92), opacity: 1 },
  { d: polygonPath(C, C, 34, 64), opacity: 0.8 },
];

/**
 * Low-opacity line-art of the Rub el Hizb (۞), the eight-pointed star of
 * Islamic architecture, used to frame sections. Inherits `currentColor`.
 */
export function RubElHizb({ className, strokeWidth = 0.6, variant = "architectural", animate = true, delay = 0 }: RubElHizbProps) {
  const reduceMotion = useReducedMotion();
  const layers = variant === "architectural" ? ARCHITECTURAL : SIMPLE;
  const shouldAnimate = animate && !reduceMotion;

  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden className={className}>
      {layers.map((layer, index) =>
        shouldAnimate ? (
          <motion.path
            key={index}
            d={layer.d}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: layer.opacity }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              pathLength: { duration: 2.6, ease: [0.65, 0, 0.35, 1], delay: delay + index * 0.14 },
              opacity: { duration: 0.6, delay: delay + index * 0.14 },
            }}
          />
        ) : (
          <path
            key={index}
            d={layer.d}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            opacity={layer.opacity}
          />
        ),
      )}
    </svg>
  );
}
