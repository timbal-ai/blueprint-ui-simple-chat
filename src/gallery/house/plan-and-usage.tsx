import { addDays, today } from "@/house/format";

import { PlanAndUsage } from "@/house/money/plan-and-usage";
export default function PlanAndUsageSample() {
  return (
    <PlanAndUsage
      className="mx-auto w-full max-w-md"
      label="Studio plan"
      renewal={addDays(today(), 12)}
      seats={{ used: 8, limit: 10 }}
      usage={[
        { id: "a", label: "Exports", used: 148, limit: 200, unit: "" },
        { id: "b", label: "Storage", used: 34, limit: 50, unit: "GB" },
      ]}
      storage={[
        { id: "a", label: "Recordings", gb: 23.8 },
        { id: "b", label: "Documents", gb: 7.6 },
        { id: "c", label: "Images", gb: 2.6 },
      ]}
    />
  );
}
