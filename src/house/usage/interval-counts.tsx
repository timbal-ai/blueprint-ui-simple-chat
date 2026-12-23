import { HistogramChart } from "@/house/charts/histogram-chart";
import type { FigureProps } from "./figure";

export function IntervalCounts({
  values,
  widths,
  unit,
  ...props
}: FigureProps & {
  values: readonly number[];
  widths: readonly number[];
  unit: string;
}) {
  return (
    <HistogramChart
      title={props.label}
      className={props.className}
      unit={unit}
      showValues
      widths={widths.filter(Number.isSafeInteger)}
      values={values.filter((value) => value >= 0)}
    />
  );
}
