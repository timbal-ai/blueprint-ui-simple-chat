import { addDays } from "@/house/format";
import { DayStrips } from "@/house/reliability/day-strips";

const end = "2026-12-23";
const services = ["Gateway", "Search", "Billing"].map((label, i) => ({
  label, days: Array.from({ length: 90 }, (_, n) => ({
    date: addDays(end, n - 89), down: n === 72 + 5 * i ? 13 + i : 0, slow: (n + i * 7) % 23 === 0 ? 17 : 0,
  })),
}));
const loads = Array.from({ length: 23 }, (_, i) => ({
  date: addDays(end, i - 22), rows: i === 16 ? 167305 : 71256 + i * 4331 % 33045, previous: 74552 + i * 3407 % 23045, unusual: i === 16,
}));
export default function DaySamples() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <DayStrips kind="uptime" label="Service history" services={services} end={end} />
      <DayStrips kind="volume" label="December imports · UTC" days={loads} />
    </div>
  );
}
