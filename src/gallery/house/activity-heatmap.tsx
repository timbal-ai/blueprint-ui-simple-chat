import { ActivityHeatmap } from "@/house/charts/activity-heatmap";

const orders = Array.from({ length: 112 }, (_, i) =>
  Math.round((i % 7 > 4 ? 21 : 52) + i / 2 + 20 * Math.cos(i * 1.8) + 14 * Math.sin(i / 3)),
);
const stock = Array.from({ length: 84 }, (_, i) => (i % 7 === 6 ? 0 : Math.round(14 + Math.sin(i * 2.3) * 7 + Math.cos(i) * 6)));

export default function ActivitySample() {
  return (
    <div className="grid w-full gap-6">
      <ActivityHeatmap title="Orders shipped" note="Paper Finch · Last 16 weeks" start="2026-08-31" values={orders} />
      <ActivityHeatmap title="Stock deliveries" note="Oakline Depot · Last 12 weeks" start="2026-09-28" values={stock} />
    </div>
  );
}
