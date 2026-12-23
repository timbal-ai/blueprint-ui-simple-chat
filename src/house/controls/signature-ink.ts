export interface InkPoint { x: number; y: number; time: number; pressure?: number }

export function inkPaths(points: readonly InkPoint[]) {
  return points.map((point, i) => {
    const before = points[i - 1] ?? point;
    const after = points[i + 1] ?? point;
    const speed = Math.hypot(point.x - before.x, point.y - before.y) / Math.max(1, point.time - before.time);
    const width = point.pressure ? 1 + 4 * point.pressure : 1.3 + 2 / (1 + speed);
    const middle = (p: InkPoint) => `${(point.x + p.x) / 2} ${(point.y + p.y) / 2}`;
    return { d: `M${middle(before)} Q${point.x} ${point.y} ${middle(after)}`, width };
  });
}

/** Serialize the drawn nodes only. Typed names remain escaped text nodes. */
export function exportInk(svg: SVGSVGElement) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute("class");
  copy.setAttribute("width", "600");
  copy.setAttribute("height", "180");
  return new XMLSerializer().serializeToString(copy);
}
