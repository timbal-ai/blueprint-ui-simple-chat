import { addDays } from "@/house/format";
import { DayStrips } from "@/house/reliability/day-strips";

const end = "2026-12-23";
const services = ["Dispatch", "Lookup", "Invoicing", "Archive"].map((label, i) => ({
  label,
  days: Array.from({ length: 90 }, (_, n) => ({
    date: addDays(end, n - 89),
    down: n === 72 + 5 * i || n === 11 + 9 * i ? 13 + i : 0,
    slow: (n + i * 7) % 23 === 0 ? 17 : 0,
  })),
}));
export default function DaySamples() {
  return <DayStrips kind="uptime" label="Availability" note="4 of 12 services · 90 daily checks" services={services} end={end} />;
}
