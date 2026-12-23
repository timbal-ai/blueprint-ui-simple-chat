import { RingStats, type RingStat } from "@/stacks/ui/ring-stats";

// Outermost ring first. A ring at or past its goal closes and its row gets a check.
const GOALS: RingStat[] = [
  { label: "Calls", value: 42, goal: 60 },
  { label: "Meetings booked", value: 9, goal: 8 },
  { label: "Pipeline added", value: 86_000, goal: 120_000, format: (value) => `$${Math.round(value / 1000)}k` },
];

export default function RingStatsSample() {
  return (
    <div className="w-full max-w-md">
      <RingStats title="Weekly goals" description="Nov 9 – 15 · Sales team" rings={GOALS} />
    </div>
  );
}
