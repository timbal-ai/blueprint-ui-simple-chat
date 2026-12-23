import { chartColor } from "./chart-math";

export interface ChartWashProps {
  id: string;
  color?: string;
  /** Strength where the light starts: 0.32 under a line, 1 for a column. */
  from?: number;
  to?: number;
  /** Along the drawing instead of down it: ribbons and lying bars. */
  across?: boolean;
}

/** The light every filled shape shares: full by its edge, dissolving away from it. Goes inside `<defs>`. */
export function ChartWash({ id, color = chartColor(0), from = 0.32, to = 0, across = false }: ChartWashProps) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={across ? 1 : 0} y2={across ? 0 : 1}>
      <stop stopColor={color} stopOpacity={from} />
      <stop offset="1" stopColor={color} stopOpacity={to} />
    </linearGradient>
  );
}
