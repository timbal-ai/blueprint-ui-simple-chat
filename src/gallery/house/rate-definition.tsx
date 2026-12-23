import { useState } from "react";
import { RateDefinition } from "@/house/usage/rate-definition";

export default function Sample() {
  const [base, set] = useState("visits");
  return (
    <RateDefinition
      label="Paid signups"
      className="mx-auto max-w-xl"
      value={base}
      onSave={set}
      bases={[
        { value: "visits", label: "Visitors", rateLabel: "Visitor conversion" },
        { value: "trials", label: "Trial starts", rateLabel: "Trial conversion" },
      ]}
      segments={[
        { label: "Direct", count: 210, totals: { visits: 2480, trials: 440 } },
        { label: "Partners", count: 76, totals: { visits: 315, trials: 96 } },
        { label: "Search", count: 156, totals: { visits: 2300, trials: 410 } },
        { label: "Events", count: 0, totals: { visits: 38, trials: 0 } },
      ]}
    />
  );
}
