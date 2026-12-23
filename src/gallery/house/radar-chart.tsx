import { RadarChart } from "@/house/charts/radar-chart";
import { num } from "@/house/format";

export default function RadarChartSample() {
  return (
    <div className="grid w-full gap-6">
      <RadarChart title="Supplier scores" note="Purchasing review · Out of 100" series="Linden" comparison="Marlow" format={num} axes={[
        { label: "Quality", value: 94, comparison: 68 },
        { label: "Speed", value: 84, comparison: 91 },
        { label: "Cost", value: 61, comparison: 83 },
        { label: "Terms", value: 89, comparison: 54 },
        { label: "Stock", value: 71, comparison: 89 },
        { label: "Support", value: 95, comparison: 75 },
      ]} />
      <RadarChart title="Guest ratings" note="December · Out of 5" series="Alder Inn" maximum={5} format={(n) => num(n, 1)} axes={[
        { label: "Rooms", value: 4.7 },
        { label: "Food", value: 3.5 },
        { label: "Location", value: 4.9 },
        { label: "Service", value: 4.2 },
        { label: "Value", value: 3.9 },
      ]} />
    </div>
  );
}
