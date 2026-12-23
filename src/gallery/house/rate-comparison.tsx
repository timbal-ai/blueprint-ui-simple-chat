import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { RateComparison } from "@/house/usage/rate-comparison";

export default function Sample() {
  const [view, set] = useState("health");
  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <SegmentedControl
        className="max-sm:h-13 max-sm:*:min-h-11"
        aria-label="Example"
        value={view}
        onValueChange={set}
        options={[
          { value: "health", label: "Providers" },
          { value: "scores", label: "Evaluations" },
        ]}
      />
      {view === "health" ? (
        <RateComparison
          key={view}
          label="Provider health"
          columns={["Rate limited", "Server errors"]}
          summary={{ label: "Requests rerouted", rate: 0.021 }}
          rows={[
            { label: "Cove", first: 0.0012, second: 0.0006 },
            {
              label: "Ember",
              first: 0.0345,
              second: 0.016,
              degraded: true,
              history: [0.001, 0.0012, 0.003, 0.012, 0.008, 0.009, 0.017, 0.018, 0.016],
            },
            { label: "Vale", first: 0.0008, second: 0.0001 },
          ]}
        />
      ) : (
        <RateComparison
          key={view}
          label="Prompt accuracy"
          columns={["Version 6", "Version 7"]}
          direction="higher"
          rows={[
            { label: "Citations", first: 0.98, second: 0.96, failures: ["Shipping · source omitted", "Returns · expired policy"] },
            { label: "Intent", first: 0.94, second: 1 },
            { label: "Language", first: 1, second: 1 },
            {
              label: "Routing",
              first: 0.98,
              second: 0.94,
              failures: ["Billing · wrong queue", "Refund · missed escalation", "Warranty · missing region"],
            },
          ]}
        />
      )}
    </div>
  );
}
