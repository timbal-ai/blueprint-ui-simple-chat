import { swatch } from "@/blocks/charts/chart-parts";

export interface LegendItem {
  label: string;
  color: string;
  /** Draw the swatch as a dashed rule (a comparison series). */
  dashed?: boolean;
}

/** Names the series of a chart: a swatch and a caption each. */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-tertiary">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          {item.dashed ? (
            <span className="w-3 border-t-[1.5px] border-dashed border-(--swatch)" style={swatch(item.color)} />
          ) : (
            <span className="size-2 rounded-[4px] bg-(--swatch)" style={swatch(item.color)} />
          )}
          {item.label}
        </li>
      ))}
    </ul>
  );
}
