import { Leaderboard, type LeaderboardPeriod } from "@/stacks/ui/leaderboard";

// Rows go in any order: each period ranks them by score. `delta` is places moved since the period before.
const PERIODS: LeaderboardPeriod[] = [
  {
    id: "week",
    label: "Week",
    rows: [
      { id: "clara", name: "Clara Sutton", meta: "Enterprise · West", score: 14, delta: 2 },
      { id: "marcus", name: "Marcus Reed", meta: "Mid-market · East", score: 12, delta: -1 },
      { id: "priya", name: "Priya Raman", meta: "Enterprise · East", score: 11, delta: 1 },
      { id: "kenji", name: "Kenji Sato", meta: "Small business · West", score: 9, delta: 1 },
      { id: "sofia", name: "Sofia Alvarez", meta: "Mid-market · West", score: 7, delta: -3 },
      { id: "jamal", name: "Jamal Carter", meta: "Small business · East", score: 6, delta: 0 },
    ],
  },
  {
    id: "quarter",
    label: "Quarter",
    rows: [
      { id: "clara", name: "Clara Sutton", meta: "Enterprise · West", score: 141, delta: -1 },
      { id: "marcus", name: "Marcus Reed", meta: "Mid-market · East", score: 148, delta: 1 },
      { id: "priya", name: "Priya Raman", meta: "Enterprise · East", score: 119, delta: -1 },
      { id: "kenji", name: "Kenji Sato", meta: "Small business · West", score: 92, delta: -1 },
      { id: "sofia", name: "Sofia Alvarez", meta: "Mid-market · West", score: 126, delta: 1 },
      { id: "jamal", name: "Jamal Carter", meta: "Small business · East", score: 97, delta: 1 },
    ],
  },
];

export default function LeaderboardSample() {
  return (
    <div className="w-full max-w-md">
      <Leaderboard title="Top reps" description="Deals closed · Northwind Traders" periods={PERIODS} you="priya" scoreLabel="deals" />
    </div>
  );
}
