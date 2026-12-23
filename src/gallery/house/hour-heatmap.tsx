import { HourHeatmap } from "@/house/charts/hour-heatmap";

const wave = (h: number, peak: number) => Math.exp(-(((h - peak) / 2.7) ** 2));
const orders = Array.from({ length: 7 }, (_, d) =>
  Array.from({ length: 24 }, (_, h) => Math.round((24 + 9 * Math.sin(d * 4 + h)) * wave(h, d < 5 ? 8 : 11) + 16 * wave(h, 15))),
);
const visits = Array.from({ length: 7 }, (_, d) =>
  Array.from({ length: 24 }, (_, h) => Math.round((28 + 7 * d) * wave(h, 19) + 25 * wave(h, 12) + 15 + 12 * Math.cos(h * 0.8 + d))),
);

export default function HourSample() {
  return (
    <div className="grid w-full gap-6">
      <HourHeatmap title="Coffee orders" note="Birch Roasters · November" rows={orders} />
      <HourHeatmap title="Shop visits" note="Cove Ceramics · Last week" rows={visits} />
    </div>
  );
}
