import { WaterfallChart } from "@/house/figures/waterfall-chart";
import { money, moneyShort } from "@/house/format";

export default function WaterfallChartSample() {
  return (
    <div className="grid w-full gap-6">
      <WaterfallChart title="Cash through December" format={moneyShort} steps={[
        { label: "Dec 1", value: 68_400 },
        { label: "Invoices paid", value: 31_250 },
        { label: "Wages", value: -24_800 },
        { label: "Rent", value: -4_600 },
        { label: "Suppliers", value: -12_350 },
        { label: "Dec 31", type: "total" },
      ]} />
      <WaterfallChart title="From price to margin" format={money} steps={[
        { label: "Price", value: 420 },
        { label: "Material", value: -138 },
        { label: "Hours", value: -164 },
        { label: "Delivery", value: -36 },
        { label: "Margin", type: "total" },
      ]} />
    </div>
  );
}
