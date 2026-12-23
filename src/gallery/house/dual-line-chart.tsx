import { DualLineChart } from "@/house/charts/dual-line-chart";
import { money, moneyShort, num } from "@/house/format";
import { dates, signal } from "./flow-data";

export default function DualMeasures() {
  return <div className="grid w-full gap-6">
    <DualLineChart title="Dispatch desk" labels={dates}
      left={{ label: "Orders", values: signal(460, 9, 73, 1), format: num }}
      right={{ label: "Packing time", values: signal(23, -0.3, 4, 4), format: n => `${num(n)} min` }} />
    <DualLineChart title="Invoice collection" labels={dates}
      left={{ label: "Outstanding", values: signal(44210, -423, 4610, 0), format: money, formatAxis: moneyShort }}
      right={{ label: "Overdue", values: signal(24, -0.3, 3, 1), format: n => `${num(n)}%` }} />
  </div>;
}
