import { compact } from "@/house/format";
import { words } from "@/house/locale";

export type WaterfallStep =
  | { label: string; value: number; type?: undefined }
  | { label: string; type: "total"; value?: never };

export const plotHeight = 200;

/** Totals explicitly return to the baseline, never adding the balance twice. */
export function waterfallBalances(steps: readonly WaterfallStep[]) {
  let balance = 0;
  return steps.map((step, index) => {
    const total = step.type === "total";
    const start = total ? 0 : balance;
    const amount = total ? balance : Number.isFinite(step.value) ? step.value : 0;
    balance = start + amount;
    const change = !total && index !== 0;
    return { label: step.label, start, end: balance, amount, change };
  });
}

const signed = (n: number, format: (value: number) => string) => (n < 0 ? "−" : "+") + format(Math.abs(n));

export function waterfallLayout(steps: readonly WaterfallStep[], width: number, format: (value: number) => string) {
  const balances = waterfallBalances(steps);
  const opening = balances[0]?.end ?? 0;
  const closing = balances.at(-1)?.end ?? 0;
  let low = 0;
  let high = 0;
  for (const { end } of balances) {
    low = Math.min(low, end);
    high = Math.max(high, end);
  }
  // Leave space above the tallest balance and below values that cross zero.
  const top = 24;
  const bottom = plotHeight - (low < 0 ? 18 : 4);
  const unit = (bottom - top) / (high - low || 1);
  const y = (amount: number) => bottom - (amount - low) * unit;
  const zero = y(0);
  const column = width / Math.max(1, balances.length);
  const barWidth = Math.min(56, column * 0.6);
  const bars = balances.map(({ label, start, end, amount, change }, i) => {
    const x = column * (i + 0.5);
    const upper = y(Math.max(start, end));
    const lower = y(Math.min(start, end));
    const loss = change && amount < 0;
    const captionBelow = loss && end > 0;
    const figure = change ? signed(amount, format) : format(amount);
    const displayed = change ? signed(amount, compact) : compact(amount);
    const text = words.indicators.step(label, figure, change ? format(end) : undefined);
    const detail = change ? `${words.indicators.runningTotal} ${format(end)}`
      : i === 0 ? words.indicators.starting : words.indicators.since(signed(end - opening, format), balances[0].label);
    return {
      label, text, detail, figure, displayed, x, upper, lower, change, loss, captionBelow,
      left: x - barWidth / 2, right: x + barWidth / 2, join: Math.round(y(end)) + 0.5,
      showValue: column >= 50 || i === 0 || i === balances.length - 1,
    };
  });
  return {
    closing: format(closing), net: signed(closing - opening, format), gain: closing >= opening,
    zero, guides: [1, 2].map((i) => top + (zero - top) * i / 3),
    bars, barWidth, column, width, sparse: column < 64,
  };
}

export type WaterfallLayout = ReturnType<typeof waterfallLayout>;

/** Place the reading clear of its bar and, where possible, neighbouring bars.
 * The narrow layout drops the supplementary line to leave the plot visible. */
export function waterfallTip({ bars, width }: WaterfallLayout, index: number) {
  const bar = bars[index];
  const small = width < 320;
  const w = Math.min(width, small ? 128 : 168);
  const h = small ? 56 : 72;
  const mid = Math.max(0, Math.min(bar.x - w / 2, width - w));
  const above = bar.upper - h - 8 - (bar.showValue && !bar.captionBelow ? 20 : 0);
  const below = bar.lower + 8 + (bar.showValue && bar.captionBelow ? 26 : 0);
  const side = bar.x < width / 2 ? bar.right + 8 : bar.left - w - 8;
  const options = [
    [mid, above], [mid, below], [side, plotHeight - h], [side, 0],
    [mid, plotHeight - h], [mid, 0], [0, plotHeight - h], [width - w, plotHeight - h],
  ];
  let best = Infinity;
  let left = mid;
  let top = 0;
  for (const [x, y] of options) {
    if (x < 0 || x + w > width || y < 0 || y + h > plotHeight) continue;
    const score = bars.reduce((total, other) => {
      const dx = Math.max(0, Math.min(x + w, other.right) - Math.max(x, other.left));
      const topEdge = other.upper - (other.showValue && !other.captionBelow ? 20 : 0);
      const bottomEdge = other.lower + (other.showValue && other.captionBelow ? 20 : 0);
      // The bar's rounded corners leave two pixels of clearance.
      const dy = Math.max(0, Math.min(y + h, bottomEdge) - Math.max(y, topEdge) - 2);
      return total + dx * dy * (bar === other ? 8 : 1);
    }, Math.abs(x - mid) * 10);
    if (score < best) {
      best = score;
      left = x;
      top = y;
    }
  }
  return { small, style: { width: w, left, top } };
}

export function waterfallKey(key: string, index: number, count: number) {
  if (!count) return;
  switch (key) {
    case "ArrowLeft": case "ArrowUp": return Math.max(0, index - 1);
    case "ArrowRight": case "ArrowDown": return Math.min(count - 1, index + 1);
    case "Home": return 0;
    case "End": return count - 1;
  }
}
