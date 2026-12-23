import { GapChart } from "@/house/charts/gap-chart";
import { money, num } from "@/house/format";

export default function GapChartSample() {
  return (
    <div className="grid w-full gap-6">
      <GapChart title="Repeat orders" note="Share of orders by store" before="September" after="December"
        format={(value) => `${num(value)}%`} formatGap={(gap) => `${num(gap)} pp`} rows={[
          { label: "Market Hall", before: 26, after: 34 },
          { label: "Dock Lane", before: 32, after: 29 },
          { label: "Cedar Hill", before: 23, after: 38 },
          { label: "Park Gate", before: 37, after: 42 },
          { label: "West Pier", before: 33, after: 21 },
          { label: "East Field", before: 29, after: 30 },
        ]} />
      <GapChart title="Freight per pallet" note="Standard service" before="Quote" after="Invoice" format={money} rows={[
        { label: "Swift Shed", before: 110, after: 124 },
        { label: "Blue Line", before: 140, after: 98 },
        { label: "Oak Freight", before: 88, after: 88 },
        { label: "Kite Cargo", before: 118, after: 147 },
      ]} />
    </div>
  );
}
