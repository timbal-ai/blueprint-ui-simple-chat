import { useState } from "react";
import { addDays, today } from "@/house/format";
import { BulkEditList } from "@/house/planning/bulk-edit-list";

const owners = ["Nina Vega","Max Luna","Rae Chen"].map(label => ({ label, value: label }));
const statuses = [{ value: "open", label: "Open" }, { value: "waiting", label: "Waiting" }, { value: "done", label: "Done" }];

export default function BulkEditListSample() {
  const [tasks, setTasks] = useState(() => ["Order stock","Check proofs","Cut covers","Bind copies","Pack samples","Ship orders"].map((label,i) => ({
    id: String(i), label, owner: owners[i%3].value, status: statuses[(i+2)%3].value, due: addDays(today(), i+1),
  })));
  return <BulkEditList label="Print run" tasks={tasks} owners={owners} statuses={statuses}
    onUpdate={(field, changes) => setTasks(current => current.map(row => Object.hasOwn(changes,row.id) ? { ...row, [field]: changes[row.id] } : row))} />;
}
