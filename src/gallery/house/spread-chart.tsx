import { SpreadChart } from "@/house/charts/spread-chart";
import { money, num } from "@/house/format";

const groups = ["Harbor", "Market", "Station", "Wharf", "Campus", "Heights"].map((label, i) => ({
  label,
  values: [
    ...Array.from({ length: 28 }, (_, j) => Math.round(19 + Math.sin(i * 2) * 6 + Math.cos(j * 7 + i) * (5 + i) + j / 3)),
    ...[[39], [], [34, 40], [44], [], [48]][i],
  ],
}));

export default function SpreadSample() {
  return (
    <div className="grid w-full gap-6">
      <SpreadChart title="Delivery time" note="Orchard Kitchens · Last week" groups={groups} format={(v) => `${num(v, 1)} min`} />
      <SpreadChart
        title="Basket value"
        note="Maple Pantry · December"
        format={money}
        showPoints
        groups={[
          { label: "In store", values: [11, 14, 18, 18, 19, 22, 23, 26, 27, 30, 32, 39, 41, 74] },
          { label: "Pickup", values: [18, 20, 22, 29, 34, 35, 36, 47, 48, 55, 58, 60, 62] },
          { label: "Delivery", values: [9, 35, 38, 40, 48, 55, 59, 61, 65, 67, 68, 74, 76, 80] },
        ]}
      />
    </div>
  );
}
