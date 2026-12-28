import { useState } from "react";

import { SegmentedControl } from "@/house/controls/segmented-control";
import { UnsavedBar } from "@/house/report/unsaved-bar";

const GROUPS = [
  { value: "week", label: "By week" },
  { value: "month", label: "By month" },
];

export default function UnsavedBarSample() {
  const [saved, setSaved] = useState("week");
  const [group, setGroup] = useState("month");
  return (
    <div className="grid justify-items-center gap-6">
      <SegmentedControl aria-label="Group the report" options={GROUPS} value={group} onValueChange={setGroup} />
      <div className="grid h-9 items-center">
        {group === saved ? (
          <p className="text-body text-ink-secondary">Nothing to save.</p>
        ) : (
          <UnsavedBar dirty onDiscard={() => setGroup(saved)} onSave={() => setSaved(group)} note="Kept in this browser." />
        )}
      </div>
    </div>
  );
}
