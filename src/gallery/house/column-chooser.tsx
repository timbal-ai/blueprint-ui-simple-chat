import { useState } from "react";
import { ColumnChooser } from "@/house/list/column-chooser";
import { StateMark } from "@/house/state/state-mark";
import { Avatar } from "@/stacks/ui/avatar";
import { addDays, today, dayMonth } from "@/house/format";

const rows = [
  "Check loading bay clearance",
  "Confirm van availability",
  "Inspect safety equipment",
  "Replace door signs",
  "Distribute new passes",
].map((task, i) => ({
  task,
  id: `MH-${380 + i}`,
  owner: ["Rae", "Nina", "Jo"][i % 3],
  state: ["Open", "Open", "Booked", "Review", "Closed"][i],
  due: dayMonth(addDays(today(), i - 1)),
  priority: ["Urgent", "Normal", "Low"][i % 3],
  hours: i + 2,
  updated: dayMonth(addDays(today(), -i)),
}));
const columns = [
  ["task", "Assignment", "", 246],
  ["state", "State", "Current stage", 124],
  ["owner", "Lead", "Responsible person", 132],
  ["due", "Deadline", "Scheduled date", 119],
  ["priority", "Urgency", "Response order", 125],
  ["hours", "Hours", "Expected effort", 112],
  ["id", "Code", "Tracking reference", 112],
  ["updated", "Edited", "Latest revision", 130],
] as const;
export default function ColumnSample() {
  const [layout, set] = useState<{ order: string[]; hidden: string[] }>({
    order: columns.map((c) => c[0]),
    hidden: columns.slice(4).map((c) => c[0]),
  });
  return (
    <ColumnChooser<(typeof rows)[number]>
      title="Mill Hill · Task view"
      value={layout}
      rows={rows}
      getRowId={(row) => row.id}
      onSave={set}
      columns={columns.map(([id, header, detail, width]) => ({
        id,
        header,
        detail,
        width,
        sortValue: (r) => r[id],
        cell: (r) =>
          id === "state" ? (
            <StateMark progress={r.state === "Closed" ? "complete" : r.state === "Open" ? "none" : "partial"}
              tone={r.state === "Closed" ? "success" : r.state === "Review" ? "warning" : "neutral"}>{r.state}</StateMark>
          ) : id === "owner" ? (
            <span className="flex items-center gap-2">
              <Avatar size="sm" name={r.owner} />
              {r.owner}
            </span>
          ) : (
            r[id]
          ),
      }))}
    />
  );
}
