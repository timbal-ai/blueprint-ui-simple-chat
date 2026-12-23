import { StackChart } from "@/house/charts/stack-chart";
import { addDays, compact, dayMonth, num } from "@/house/format";

const labels = Array.from({ length: 18 }, (_, i) => dayMonth(addDays("2026-08-03", i * 7)));
const visits = [
  { id: "web", label: "Search", values: [1850, 2100, 2400, 2570, 2200, 1950, 2250, 2650, 2820, 2700, 2860, 3190, 3230, 2780, 2960, 3320, 3580, 3690] },
  { id: "direct", label: "Direct", values: [1250, 1300, 1360, 1200, 1130, 1280, 1460, 1520, 1780, 1830, 1740, 1700, 1880, 2060, 2260, 2140, 2320, 2520] },
  { id: "email", label: "Email", values: [460, 530, 610, 580, 490, 490, 550, 610, 610, 490, 530, 760, 970, 850, 750, 880, 1080, 1200] },
];

export default function StackChartSample() {
  return (
    <div className="grid w-full gap-6">
      <StackChart title="Weekly visits" note="Elmbrook Studio · By source" labels={labels} series={visits} format={num} formatAxis={compact} />
      <StackChart title="Orders shipped" note="Lake & Loom · Daily dispatch" labels={labels.map((_, i) => dayMonth(addDays("2026-11-02", i)))}
        shape="columns" format={num} series={[
          { id: "depot", label: "Main depot", values: [92, 98, 81, 102, 113, 46, 50, 105, 109, 116, 102, 125, 64, 48, 121, 128, 116, 130] },
          { id: "store", label: "From store", values: [42, 56, 45, 46, 51, 38, 35, 54, 51, 49, 64, 62, 39, 47, 54, 64, 58, 60] },
        ]} />
    </div>
  );
}
