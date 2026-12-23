import type { Point } from "@/house/figures/trend-math";

export function leastSquares(points: readonly Point[]) {
  if (points.length < 2) return null;
  const mx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const my = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  let xx = 0,
    xy = 0,
    yy = 0;
  for (const { x, y } of points) {
    xx += (x - mx) ** 2;
    yy += (y - my) ** 2;
    xy += (x - mx) * (y - my);
  }
  if (!xx) return null;
  const slope = xy / xx;
  return { slope, intercept: my - slope * mx, r: yy ? xy / Math.sqrt(xx * yy) : null };
}

export function closestPoint(points: readonly Point[], px: number, py: number) {
  let best = Infinity;
  let index = 0;
  points.forEach(({ x, y }, i) => {
    const distance = (x - px) ** 2 + (y - py) ** 2;
    if (distance < best) {
      index = i;
      best = distance;
    }
  });
  return index;
}
