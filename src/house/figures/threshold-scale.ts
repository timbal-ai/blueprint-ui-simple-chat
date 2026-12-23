export interface ThresholdScale {
  value: number;
  min?: number;
  max: number;
  warning: number;
  limit: number;
  size?: number;
}

/** Only the pointer stops at the edge. The actual reading still determines
 * the status and is shown in full when it passes the end of the dial. */
export function thresholdScale({ value, min = 0, max, warning, limit, size = 250 }: ThresholdScale) {
  const diameter = Math.max(120, size);
  const width = diameter + 56;
  const origin = diameter / 2;
  const radius = origin - 18.5;
  const fraction = (n: number) => max > min ? Math.min(1, Math.max(0, (n - min) / (max - min))) : 0;
  const position = (ratio: number, distance = radius) => ({
    x: width / 2 - Math.cos(Math.PI * ratio) * distance,
    y: origin - Math.sin(Math.PI * ratio) * distance,
  });
  const arc = (start: number, end: number) => {
    const a = position(start);
    const b = position(end);
    return `M${a.x} ${a.y} A${radius} ${radius} 0 0 1 ${b.x} ${b.y}`;
  };
  const mark = (ratio: number) => {
    const alignment = ratio < 0.35 ? "end" : ratio > 0.65 ? "start" : "middle";
    const line = (extent: number) => {
      const a = position(ratio, radius - extent);
      const b = position(ratio, radius + extent);
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
    };
    return {
      gap: line(8.5),
      tick: line(10.5),
      labelAt: position(ratio, origin),
      above: ratio > 0.3 && ratio < 0.7,
      alignment,
    } as const;
  };
  const ratio = fraction(value);
  const high = fraction(limit);
  const low = Math.min(high, fraction(warning));
  return {
    diameter, width, height: origin + 4, ratio,
    labelSize: Math.round(1200 * width / diameter) / 100,
    status: value >= limit ? 2 : value >= warning ? 1 : 0,
    point: position(ratio),
    track: arc(0, 1),
    caution: arc(low, high),
    excess: arc(high, 1),
    marks: [mark(low), mark(high)],
  } as const;
}
