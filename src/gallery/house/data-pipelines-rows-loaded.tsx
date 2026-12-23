import { addDays } from "@/house/format";
import { DayStrips } from "@/house/reliability/day-strips";
const days = Array.from({ length: 26 }, (_, i) => ({
  date: addDays("2026-12-01", i),
  rows: (i === 16 ? 183460 : 93256 + ((i * 4331) % 33045)) * 300,
  previous: (78552 + ((i * 3407) % 23045)) * 300,
  unusual: i === 16,
}));
const sources = ["Fjord", "Cape", "West"].map((label, i) => ({
  label,
  days: days.map((d) => ({ ...d, rows: (d.rows * (i + 1)) / 6, previous: (d.previous * (i + 1)) / 6 })),
}));
export default function Volume() {
  return (
    <DayStrips
      kind="volume"
      label="Imported rows"
      note="December 1–26 · daily totals in UTC"
      days={days}
      sources={sources}
      annotation="Dec 17 · historical replay across three feeds"
    />
  );
}
