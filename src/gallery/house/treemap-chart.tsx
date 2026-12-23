import { TreemapChart } from "@/house/charts/treemap-chart";
import { money, num } from "@/house/format";

export default function TreemapChartSample() {
  return (
    <div className="grid w-full gap-6">
      <TreemapChart title="Purchases by department" note="Finch Supply · November" format={money} items={[
        { label: "Furniture", children: [
          { label: "Desks", value: 34800 }, { label: "Chairs", value: 19200 }, { label: "Shelves", value: 11460 },
        ] },
        { label: "Lighting", value: 24620 }, { label: "Textiles", value: 17840 },
        { label: "Tableware", value: 11560 }, { label: "Storage", value: 6400 },
      ]} />
      <TreemapChart title="Visits by source" note="Alder Press · Last 30 days" format={num} items={[
        { label: "Search", value: 10845 }, { label: "Direct", value: 5705 }, { label: "Email", value: 4308 },
        { label: "Referrals", value: 2650 }, { label: "Social", value: 1704 }, { label: "Other", value: 307 },
      ]} />
    </div>
  );
}
