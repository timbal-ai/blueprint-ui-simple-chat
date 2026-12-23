import { StackChart } from "@/house/charts/stack-chart";
import { compact, dayMonth, minorCurrency } from "@/house/format";
import type { FigureProps } from "./figure";
import type { DailyAmounts } from "./shares";

export type { DailyAmounts } from "./shares";

export function DailyStacks({
  days,
  series,
  currency,
  ...props
}: FigureProps & {
  days: readonly DailyAmounts[];
  series: readonly { id: string; label: string }[];
  currency?: string;
}) {
  const { format, unit } = minorCurrency(currency);
  return (
    <StackChart
      title={props.label}
      className={props.className}
      labels={days.map((day) => dayMonth(day.date))}
      series={series.map((item) => ({ ...item, values: days.map((day) => day.amounts[item.id] ?? 0) }))}
      format={format}
      formatAxis={(value) => compact(value / unit)}
      note={days.length ? `${dayMonth(days[0].date)} – ${dayMonth(days[days.length - 1].date)}` : undefined}
      height={160}
      shape="columns"
      compactBreakdown
      breakdown
    />
  );
}
