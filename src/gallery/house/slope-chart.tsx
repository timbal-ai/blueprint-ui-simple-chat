import { SlopeChart } from "@/house/charts/slope-chart";
import { num } from "@/house/format";

export default function SlopeChartSample() {
  return (
    <div className="grid w-full gap-6">
      <SlopeChart title="On-time delivery" note="Share of orders by carrier" before="June" after="December" format={(n) => `${num(n)}%`} rows={[
        { label: "Birch", before: 89, after: 96 },
        { label: "Lark", before: 92, after: 85 },
        { label: "Vale", before: 73, after: 91 },
        { label: "Elm", before: 82, after: 83 },
        { label: "Kite", before: 84, after: 79 },
        { label: "Bay", before: 75, after: 71 },
      ]} />
      <SlopeChart title="Days to payment" note="Median by account" before="Q3" after="Q4" format={num} rows={[
        { label: "Oak Farm", before: 31, after: 14 },
        { label: "Salt Co.", before: 25, after: 29 },
        { label: "Cove", before: 25, after: 21 },
        { label: "Rise", before: 18, after: 22 },
      ]} />
    </div>
  );
}
