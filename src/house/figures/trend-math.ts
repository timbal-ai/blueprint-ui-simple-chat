/** The numbers behind `TrendChart`: its scale, its curve and which dates it names. */

export interface TrendScale {
  /** The value of the top rule. */
  top: number;
  /** One value per rule, from 0 up. */
  ticks: number[];
}

/**
 * Rules from 0 to a round top, `intervals` steps apart: 831 in three steps is
 * 0, 300, 600, 900. A step is 1, 2, 2.5, 3 or 5 times a power of ten; for
 * what is counted (`whole`), never a part of one.
 */
export function niceScale(max: number, most = 3, whole = false): TrendScale {
  const intervals = whole && max >= 1 ? Math.min(most, Math.ceil(max)) : most;
  const raw = max > 0 ? max / intervals : 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 3, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= raw - 1e-9 && (!whole || Number.isInteger(candidate))) ?? 10 * power;
  return { top: step * intervals, ticks: Array.from({ length: intervals + 1 }, (_, index) => index * step) };
}

export interface Point {
  x: number;
  y: number;
}

/** A value of a series, or `null` where there is none yet: a gap in the line, never a zero. */
export type TrendValue = number | null;

/** Whether a point has a value to draw. */
export const hasValue = (value: TrendValue | undefined): value is number => typeof value === "number" && Number.isFinite(value);

/** The runs of points that have a value, each as its indices: a line is drawn per run and breaks at a gap. */
export function runsOf(values: readonly TrendValue[]): number[][] {
  const runs: number[][] = [];
  let run: number[] = [];
  values.forEach((value, index) => {
    if (hasValue(value)) run.push(index);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  });
  if (run.length) runs.push(run);
  return runs;
}

/**
 * A smooth line through every point that never overshoots them (monotone in
 * x, Fritsch–Carlson): a day with nothing stays on the floor, a peak stays the peak.
 */
export function monotonePath(points: Point[]): string {
  const n = points.length;
  if (n === 0) return "";
  const r = (value: number) => Math.round(value * 100) / 100;
  if (n === 1) return `M${r(points[0]!.x)},${r(points[0]!.y)}`;
  const slopes = points.slice(1).map((point, index) => (point.y - points[index]!.y) / (point.x - points[index]!.x || 1));
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0]!;
    if (index === n - 1) return slopes[n - 2]!;
    const before = slopes[index - 1]!;
    const after = slopes[index]!;
    if (before * after <= 0) return 0;
    return (3 * (before + after)) / ((2 * after + before) / after + (after + 2 * before) / before);
  });
  let path = `M${r(points[0]!.x)},${r(points[0]!.y)}`;
  for (let index = 0; index < n - 1; index++) {
    const from = points[index]!;
    const to = points[index + 1]!;
    const third = (to.x - from.x) / 3;
    path += `C${r(from.x + third)},${r(from.y + tangents[index]! * third)},${r(to.x - third)},${r(to.y - tangents[index + 1]! * third)},${r(to.x)},${r(to.y)}`;
  }
  return path;
}

/** The points whose date is written under the plot: every k-th from the first, one per `slot` px at most. */
export function tickIndices(count: number, width: number, slot = 58): number[] {
  if (count <= 0) return [];
  const most = Math.max(1, Math.floor(width / slot));
  const step = Math.max(1, Math.ceil(count / most));
  return Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);
}

/** `value` against `base` as a ratio (0.98 is 98 % more); none where the base is 0 or missing. */
export function changeOf(value: TrendValue | undefined, base: TrendValue | undefined): number | null {
  if (!hasValue(value) || !hasValue(base) || base === 0) return null;
  return value / base - 1;
}

/** Where the point under the pointer is, from its x in the plot. */
export function nearestIndex(x: number, left: number, width: number, count: number): number {
  if (count < 2) return 0;
  const at = Math.round(((x - left) / Math.max(1, width)) * (count - 1));
  return Math.min(count - 1, Math.max(0, at));
}

/** The points of a sparkline: `null` where the series has no value, so the line breaks there. */
export function sparkPoints(values: readonly TrendValue[], width: number, height: number): (Point | null)[] {
  const known = values.filter(hasValue);
  if (known.length === 0) return values.map(() => null);
  const max = Math.max(...known);
  const min = Math.min(...known, 0);
  const span = max - min || 1;
  return values.map((value, index) =>
    hasValue(value) ? { x: (index / Math.max(1, values.length - 1)) * (width - 4) + 2, y: height - 2 - ((value - min) / span) * (height - 4) } : null,
  );
}

/** A sparkline's path: a straight run per stretch of values, broken at every gap. */
export function sparkPath(points: readonly (Point | null)[]): string {
  return points.reduce((path, point, index) => (point ? `${path}${index && points[index - 1] ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}` : path), "");
}
