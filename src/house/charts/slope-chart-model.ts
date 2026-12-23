import type { ComparisonPair } from "./gap-chart-model";

/** Preserve order, reserve room below each label and push crowded labels back from the bottom. */
export function spreadLabels(points: readonly number[], bottom: number, spacing = 22) {
  const sorted = points.map((y, index) => ({ y, index })).sort((a, b) => a.y - b.y);
  const result: number[] = [];
  let next = 0;
  sorted.forEach(({ y, index }, i) => {
    const position = Math.min(bottom - (points.length - i - 1) * spacing, Math.max(next, y));
    result[index] = position;
    next = position + spacing;
  });
  return result;
}

export function slopeLayout(rows: readonly ComparisonPair[]) {
  const data = rows.filter(({ before, after }) => Number.isFinite(before) && Number.isFinite(after));
  const values = data.flatMap(({ before, after }) => [before, after]);
  const high = Math.max(...values);
  const low = Math.min(...values);
  const span = Math.max(182, data.length * 24);
  const y = (value: number) => high === low ? span / 2 : (high - value) * span / (high - low);
  const left = spreadLabels(data.map((item) => y(item.before)), span);
  const right = spreadLabels(data.map((item) => y(item.after)), span);
  const lines = data.map((item, i) => ({
    ...item, start: y(item.before) + 40, end: y(item.after) + 40, left: left[i]! + 40, right: right[i]! + 40,
  }));
  const inset = (width: number) => ({ a: Math.min(88, width * 0.24), b: width - Math.min(160, width * 0.41) });
  const nearest = (x: number, py: number, width: number) => {
    const { a, b } = inset(width);
    const t = (x - a) / (b - a);
    const distance = (line: typeof lines[number]) => Math.abs(py - (t < 0 ? line.left : t > 1 ? line.right : line.start + (line.end - line.start) * t));
    return lines.reduce((best, line, index) => distance(line) < distance(lines[best]!) ? index : best, 0);
  };
  return { lines, nearest, inset, height: span + 52 };
}
