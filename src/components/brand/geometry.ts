/** Path builders for the Institute's Islamic geometric line-art. */

const round = (value: number) => Math.round(value * 100) / 100;

function point(cx: number, cy: number, radius: number, degrees: number): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [round(cx + radius * Math.cos(radians)), round(cy + radius * Math.sin(radians))];
}

/** Regular polygon with `sides` vertices on a circle of `radius`. */
export function polygonPath(cx: number, cy: number, radius: number, sides: number, rotation = 0): string {
  const points = Array.from({ length: sides }, (_, k) => point(cx, cy, radius, rotation + (k * 360) / sides));
  return `M${points.map(([x, y]) => `${x} ${y}`).join("L")}Z`;
}

/**
 * The Rub el Hizb (۞): two squares overlapping at 45°, forming an
 * eight-pointed star whose points touch a circle of `radius`.
 */
export function octagramPath(cx: number, cy: number, radius: number, rotation = 0): string {
  return `${polygonPath(cx, cy, radius, 4, rotation)} ${polygonPath(cx, cy, radius, 4, rotation + 45)}`;
}

/** Radius of the inner (concave) vertices of an octagram with outer radius `radius`. */
export function octagramInnerRadius(radius: number): number {
  return (radius * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
}

/** Straight spokes from `inner` to `outer` radius at every `step` degrees. */
export function spokesPath(cx: number, cy: number, inner: number, outer: number, count: number, rotation = 0): string {
  return Array.from({ length: count }, (_, k) => {
    const angle = rotation + (k * 360) / count;
    const [x1, y1] = point(cx, cy, inner, angle);
    const [x2, y2] = point(cx, cy, outer, angle);
    return `M${x1} ${y1}L${x2} ${y2}`;
  }).join("");
}
