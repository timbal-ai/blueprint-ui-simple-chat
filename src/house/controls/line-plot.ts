import { useLayoutEffect, useRef, useState } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";

export interface LineSeries {
  id: string;
  label: string;
  values: number[];
  previous?: number[];
}

export const gutter = 36;

export function usePlotWidth() {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => resize.disconnect();
  }, []);
  return { frame, width };
}

export function lineColor(order: number) {
  if (!order) return "var(--chart-1)";
  const amount = [58, 40, 28][order - 1] ?? 20;
  return `color-mix(in srgb, var(--ink) ${amount}%, transparent)`;
}

export function lineChange(value: number, previous?: number) {
  if (!previous) return null;
  const percent = (value / previous - 1) * 100;
  if (!Number.isFinite(percent)) return null;
  const small = Math.abs(percent) < 10;
  let figure = num(Math.abs(percent), small ? 1 : 0);
  const { decimal } = words.figureControls;
  if (small && !figure.includes(decimal)) figure += `${decimal}0`;
  return { up: percent >= 0, text: `${percent < 0 ? "−" : "+"}${figure}%` };
}

export function lineKey(key: string, at: number, last: number) {
  switch (key) {
    case "ArrowLeft": return Math.max(0, at - 1);
    case "ArrowRight": return Math.min(last, at + 1);
    case "Home": return 0;
    case "End": return last;
    case "Escape": return null;
  }
}

export function toggleLine(ids: string[], hidden: string[], id: string) {
  if (hidden.includes(id)) return hidden.filter((key) => key !== id);
  return ids.some((key) => key !== id && !hidden.includes(key)) ? [...hidden, id] : hidden;
}

/** A little headroom at both ends of the observed range, independent of the unit. */
export function lineScale(groups: number[][], height: number) {
  let low = Infinity;
  let high = -Infinity;
  for (const values of groups) {
    for (const value of values) {
      if (!Number.isFinite(value)) continue;
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  }
  if (low === Infinity) {
    low = 0;
    high = 1;
  }
  const span = high - low;
  const distance = (height - 18) / 1.16;
  const y = (value: number) => span ? 12 + distance * (0.08 + (high - value) / span) : height / 2 + 3;
  if (!span) return { y, ticks: [low] };

  const unit = 10 ** Math.floor(Math.log10(span / 3));
  // What is counted in units has no half on its axis: a rule at 0.5 would be written "1".
  const whole = groups.every((values) => values.every((value) => !Number.isFinite(value) || Number.isInteger(value)));
  const step = [1, 2, 2.5, 5, 10].map((size) => size * unit).find((size) => size >= span / 3 && (!whole || Number.isInteger(size))) ?? Math.max(whole ? 1 : 0, 10 * unit);
  const first = Math.ceil(low / step);
  const ticks = [];
  for (let i = 0; i <= 3 && (first + i) * step <= high; i++) ticks.push(i ? (first + i) * step : first * step);
  return { y, ticks };
}

const pixel = (n: number) => Math.round(n * 100) / 100;

/** Monotone cubic Hermite interpolation on evenly spaced observations.
 * Use the harmonic mean of adjacent slopes, flattening at local extrema. */
export function lineCurve(ys: number[], x: (index: number) => number) {
  if (!ys.length) return "";
  const slopes = ys.slice(1).map((value, i) => value - ys[i]);
  const tangent = (i: number) => {
    const a = slopes[i - 1] ?? slopes[i];
    const b = slopes[i] ?? a;
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  };
  let path = `M${pixel(x(0))},${pixel(ys[0])}`;
  for (let i = 1; i < ys.length; i++) {
    const left = x(i - 1);
    const right = x(i);
    const arm = (right - left) / 3;
    path += ` C${pixel(left + arm)},${pixel(ys[i - 1] + tangent(i - 1) / 3)} ${pixel(right - arm)},${pixel(ys[i] - tangent(i) / 3)} ${pixel(right)},${pixel(ys[i])}`;
  }
  return path;
}

export function makePlot(series: LineSeries[], hidden: string[], compare: boolean, width: number, height: number, last: number) {
  const visible = series.map((line, order) => ({ ...line, order, color: lineColor(order) })).filter((line) => !hidden.includes(line.id));
  const { ticks, y } = lineScale(visible.flatMap((line) => compare && line.previous ? [line.values, line.previous] : [line.values]), height);
  const x = (i: number) => gutter + Math.max(0, width - gutter) * (last ? i / last : 0.5);
  const curve = (values: number[]) => lineCurve(values.map((n) => y(Number.isFinite(n) ? n : 0)), x);
  const traces = visible.map((line) => ({
    ...line,
    path: curve(line.values),
    earlier: compare && line.previous ? curve(line.previous) : undefined,
  }));
  return { ticks, x, y, traces };
}
