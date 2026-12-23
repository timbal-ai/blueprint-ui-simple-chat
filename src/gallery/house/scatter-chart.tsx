import { ScatterChart } from "@/house/charts/scatter-chart";
import { money, moneyShort, num } from "@/house/format";

const stores = [
  "Moss Lane",
  "Pine Bay",
  "Thistle Hill",
  "Lake Park",
  "Ferry Row",
  "Hillside",
  "West Yard",
  "Clover",
  "Bell Pier",
  "Garden Court",
  "Mill Hill",
  "Pearl Bay",
  "High Walk",
  "East Park",
  "Rose Hill",
  "Bridge Lane",
  "Bay Court",
  "Old Town",
  "Harbor",
];
const sales = stores.map((label, i) => ({
  label,
  x: 420 + i * 165 + Math.round(90 * Math.sin(i * 3)),
  y: i === 12 ? 38600 : Math.round(3800 + i * 1560 + Math.sin(i * 4) * 3600),
}));
const visits = stores.slice(0, 13).map((label, i) => ({
  label,
  x: 700 + 215 * i,
  y: 2.7 + 1.3 * Math.cos(i * 4.3) + i / 9,
  size: 200 + i * 97 + 150 * Math.sin(i),
}));

export default function ScatterSample() {
  return (
    <div className="grid w-full gap-6">
      <ScatterChart
        title="Sales by store"
        note="Harbor Cloth · November"
        points={sales}
        xLabel="Visits"
        yLabel="Sales"
        formatX={num}
        formatY={money}
        formatAxis={moneyShort}
        trend
        outlier="High Walk"
      />
      <ScatterChart
        title="Conversion by campaign"
        note="Plover Press · Autumn launch"
        points={visits}
        xLabel="Visits"
        yLabel="Conversion"
        sizeLabel="Spend"
        formatX={num}
        formatY={(v) => `${num(v, 1)}%`}
        formatSize={moneyShort}
      />
    </div>
  );
}
