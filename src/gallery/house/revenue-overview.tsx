import { RevenueOverview } from "@/house/usage/revenue-overview";
import { addDays, dayMonth, num } from "@/house/format";
import { apportion } from "@/house/usage/analysis";

const periods = ["24h", "7d", "30d", "90d", "YTD"].map((label, index) => {
  const days = [1, 7, 30, 90, 334][index];
  const samples = [24, 12, 6, 2, 1][index];
  const readings = Array.from({ length: days * samples }, (_, i) => ({
    label: `${dayMonth(addDays("2026-11-30", 1 - days + Math.floor(i / samples)))} · ${num(((i % samples) * 24) / samples)}:00 · ${index ? "Trailing day" : "Hourly"}`,
    amount: Math.round(
      (528000 + 70000 * Math.sin(i * 0.154) + 32000 * Math.cos(i * 0.42) + 13000 * Math.sin(i * i * 0.71) + i * 230) /
        (index ? 1 : 24),
    ),
  }));
  const totals = apportion(Math.round(readings.reduce((a, b) => a + b.amount, 0) / (index ? samples : 1)), [26, 21, 19, 15, 11, 8]);
  return {
    label,
    description: `Last ${index ? `${days} days` : "24 hours"}`,
    readings,
    locations: ["Willow Quay", "Cliff Road", "Old Arcade", "Kiln Lane", "Amber Yard", "Canal Bend"].map((name, i) => ({
      label: name,
      amount: totals[i],
      prior: Math.round(totals[i] * (0.94 + 0.072 * Math.sin(i + index))),
    })),
  };
});
export default function Sample() {
  return (
    <RevenueOverview
      label="Net sales"
      subtitle="Marlow Roasters · Six cafés"
      groupLabel="Café sales"
      periods={periods}
      initial="30d"
    />
  );
}
