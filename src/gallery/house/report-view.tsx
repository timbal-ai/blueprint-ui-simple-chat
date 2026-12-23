import { day, dayMonth, money, moneyShort, num, today } from "@/house/format";
import { PillMenu } from "@/house/report/pill-menu";
import { REPORT_PARAMS, sanitize, type ReportDataset, type ReportState } from "@/house/report/report-model";
import { ReportView } from "@/house/report/report-view";
import { useUrlState } from "@/lib/use-url-state";

import { ORDERS, type Order } from "./report-view-data";

const revenue = (orders: Order[]) => orders.reduce((sum, order) => sum + order.amount, 0);
const category = (id: keyof Order, label: string, plural: string) => ({ id, label, plural, kind: "category" as const, key: (order: Order) => String(order[id]), name: (key: string) => key });

const DATASET: ReportDataset<Order> = {
  day: (order) => order.day,
  metrics: [
    { id: "revenue", label: "Revenue", scale: "$", value: revenue, format: (value) => money(value), formatAxis: moneyShort, cumulative: true, summary: "total" },
    { id: "orders", label: "Orders", scale: "orders", value: (orders) => orders.length, format: (value) => num(value), cumulative: true, summary: "total" },
    { id: "average", label: "Average order", scale: "$ per order", value: (orders) => (orders.length ? revenue(orders) / orders.length : 0), format: (value) => money(value), formatAxis: moneyShort, summary: "average" },
  ],
  dimensions: [
    { id: "day", label: "Day", plural: "days", kind: "time", key: (order) => order.day, name: day, short: dayMonth },
    category("channel", "Channel", "channels"),
    category("region", "Region", "regions"),
    category("product", "Product", "products"),
  ],
  filters: ["channel", "region"],
};

const DEFAULTS: ReportState = { period: "30d", compare: true, metrics: ["revenue"], dim: "day", split: null, chart: "line", cumulative: false, filters: {} };

/** The report's own views, as the product's saved views would lead the pill row. */
const VIEWS: { id: string; label: string; state: Partial<ReportState> }[] = [
  { id: "revenue", label: "Revenue by day", state: {} },
  { id: "channels", label: "Last week by channel", state: { period: "7d", split: "channel", chart: "bars", compare: false } },
  { id: "products", label: "Orders by product", state: { metrics: ["orders", "revenue"], dim: "product", compare: false } },
  { id: "regions", label: "Average order by region", state: { metrics: ["average"], dim: "region", compare: false } },
];

const isView = (state: ReportState, view: Partial<ReportState>) => {
  const wanted = { ...DEFAULTS, ...view };
  return state.dim === wanted.dim && state.split === wanted.split && state.chart === wanted.chart && state.metrics.join() === wanted.metrics.join();
};

/**
 * The orders of a studio over 120 days, explored: the period, the
 * comparison and two filters as pills, the chart over its table and the
 * column of controls. The state lives in the address (`REPORT_PARAMS`), so a
 * report can be linked and reloaded as it was left; the views pill leads the
 * row as `start`.
 */
export default function ReportViewSample() {
  const { state: raw, setState: setRaw } = useUrlState(REPORT_PARAMS, DEFAULTS);
  const state = sanitize(DATASET, raw, DEFAULTS);
  const view = VIEWS.find((item) => isView(state, item.state));

  const views = (
    <PillMenu
      label={view?.label ?? "Custom view"}
      triggerLabel="Views"
      width={260}
      groups={[{ label: "Views", items: VIEWS.map((item) => ({ id: item.id, label: item.label, onSelect: () => setRaw({ ...DEFAULTS, ...item.state }) })) }]}
    />
  );

  return <ReportView dataset={DATASET} facts={ORDERS} state={state} onChange={setRaw} today={today()} defaultPeriod={DEFAULTS.period} start={views} />;
}
