import { cn } from "@/lib/cn";
import { octagramPath } from "@/components/brand/geometry";

interface StarLatticeProps {
  /** Unique id for the SVG pattern on the page. */
  id: string;
  className?: string;
  /** Tile size in px. */
  size?: number;
  opacity?: number;
  color?: string;
}

/**
 * A repeating khātam lattice (eight-pointed stars joined by connecting
 * lines), rendered as a faint architectural texture behind dark sections.
 */
export function StarLattice({ id, className, size = 72, opacity = 0.09, color = "#D4AF37" }: StarLatticeProps) {
  const c = size / 2;
  const r = size * 0.3;
  const diagonal = r * Math.SQRT1_2;
  const corners: Array<[number, number]> = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ];
  const stars = [octagramPath(c, c, r), ...corners.map(([x, y]) => octagramPath(x, y, r))].join(" ");
  const fmt = (value: number) => Math.round(value * 100) / 100;
  const connectors = [
    // Axis connectors: centre star → tile edge (continue into the neighbouring tile).
    `M${fmt(c + r)} ${c}L${size} ${c}`,
    `M${fmt(c - r)} ${c}L0 ${c}`,
    `M${c} ${fmt(c + r)}L${c} ${size}`,
    `M${c} ${fmt(c - r)}L${c} 0`,
    // Diagonal connectors: centre star → corner stars.
    `M${fmt(c + diagonal)} ${fmt(c + diagonal)}L${fmt(size - diagonal)} ${fmt(size - diagonal)}`,
    `M${fmt(c - diagonal)} ${fmt(c - diagonal)}L${fmt(diagonal)} ${fmt(diagonal)}`,
    `M${fmt(c + diagonal)} ${fmt(c - diagonal)}L${fmt(size - diagonal)} ${fmt(diagonal)}`,
    `M${fmt(c - diagonal)} ${fmt(c + diagonal)}L${fmt(diagonal)} ${fmt(size - diagonal)}`,
  ].join("");

  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth={0.75} opacity={opacity}>
            <path d={stars} />
            <path d={connectors} />
            <circle cx={c} cy={c} r={r * 0.32} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
