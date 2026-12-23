import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { QuotaSummary, ShareTable } from "@/house/usage/share-table";

const features = [
  { label: "Draft reply", amount: 46830, requests: 4200, hits: 1800 },
  { label: "Translate", amount: 27200, requests: 6700, hits: 4300 },
  { label: "Extract", amount: 31150, requests: 2800, hits: 850 },
  { label: "Rewrite", amount: 14375, requests: 36040, hits: 13609 },
  { label: "Search", amount: 6540, requests: 1430, hits: 1050 },
];
const models = [
  { label: "Ash Mini", amount: 32450, requests: 7460, hits: 4300 },
  { label: "Brook", amount: 58700, requests: 3050, hits: 1300 },
  { label: "Ash Plus", amount: 30570, requests: 4620, hits: 2400 },
];
const quotas = [
  { label: "Intake", used: 5300000, limit: 8000000 },
  { label: "Editor", used: 3600000, limit: 4000000 },
  { label: "Research", used: 2700000, limit: 6000000 },
];
export default function Sample() {
  const [view, set] = useState("features");
  return (
    <div className="mx-auto w-full max-w-none space-y-4">
      <SegmentedControl
        className="max-sm:h-13 max-sm:*:min-h-11"
        aria-label="Example"
        value={view}
        onValueChange={set}
        options={[
          { value: "features", label: "Features" },
          { value: "team", label: "Team usage" },
        ]}
      />
      {view === "features" ? (
        <ShareTable label="Feature costs · December 1–21" category="Feature" expenses={features} />
      ) : (
        <>
          <QuotaSummary label="Monthly tokens" remaining={284} remainingLabel="messages left · resets in 2 h" quotas={quotas} />
          <ShareTable label="Model costs" category="Model" expenses={models} compare />
        </>
      )}
    </div>
  );
}
