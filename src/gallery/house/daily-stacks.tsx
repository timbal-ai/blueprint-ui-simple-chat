import { addDays, today } from "@/house/format";
import { DailyStacks } from "@/house/usage/daily-stacks";

const series = [
  { id: "a", label: "Cove" },
  { id: "b", label: "Ember" },
  { id: "c", label: "Vale" },
];
const days = [21, 24, 25, 30, 28, 12, 16, 27, 35, 29, 39, 42, 24, 20].map((n, i) => ({
  date: addDays(today(), i - 13),
  amounts: { a: n * 100, b: 800 + (i % 5) * 140, c: n * 36 },
}));
export default function Sample() {
  return <DailyStacks label="Provider spend" series={series} days={days} className="mx-auto max-w-2xl" />;
}
