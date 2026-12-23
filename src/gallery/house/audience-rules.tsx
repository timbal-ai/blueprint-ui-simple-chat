import { useState } from "react";
import { AudienceRules } from "@/house/delivery/audience-rules";
export default function Sample() {
  const [live, setLive] = useState<string[]>([]);
  return (
    <AudienceRules
      label="Bulk exports beta"
      appliedIds={live}
      context={`bulk_export · Live · ${live.length ? live.join(" + ") : "no filters"}`}
      onSave={setLive}
      clauses={[
        { id: "plan", label: "Plan", allowed: ["Plus", "Studio"] },
        { id: "region", label: "Region", allowed: ["EU"] },
      ]}
      examples={[
        { id: "org_712", label: "Hazel Post", seats: 15, location: "Spain", values: { plan: "Studio", region: "EU" } },
        { id: "org_733", label: "Indigo Loom", seats: 23, location: "Italy", values: { plan: "Plus", region: "EU" } },
        { id: "org_754", label: "Tamarind Row", seats: 12, location: "Utah", values: { plan: "Plus", region: "US" } },
        { id: "org_765", label: "Mica Quay", seats: 8, location: "Poland", values: { plan: "Basic", region: "EU" } },
        { id: "org_798", label: "Ivory Kite", seats: 11, location: "Arizona", values: { plan: "Basic", region: "US" } },
        { id: "org_811", label: "Fable Ink", seats: 32, location: "Nevada", values: { plan: "Studio", region: "US" } },
      ]}
    />
  );
}
