import { WaffleChart } from "@/house/charts/waffle-chart";
import { money, num } from "@/house/format";

export default function WaffleChartSample() {
  return (
    <div className="grid w-full gap-6">
      <WaffleChart title="Stock by location" note="Birch Supply · Units on hand" format={num} items={[
        { label: "North depot", value: 5362 }, { label: "Market Street", value: 3148 },
        { label: "Rose Lane", value: 1520 }, { label: "In transit", value: 840 },
      ]} />
      <WaffleChart title="Monthly sales" note="Marlow Paper · November" format={money} items={[
        { label: "Online shop", value: 35280 }, { label: "Wholesale", value: 11650 },
        { label: "Pop-ups", value: 6600 },
      ]} />
    </div>
  );
}
