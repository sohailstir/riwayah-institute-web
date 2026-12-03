import { cn } from "@/lib/cn";

/** A small eight-pointed star glyph (۞) for bullets and dividers. Inherits currentColor. */
export function StarGlyph({ className, filled = false }: { className?: string; filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.3}
      strokeLinejoin="round"
    >
      <path d="M22 12L12 22L2 12L12 2Z M19.07 19.07H4.93V4.93H19.07Z" />
    </svg>
  );
}

/**
 * Museum-frame corner marks: hairline L-brackets with a small lozenge at each corner.
 * Colour comes from `className` (e.g. "text-gold/50"); there is no default to override.
 */
export function FrameCorners({ className, size = 18 }: { className?: string; size?: number }) {
  const corner = (position: string, rotate: number) => (
    <svg
      key={position}
      viewBox="0 0 20 20"
      width={size}
      height={size}
      aria-hidden
      className={cn("absolute", position)}
      style={{ transform: `rotate(${rotate}deg)` }}
      fill="none"
      stroke="currentColor"
    >
      <path d="M1 19V1H19" strokeWidth={1} />
      <path d="M4 1.2L5.4 2.6L4 4L2.6 2.6Z" strokeWidth={0.8} />
    </svg>
  );

  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {corner("left-2 top-2", 0)}
      {corner("right-2 top-2", 90)}
      {corner("right-2 bottom-2", 180)}
      {corner("bottom-2 left-2", 270)}
    </span>
  );
}

/** A centred gold hairline divider with a star at its heart. */
export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-4 text-gold", className)}>
      <span className="h-px w-16 bg-linear-to-r from-transparent to-gold/70" />
      <StarGlyph className="size-3.5" />
      <span className="h-px w-16 bg-linear-to-l from-transparent to-gold/70" />
    </div>
  );
}
