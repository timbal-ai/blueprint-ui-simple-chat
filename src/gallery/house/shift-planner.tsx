import { useState } from "react";
import { addDays } from "@/house/format";
import { ShiftPlanner, type Duty } from "@/house/planning/shift-planner";
const from = "2027-02-01";
const people = ["Nia Sol", "Ted Shaw", "Lia Vale", "Pol Roca", "Jan Snow", "Kim Holt"].map((name, i) => ({
  id: String(i),
  name,
  target: [40, 32, 32, 32, 24, 24][i],
  leave: i === 3 ? [addDays(from, 2), addDays(from, 3)] : [],
}));
const initial = ["1312-11", "2311---", "221-1--", "11--22-", "--13-3-", "----2--", "-3--1-2"].flatMap((week, i) =>
  Array.from(week).flatMap((code, j) => {
    if (code === "-") return [];
    const k = Number(code) - 1,
      start = [6, 10, 15][k];
    return [
      {
        id: `${i}-${j}`,
        date: addDays(from, j),
        worker: people[i]?.id,
        label: ["Dawn", "Core", "Close"][k],
        start,
        end: start + 8,
      },
    ];
  }),
);
export default function Sample() {
  const [plan, setPlan] = useState<readonly Duty[]>(initial);
  return <ShiftPlanner label="Dispatch rota" from={from} people={people} shifts={plan} onPublish={setPlan} />;
}
