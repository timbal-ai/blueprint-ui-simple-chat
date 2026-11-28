import { cn } from "@/lib/utils";

export interface SparklineProps {
  /** The values in time order. Fewer than two draws nothing. */
  values: number[];
  /** What it shows, for a screen reader. Leave it out when the number beside it already says so. */
  label?: string;
  className?: string;
}

const WIDTH = 100;
const HEIGHT = 28;
const PAD = 2;

/**
 * The shape of a series in the space of a word: one line, no axes, no
 * tooltip. It sits beside a `Figure`'s number or in a table cell and takes
 * its colour from the text around it (`text-brand`, `text-ink-tertiary`).
 *
 * @avoid Anything the reader should take values from: that is `TrendChart`.
 * @example
 * <Sparkline values={week.map((day) => day.orders)} className="h-7 w-24 text-brand" />
 */
export function Sparkline({ values, label, className }: SparklineProps) {
  if (values.length < 2) return null;
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * WIDTH;
      const y = HEIGHT - PAD - ((value - low) / span) * (HEIGHT - PAD * 2);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg
      data-slot="sparkline"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("h-7 w-24 text-brand", className)}
    >
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
