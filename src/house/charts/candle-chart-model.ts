import { chartScale } from "./chart-math";

export interface Candle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/** Reserve the bottom fifth of the plot for volume without putting prices there. */
export function candleScale(points: readonly Candle[]) {
  const prices = chartScale(
    points.flatMap((p) => [p.low, p.high]),
    { zero: false, steps: 4 },
  );
  const max = Math.max(1, ...points.map((p) => p.volume));
  return {
    scale: { ...prices, low: prices.low - (prices.high - prices.low) / 4 },
    volumeHeight: (value: number, height: number) => (Math.max(0, value) / max) * height * 0.16,
  };
}
