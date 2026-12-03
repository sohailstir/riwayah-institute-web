"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { brandLogoSrc } from "@/lib/media";
import { octagramInnerRadius, octagramPath, polygonPath } from "@/components/brand/geometry";

interface EmblemProps {
  /** Rendered diameter in px. */
  size?: number;
  /**
   * "mark": compact crest for small sizes (header, dock).
   * "seal": full seal with the Institute's name lettered around the ring.
   */
  variant?: "mark" | "seal";
  name?: string;
  subtitle?: string;
  className?: string;
  priority?: boolean;
}

/**
 * The Riwayah crest. Renders /public/logo.png when present (detected at
 * build time), otherwise the bespoke SVG monogram seal.
 */
export function Emblem({
  size = 48,
  variant = "mark",
  name = "Riwayah Institute",
  subtitle = "School of Islamic Sciences & Arabic",
  className,
  priority = false,
}: EmblemProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const showLogo = brandLogoSrc !== "" && !logoFailed;

  return (
    <span
      role="img"
      aria-label={`${name} emblem`}
      className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full", className)}
      style={{ width: size, height: size }}
    >
      {showLogo ? (
        <>
          <Image
            src={brandLogoSrc}
            alt=""
            fill
            sizes={`${size}px`}
            priority={priority}
            className="object-contain"
            onError={() => setLogoFailed(true)}
          />
          <span aria-hidden className="absolute inset-0 rounded-full ring-1 ring-inset ring-gold/40" />
        </>
      ) : (
        <EmblemMonogram variant={variant} name={name} subtitle={subtitle} />
      )}
    </span>
  );
}

function EmblemMonogram({ variant, name, subtitle }: { variant: "mark" | "seal"; name: string; subtitle: string }) {
  const uid = useId().replace(/:/g, "");
  const seal = variant === "seal";
  const starRadius = seal ? 64 : 84;
  const medallion = seal ? 44 : 58;
  const fontSize = seal ? 27 : 36;
  const ids = {
    disc: `${uid}-disc`,
    gold: `${uid}-gold`,
    top: `${uid}-top`,
    bottom: `${uid}-bottom`,
  };

  return (
    <svg viewBox="0 0 200 200" aria-hidden className="h-full w-full">
      <defs>
        <radialGradient id={ids.disc} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#14493A" />
          <stop offset="55%" stopColor="#0A2F24" />
          <stop offset="100%" stopColor="#061E17" />
        </radialGradient>
        <linearGradient id={ids.gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2DE9B" />
          <stop offset="48%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#A8852A" />
        </linearGradient>
        {seal && (
          <>
            <path id={ids.top} d="M 23 100 A 77 77 0 0 1 177 100" />
            <path id={ids.bottom} d="M 14 100 A 86 86 0 0 0 186 100" />
          </>
        )}
      </defs>

      {/* Disc and outer rings */}
      <circle cx="100" cy="100" r="99.5" fill={`url(#${ids.disc})`} />
      <circle cx="100" cy="100" r="95.5" fill="none" stroke={`url(#${ids.gold})`} strokeWidth={seal ? 1.6 : 2.4} />
      <circle cx="100" cy="100" r="91.5" fill="none" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth={seal ? 0.6 : 1} />

      {seal && (
        <>
          {/* Lettered band */}
          <text
            fill="#E5C76B"
            fontSize="11"
            fontWeight={600}
            letterSpacing="3.2"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            <textPath href={`#${ids.top}`} startOffset="50%" textAnchor="middle">
              {name.toUpperCase()}
            </textPath>
          </text>
          <text
            fill="#E5C76B"
            fillOpacity="0.85"
            fontSize="7.6"
            fontWeight={600}
            letterSpacing="1.5"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            <textPath href={`#${ids.bottom}`} startOffset="50%" textAnchor="middle">
              {subtitle.toUpperCase()}
            </textPath>
          </text>
          {/* Star separators at three and nine o'clock */}
          <path d={octagramPath(19, 100, 3.6)} fill="#D4AF37" />
          <path d={octagramPath(181, 100, 3.6)} fill="#D4AF37" />
          <circle cx="100" cy="100" r="70" fill="none" stroke="#D4AF37" strokeOpacity="0.8" strokeWidth="0.8" />
        </>
      )}

      {/* Rub el Hizb */}
      <path
        d={octagramPath(100, 100, starRadius)}
        fill="#D4AF37"
        fillOpacity="0.07"
        stroke={`url(#${ids.gold})`}
        strokeWidth={seal ? 1.2 : 2}
        strokeLinejoin="round"
      />
      <path
        d={polygonPath(100, 100, octagramInnerRadius(starRadius), 8, 22.5)}
        fill="none"
        stroke="#D4AF37"
        strokeOpacity="0.45"
        strokeWidth={seal ? 0.6 : 1}
      />

      {/* Medallion and monogram */}
      <circle cx="100" cy="100" r={medallion} fill="#061E17" stroke={`url(#${ids.gold})`} strokeWidth={seal ? 0.9 : 1.4} />
      <circle cx="100" cy="100" r={medallion - 4} fill="none" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="0.6" />
      <text
        x="100"
        y={100 + fontSize * 0.25}
        textAnchor="middle"
        direction="rtl"
        fontSize={fontSize}
        fontWeight={700}
        fill={`url(#${ids.gold})`}
        style={{ fontFamily: "var(--font-amiri), 'Amiri', serif" }}
      >
        رواية
      </text>
      {seal && (
        <>
          <path d={octagramPath(100, 100 - medallion + 10, 2.4)} fill="#D4AF37" fillOpacity="0.8" />
          <path d={octagramPath(100, 100 + medallion - 10, 2.4)} fill="#D4AF37" fillOpacity="0.8" />
        </>
      )}
    </svg>
  );
}
