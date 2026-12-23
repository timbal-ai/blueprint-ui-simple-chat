import { useLayoutEffect, useRef, useState } from "react";

import { Panel } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { GroupedBar } from "@/stacks/ui/grouped-bar";
import { MultiLine } from "@/house/controls/multi-line";

import type { ReportChart as ReportChartKind } from "./report-model";

export interface ReportSeries {
  id: string;
  label: string;
  values: number[];
  /** The same points in the period before: a lighter line, or a lighter bar beside each one. */
  previous?: number[];
}

const MAX_NAMES = 12;
/** The room one short name takes under the bars, its gap included. */
const NAME_ROOM = 56;

/**
 * Names under the bars, short enough that one never runs into the next; the
 * hover card says them whole. Two that would cut alike keep the start of their second word.
 */
function shortNames(labels: string[], width: number): string[] {
  const cut = (label: string) => (label.length > 9 ? `${label.slice(0, 8).trimEnd()}…` : label);
  // As many names as the chart's own width holds, twelve at most: every few are named, the hover card names them all.
  const room = Math.max(1, Math.min(MAX_NAMES, Math.floor(width / NAME_ROOM)));
  const every = Math.ceil(labels.length / room);
  return labels.map((label, index) => {
    if (index % every !== 0) return "";
    const words = label.split(" ");
    if (words.length < 2 || labels.every((other) => other === label || cut(other) !== cut(label))) return cut(label);
    return `${words[0].slice(0, 3)}. ${words[1].slice(0, 4)}`;
  });
}

/** The earlier period's bars: the first series' hue, lighter. */
const EARLIER = "color-mix(in srgb, var(--series-1) 35%, transparent)";

/**
 * The chart of a report: a line over days, bars over a category. Lines are 
 * the base's `MultiLine` (its own card: the metric's name, the reading under the
 * pointer, the earlier period as a lighter line, its legend); bars are
 * `GroupedBar` in a `Panel` with the metric's name and the earlier period as a
 * lighter bar. `summary` is the figure over the whole period in words
 * ("$412K in total"), said once, beside the name.
 */
export function ReportChart({
  title,
  summary,
  chart,
  labels,
  series,
  compare,
  onCompareChange,
  format,
  formatAxis = format,
  max,
  height = 260,
}: {
  title: string;
  summary?: string;
  chart: ReportChartKind;
  labels: string[];
  series: ReportSeries[];
  compare: boolean;
  onCompareChange?: (compare: boolean) => void;
  /** A value under the pointer. */
  format: (value: number) => string;
  /** A value on the axis, short. A line writes its reading with it too: its guides sit in a narrow gutter. */
  formatAxis?: (value: number) => string;
  /** The top of the bars' scale, when the measure has one (a share: 1) and no value passes it. */
  max?: number;
  height?: number;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(MAX_NAMES * NAME_ROOM);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [chart]);

  if (chart === "line") {
    return (
      <MultiLine
        className="max-w-none!"
        title={title}
        description={summary}
        series={series.map((item) => ({ id: item.id, label: item.label, values: item.values, previous: compare ? item.previous : undefined }))}
        labels={labels}
        compare={compare && series.some((item) => item.previous?.length)}
        onCompareChange={onCompareChange}
        format={formatAxis}
        height={height}
      />
    );
  }
  const bars = series.flatMap((item, index) => [
    { name: item.label, values: item.values },
    ...(compare && item.previous && index === 0 ? [{ name: words.report.previousOf(item.label), values: labels.map((_, at) => item.previous?.[at] ?? 0), color: EARLIER }] : []),
  ]);
  return (
    <Panel title={title} aside={summary}>
      <div ref={frame} className="px-4 pb-4">
        <GroupedBar
          className="max-w-none!"
          categories={shortNames(labels, width)}
          groupLabel={(_, index) => labels[index]}
          series={bars}
          max={max !== undefined && bars.every((bar) => bar.values.every((value) => value <= max)) ? max : undefined}
          legend={bars.length > 1}
          format={format}
          formatAxis={formatAxis}
          height={height}
          label={title}
        />
      </div>
    </Panel>
  );
}
