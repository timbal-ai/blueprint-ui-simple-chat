import { DonutChart, type DonutSlice } from "@/stacks/ui/donut-chart";

// In the order they run clockwise from the top.
const TICKETS: DonutSlice[] = [
  { label: "Email", value: 1284 },
  { label: "Live chat", value: 860 },
  { label: "Phone", value: 412 },
  { label: "Social", value: 148 },
];

export default function DonutChartSample() {
  return (
    <div className="w-full max-w-lg">
      <DonutChart title="Tickets by channel" description="Northwind Support · October" totalLabel="Tickets" slices={TICKETS} />
    </div>
  );
}
