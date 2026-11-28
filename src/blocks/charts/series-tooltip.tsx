import { swatch } from "@/blocks/charts/chart-parts";

interface TooltipItem {
  dataKey?: string | number;
  name?: string | number;
  value?: unknown;
  color?: string;
  payload?: Record<string, unknown>;
}

interface SeriesTooltipProps {
  /** Formats a series value; receives the series' `dataKey` when units differ per series. */
  format: (value: number, dataKey: string) => string;
  /** Field on the data point to use as the heading (defaults to the axis label). */
  titleKey?: string;
  /** List the series last-drawn first, when the main series is painted on top of its comparison. */
  reverse?: boolean;
  // Injected by recharts when passed as `<ChartTooltip content={…} />`.
  active?: boolean;
  payload?: readonly TooltipItem[];
  label?: string | number;
}

/**
 * The readout under the pointer, as the platform's chart tooltip: it inverts
 * the page (dark on light, light on dark) so it never blends into the plot. A
 * heading, then one row per series with its swatch, name and value.
 */
export function SeriesTooltip({ format, titleKey = "full", reverse, active, payload, label }: SeriesTooltipProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload ?? {};
  const title = point[titleKey] ?? label;
  const items = reverse ? [...payload].reverse() : payload;

  return (
    <div className="grid min-w-40 gap-1 rounded-md border border-tooltip-foreground/15 bg-tooltip/90 px-3 py-2 text-xs text-tooltip-foreground shadow-[0_10px_32px_-12px_rgb(0_0_0/0.4)]">
      <p className="font-medium">{String(title)}</p>
      {items.map((item) => (
        <div key={String(item.dataKey)} className="flex items-center gap-2">
          <span className="size-2 shrink-0 rounded-[4px] bg-(--swatch)" style={swatch(item.color)} />
          <span className="opacity-70">{item.name}</span>
          <span className="ml-auto pl-4 font-medium tabular-nums">
            {typeof item.value === "number" ? format(item.value, String(item.dataKey)) : "–"}
          </span>
        </div>
      ))}
    </div>
  );
}
