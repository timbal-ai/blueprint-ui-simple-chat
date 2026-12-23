import { MetricStrip, MetricSummary, type Metric } from "@/house/figures/metric-strip";
import { money, num, pctMoved } from "@/house/format";

/** December 1 to 20, a day each, and the same twenty days of November in total. */
const REVENUE = [820, 1140, 960, 1310, 1480, 690, 540, 1220, 1390, 1160, 1530, 1610, 820, 610, 1380, 1720, 1650, 1490, 1810, 1930];
const ORDERS = [11, 14, 12, 15, 17, 8, 7, 14, 16, 13, 17, 18, 10, 7, 15, 19, 18, 16, 19, 21];
const REFUNDS = [0, 1, 0, 0, 1, 0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0];
const NOVEMBER = { revenue: 23_940, orders: 271, refunds: 9 };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const revenue = sum(REVENUE);
const orders = sum(ORDERS);
const refunds = sum(REFUNDS);
const versus = (now: number, then: number, said: string) => `${pctMoved(now / then - 1)} on the same days of November (${said})`;

const MONTH: Metric[] = [
  { label: "Revenue", value: money(revenue), hint: versus(revenue, NOVEMBER.revenue, money(NOVEMBER.revenue)), spark: REVENUE },
  { label: "Orders", value: num(orders), hint: versus(orders, NOVEMBER.orders, num(NOVEMBER.orders)), spark: ORDERS, href: "/gallery/house/table-panel" },
  {
    label: "Average order",
    value: money(revenue / orders),
    hint: versus(revenue / orders, NOVEMBER.revenue / NOVEMBER.orders, money(NOVEMBER.revenue / NOVEMBER.orders)),
    spark: REVENUE.map((value, index) => value / ORDERS[index]),
  },
  { label: "Refunds", value: num(refunds), suffix: `of ${num(orders)}`, hint: versus(refunds, NOVEMBER.refunds, num(NOVEMBER.refunds)) },
];

/**
 * Four figures that answer "how is December going?": each says its change on
 * November under the pointer or on Tab, three carry their trend, Orders
 * links to its list. Then the same line at `size="lg"`, for a wall screen.
 * Narrowed, the figures wrap onto more lines in the same columns: the line
 * never moves sideways.
 */
export default function MetricStripSample() {
  return (
    <div className="flex flex-col gap-10">
      <figure className="flex flex-col gap-2">
        <figcaption className="px-2 text-xs text-ink-tertiary">Compact</figcaption>
        <MetricStrip label="December so far" metrics={MONTH} size="compact" />
      </figure>
      <figure className="flex flex-col gap-2">
        <figcaption className="px-4 text-xs text-ink-tertiary">On a page</figcaption>
        <MetricStrip label="December so far" metrics={MONTH} />
      </figure>
      <MetricSummary
        label="Previous period"
        metrics={[
          { label: "Revenue", value: money(NOVEMBER.revenue) },
          { label: "Orders", value: num(NOVEMBER.orders) },
          { label: "Refunds", value: num(NOVEMBER.refunds) },
        ]}
      />
      <figure className="flex flex-col gap-2">
        <figcaption className="px-5 text-xs text-ink-tertiary">On a wall screen</figcaption>
        <MetricStrip label="December so far" metrics={MONTH} size="lg" />
      </figure>
    </div>
  );
}
