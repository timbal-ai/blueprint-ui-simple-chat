import { useState } from "react";

import { ChangePlan } from "@/house/money/change-plan";
export default function ChangePlanSample() {
  const [current, set] = useState<{ id: string; cycle: "monthly" | "annual" }>({ id: "solo", cycle: "monthly" });
  return (
    <ChangePlan
      className="mx-auto w-full max-w-4xl"
      label="Workspace plans"
      current={current}
      onChange={({ id, cycle }) => set({ id, cycle })}
      plans={[
        {
          id: "solo",
          label: "Solo",
          monthly: { price: 1500, today: 1500 },
          annual: { price: 14400, today: 13650 },
          features: ["1 seat", "5 GB"],
        },
        {
          id: "team",
          label: "Studio",
          monthly: { price: 4500, today: 1500 },
          annual: { price: 43200, today: 42450 },
          features: ["10 seats", "50 GB", "Shared folders"],
        },
        {
          id: "plus",
          label: "Agency",
          monthly: { price: 8999, today: 3750 },
          annual: { price: 86400, today: 85650 },
          features: ["25 seats", "200 GB", "Audit history"],
        },
      ]}
    />
  );
}
