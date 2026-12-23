import { useState } from "react";
import { EmptyWorkspace } from "@/house/access/empty-workspace";
import type { ProjectTask } from "@/house/access/recovery-model";
import { addDays, dayMonth, today } from "@/house/format";
import { Button } from "@/stacks/ui/button";

function plan(names: string[]) {
  return names.map((title, i) => ({ title, owner: ["Jo", "Nina", "Rae"][i % 3], due: dayMonth(addDays(today(), i * 3 + 1)) }));
}
const templates = [
  [
    "New depot",
    "Sign the lease",
    "Check fire exits",
    "Test door codes",
    "Assign lockers",
    "Receive equipment",
    "Staff induction",
    "Trial shift",
    "Opening review",
  ],
  ["Inventory count", "Freeze intake", "Record quantities", "Review differences", "Resume intake"],
  ["New route", "Map stops", "Check travel times", "Allocate vans", "Notify crew"],
].map(([label, ...names]) => ({ id: label, label, tasks: plan(names) }));
export default function EmptySample() {
  const [tasks, set] = useState<ProjectTask[]>([]);
  if (tasks.length)
    return (
      <div className="grid gap-3">
        <h2 className="text-heading">Mill Hill</h2>
        {tasks.map((x, i) => (
          <p key={i}>
            {x.title} · {x.owner} {x.due}
          </p>
        ))}
        <Button variant="outline" onClick={() => set([])}>
          Reset preview
        </Button>
      </div>
    );
  return (
    <EmptyWorkspace
      title="Mill Hill"
      description="Choose a starting point and review the assignments before adding them."
      facts={[
        { label: "Coordinator", value: "Nina Vega" },
        { label: "Visibility", value: "Dispatch crew" },
        { label: "Created", value: dayMonth(today()) },
        { label: "Deadline", value: "Unscheduled" },
      ]}
      templates={templates}
      sources={["Leafbox", "Stockroom", "Pinrail"].map((label, i) => ({
        id: label,
        label,
        detail: templates[i].label,
        load: async () => templates[i].tasks.slice(1),
      }))}
      sample={plan(["Measure bays", "Check floor markings", "Inspect charging points"])}
      draft={(brief) => plan([`Scope: ${brief}`, `Schedule: ${brief}`, `Deliver: ${brief}`, `Review: ${brief}`])}
      onAdd={(rows) => {
        set(rows);
        return () => set([]);
      }}
    />
  );
}
