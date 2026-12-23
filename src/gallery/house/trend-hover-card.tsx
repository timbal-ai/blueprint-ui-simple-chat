import { compact, dayMonthYear, money, num, pct } from "@/house/format";
import { MetricStrip, type Metric, type MetricTrend } from "@/house/figures/metric-strip";
import { hasValue, type TrendValue } from "@/house/figures/trend-math";

import { BASKET, CURRENT_DAYS, CURRENT_LABEL, EARLIER_DAYS, EARLIER_LABEL, ORDERS, RETURNS, SESSIONS, TICKS } from "./trend-hover-card-data";

const total = (values: TrendValue[]) => values.filter(hasValue).reduce((sum, value) => sum + value, 0);
const mean = (values: TrendValue[]) => total(values) / Math.max(1, values.filter(hasValue).length);

/** The same days of the earlier period as the current one has posted, so the change compares like with like. */
const sameDays = (current: TrendValue[], earlier: number[]) => earlier.filter((_, index) => hasValue(current[index]));

function trend(name: string, title: string, description: string, current: TrendValue[], earlier: number[] | null, format: (value: number) => string, figure: number, base?: number, higherIsBetter = true): MetricTrend {
  return {
    name,
    title,
    description,
    current: { label: CURRENT_LABEL, values: current, dates: CURRENT_DAYS.map(dayMonthYear) },
    comparison: earlier ? { label: EARLIER_LABEL, values: earlier, dates: EARLIER_DAYS.map(dayMonthYear) } : null,
    change: base ? figure / base - 1 : null,
    ticks: TICKS,
    format,
    formatAxis: format === pct ? pct : compact,
    formatPercent: pct,
    higherIsBetter,
  };
}

/**
 * A shop's last 30 days as a line of figures; each opens its whole series on
 * hover, focus or a tap. The last two days are not posted yet: the lines stop
 * there and the reading says so. Returns fall, and a fall is good news there.
 * The basket has no earlier period, so it says no change.
 */
export default function TrendHoverCardSample() {
  const metrics: Metric[] = [
    {
      label: "Sessions",
      value: num(total(SESSIONS.current)),
      trend: trend("Sessions", "Sessions over time", "Visits to the online shop", SESSIONS.current, SESSIONS.earlier, num, total(SESSIONS.current), total(sameDays(SESSIONS.current, SESSIONS.earlier))),
    },
    {
      label: "Orders",
      value: num(total(ORDERS.current)),
      trend: trend("Orders", "Orders over time", "Orders placed, cancelled ones included", ORDERS.current, ORDERS.earlier, num, total(ORDERS.current), total(sameDays(ORDERS.current, ORDERS.earlier))),
    },
    {
      label: "Return rate",
      value: pct(mean(RETURNS.current)),
      trend: trend("Return rate", "Return rate over time", "Orders sent back, out of those delivered", RETURNS.current, RETURNS.earlier, pct, mean(RETURNS.current), mean(sameDays(RETURNS.current, RETURNS.earlier)), false),
    },
    {
      label: "Average basket",
      value: money(mean(BASKET.current)),
      trend: trend("Average basket", "Average basket over time", "Order value before shipping", BASKET.current, null, (value) => money(value), mean(BASKET.current)),
    },
  ];
  return <MetricStrip label="Last 30 days" metrics={metrics} className="w-full" />;
}
