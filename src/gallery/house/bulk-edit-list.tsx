import { useState } from "react";
import { addDays, today } from "@/house/format";
import { BulkEditList } from "@/house/planning/bulk-edit-list";

const owners = ["Nina Vega", "Max Luna", "Rae Chen"].map((label) => ({ label, value: label }));
const statuses = [
  { value: "done", label: "Done" },
  { value: "review", label: "Proofing" },
  { value: "active", label: "In production" },
  { value: "open", label: "Open" },
];

export default function BulkEditListSample() {
  const [tasks, setTasks] = useState(() =>
    [
      "Order recycled cover stock",
      "Check colour proofs",
      "Cut the jacket inserts",
      "Bind the first hundred copies",
      "Pack review samples",
      "Ship advance orders",
      "Approve the final cover",
    ].map((label, i) => ({
      id: `PR-${608 + i}`,
      label,
      owner: i === 4 ? "none" : owners[i % 3].value,
      status: statuses[[3, 1, 2, 2, 3, 3, 0][i]].value,
      due: addDays(today(), i === 6 ? -4 : i - 2),
      group: ["Supply", "Design", "Printing", "Printing", "Dispatch", "Dispatch", "Design"][i],
      priority: ["Urgent", "High", "Normal", "Normal", "Low", "Normal", "Low"][i],
    })),
  );
  return (
    <BulkEditList
      label="Winter print run"
      tasks={tasks}
      owners={[...owners, { value: "none", label: "Unassigned" }]}
      statuses={statuses}
      sprint={{ ends: addDays(today(), 6), complete: "done", description: "Inkstone Press" }}
      onUpdate={(field, changes) =>
        setTasks((current) => current.map((row) => (Object.hasOwn(changes, row.id) ? { ...row, [field]: changes[row.id] } : row)))
      }
    />
  );
}
