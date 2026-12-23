import { DonutChart } from "@/house/charts/donut-chart";
import { money, num } from "@/house/format";

export default function DonutChartSample() {
  return (
    <div className="grid w-full gap-6">
      <DonutChart title="Orders by delivery method" note="Fern & Finch · November" format={num} items={[
        { label: "Standard", value: 2138 }, { label: "Next day", value: 984 },
        { label: "Store pickup", value: 640 }, { label: "Local courier", value: 196 },
      ]} />
      <DonutChart title="Unpaid invoices" note="Mossline Studio · December" format={money} items={[
        { label: "Not yet due", value: 19760 }, { label: "1–30 days overdue", value: 7880 },
        { label: "Over 30 days", value: 2400 },
      ]} />
    </div>
  );
}
