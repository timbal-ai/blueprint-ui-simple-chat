import { useState } from "react";
import { ConditionGate } from "@/house/delivery/condition-gate";
import { num } from "@/house/format";

export default function GateSample() {
  const [outcome, setOutcome] = useState<string>();
  return (
    <ConditionGate
      label="Mobile release"
      rollout="20% live"
      outcome={outcome}
      context="Build 4.12 · started 09:35 · 36,750 sessions"
      checks={[
        {
          id: "health",
          label: "stable sessions",
          value: 99.86,
          limit: 99.8,
          direction: "minimum",
          scale: [99, 100],
          format: (n) => `${num(n, 2)}%`,
        },
      ]}
      facts={[
        { label: "Observation window", value: "2 h 47 min / 3 h" },
        { label: "Users without crashes", value: "99.91%" },
        { label: "Issues since Dec 21", value: "2 · largest affects 184 users" },
      ]}
      withdraw={{ act: "Revert", question: "Restore mobile 4.11?", onConfirm: () => setOutcome("Restored build 4.11") }}
      proceed={{
        act: "Expand at 12:35",
        question: "Schedule a move to 50% at 12:35?",
        onConfirm: () => setOutcome("50% rollout scheduled for 12:35"),
      }}
    />
  );
}
