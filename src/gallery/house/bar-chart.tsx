import { BarChart } from "@/house/charts/bar-chart";
import { money, moneyShort, num } from "@/house/format";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function BarChartSample() {
  return (
    <div className="grid w-full gap-6">
      <BarChart title="Orders by channel" note="Birch & Loom · July to December" format={num}
        labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
        series={[
          { label: "Online", values: [462, 553, 495, 634, 825, 746] },
          { label: "In store", values: [345, 396, 412, 387, 521, 584] },
        ]} />
      <BarChart title="Store visits" note="Bridge Street · This week" format={num} labels={days} highlight={2}
        series={[{ label: "Visits", values: [172, 231, 327, 208, null, null, null], previous: [219, 194, 251, 279, 319, 380, 214] }]} />
      <BarChart title="Net cash flow" note="Juniper Press · Last week" format={money} formatAxis={moneyShort} labels={days}
        series={[{ label: "Net", values: [-1460, 820, 0, 1680, -920, 1240, 1870] }]} />
    </div>
  );
}
