import { addDays, today } from "@/house/format";
import { DailyStacks } from "@/house/usage/daily-stacks";

const series = [
  { id: "a", label: "Cove" },
  { id: "b", label: "Ember" },
  { id: "c", label: "Vale" },
  { id: "d", label: "Kite" },
];
const days = [21, 24, 25, 30, 28, 12, 16, 27, 35, 29, 39, 42, 24, 20, 19, 23, 37, 28, 33, 23, 15, 18, 34, 38, 28, 29, 21, 32].map(
  (n, i) => ({
    date: addDays(today(), i - 27),
    amounts: { a: n * 100, b: 800 + (i % 5) * 140, c: n * 36, d: 260 + (i % 4) * 60 },
  }),
);
export default function Sample() {
  return <DailyStacks label="Provider spend" series={series} days={days} />;
}
