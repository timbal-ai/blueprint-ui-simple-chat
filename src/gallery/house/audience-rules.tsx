import { AudienceRules } from "@/house/delivery/audience-rules";

export default function AudienceSample() {
  return (
    <AudienceRules label="Beta · Bulk exports" className="mx-auto w-full max-w-lg"
      clauses={[
        { id: "plan", label: "Plan", allowed: ["Plus", "Pro"] },
        { id: "region", label: "Region", allowed: ["EU"] },
      ]}
      examples={[
        { id: "1", label: "Juniper Desk", values: { plan: "Pro", region: "EU" } },
        { id: "2", label: "Mica Quay", values: { plan: "Basic", region: "EU" } },
        { id: "3", label: "Tamarind Row", values: { plan: "Plus", region: "US" } },
        { id: "4", label: "Ivory Kite", values: { plan: "Basic", region: "US" } },
        { id: "5", label: "Indigo Loom", values: { plan: "Plus", region: "EU" } },
      ]}
    />
  );
}
