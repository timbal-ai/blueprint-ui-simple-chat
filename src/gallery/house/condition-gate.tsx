import { useState } from "react";
import { ConditionGate } from "@/house/delivery/condition-gate";
import { minutes, num } from "@/house/format";

export default function GateSample() {
  const [outcome, setOutcome] = useState<string>();
  return (
    <ConditionGate label="Mobile 3.18 · 20% rollout" className="mx-auto w-full max-w-lg" outcome={outcome}
      checks={[
        { id: "stable", label: "Crash-free sessions", value: 99.86, limit: 99.8, direction: "minimum", scale: [99, 100], format: n => `${num(n, 2)}%` },
        { id: "soak", label: "Time at this stage", value: 194, limit: 180, direction: "minimum", format: minutes },
        { id: "issues", label: "New critical issues", value: 0, limit: 0, direction: "maximum", format: num },
      ]}
      withdraw={{ act: "Roll back", question: "Return to mobile 3.17?", onConfirm: () => setOutcome("Rolled back to 3.17") }}
      proceed={{ act: "Promote", question: "Expand mobile 3.18 to 50%?", onConfirm: () => setOutcome("Promoted to 50%") }}
    />
  );
}
