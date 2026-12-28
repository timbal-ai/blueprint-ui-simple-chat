/** The arithmetic every chart of `src/house/charts` shares: scales, columns, stacks and shares. */
import { hasValue, monotonePath, runsOf, type Point, type TrendValue } from "@/house/figures/trend-math";

export interface ChartScale {
  low: number;
  high: number;
  ticks: number[];
}

const STEPS = [1, 2, 2.5, 5, 10];

/** Round rules around the values. `zero` keeps the floor at 0: bars and areas always need it, a line may not. */
export function chartScale(values: readonly TrendValue[], { zero = true, steps = 3 }: { zero?: boolean; steps?: number } = {}): ChartScale {
  const known = values.filter(hasValue);
  let low = known.length ? Math.min(...known) : 0;
  let high = known.length ? Math.max(...known) : 1;
  if (zero) {
    low = Math.min(0, low);
    high = Math.max(0, high);
  }
  if (low === high) high = low + (Math.abs(low) || 1);
  const raw = (high - low) / steps;
  const power = 10 ** Math.floor(Math.log10(raw));
  // What is counted in units has no half on its axis.
  const whole = known.every(Number.isInteger);
  const step = STEPS.map((size) => size * power).find((size) => size >= raw - 1e-9 && (!whole || Number.isInteger(size))) ?? Math.max(whole ? 1 : 0, 10 * power);
  const first = Math.floor(low / step + 1e-9);
  const last = Math.ceil(high / step - 1e-9);
  const ticks = Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
  return { low: ticks[0]!, high: ticks[ticks.length - 1]!, ticks };
}

export const place = (value: number, { low, high }: ChartScale, height: number) => height - ((value - low) / (high - low || 1)) * height;

/** One path per run of values, so a missing day is a gap. `step` holds a value until the next one. */
export function linePaths(values: readonly TrendValue[], x: (index: number) => number, y: (value: number) => number, shape: "smooth" | "step" = "smooth"): string[] {
  return runsOf(values).map((run) => {
    const points = run.map((index) => ({ x: x(index), y: y(values[index] as number) }));
    return shape === "smooth" ? monotonePath(points) : stepPath(points);
  });
}

function stepPath(points: Point[]): string {
  return points.reduce((path, point, index) => (index ? `${path}H${round(point.x)}V${round(point.y)}` : `M${round(point.x)},${round(point.y)}`), "");
}

/** The space between two lines of the same length, for a range or a layer of a stack. */
export function bandPath(top: readonly Point[], bottom: readonly Point[]): string {
  if (!top.length || top.length !== bottom.length) return "";
  return `${monotonePath([...top])}L${monotonePath([...bottom].reverse().map((point) => ({ x: -point.x, y: point.y }))).slice(1).replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, px: string, py: string) => `${-Number(px)},${py}`)}Z`;
}

/** Each layer's floor and ceiling at every point, in the order given. */
export function stack(series: readonly (readonly number[])[]): { from: number; to: number }[][] {
  const floor: number[] = [];
  return series.map((values) =>
    values.map((value, index) => {
      const from = floor[index] ?? 0;
      const to = from + Math.max(0, Number.isFinite(value) ? value : 0);
      floor[index] = to;
      return { from, to };
    }),
  );
}

/** Whole percentages that add up to exactly 100 (largest remainder); all zero when there is nothing to share. */
export function wholeShares(values: readonly number[]): number[] {
  const clean = values.map((value) => (Number.isFinite(value) && value > 0 ? value : 0));
  const total = clean.reduce((sum, value) => sum + value, 0);
  if (!total) return clean.map(() => 0);
  const exact = clean.map((value) => (value / total) * 100);
  const shares = exact.map(Math.floor);
  const left = 100 - shares.reduce((sum, value) => sum + value, 0);
  const order = exact.map((value, index) => ({ index, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (let at = 0; at < left; at++) shares[order[at % order.length]!.index]! += 1;
  return shares;
}

/** Blue for what the chart is about, then ink in lighter steps: a second hue is never decoration. */
export function chartColor(order: number): string {
  if (!order) return "var(--chart-1)";
  return `color-mix(in srgb, var(--ink) ${[56, 36, 22, 14][order - 1] ?? 10}%, var(--card))`;
}

export const round = (value: number) => Math.round(value * 100) / 100;
