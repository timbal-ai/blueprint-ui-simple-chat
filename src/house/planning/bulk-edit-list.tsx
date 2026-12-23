import { useState } from "react";
import { save } from "@/house/confirm/save";
import { DatePicker } from "@/house/controls/date-picker";
import { Dialog } from "@/house/controls/dialog";
import { Select, type SelectOption } from "@/house/controls/select";
import { dayMonth, num } from "@/house/format";
import { TablePanel } from "@/house/list/table-panel";
import { words } from "@/house/locale";
import { StatusBadge } from "@/house/state/status-badge";
import { dayOf } from "@/house/time/period";
import { Button } from "@/stacks/ui/button";

export interface PlanningTask {
  id: string;
  label: string;
  owner: string;
  status: string;
  due: string;
}

type Field = "owner" | "status" | "due";
export interface BulkEditListProps {
  label: string;
  tasks: PlanningTask[];
  owners: readonly SelectOption[];
  statuses: readonly SelectOption[];
  /** Only the edited field, by task id. Undo uses the same callback. */
  onUpdate: (field: Field, values: Record<string,string>) => void | Promise<void>;
}

export function BulkEditList({ label, tasks, owners, statuses, onUpdate }: BulkEditListProps) {
  const say = words.work.planning.tasks;
  const [editing, setEditing] = useState<{ field: Field; rows: PlanningTask[] }>();
  const [value, setValue] = useState("");
  const [date, setDate] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  const name = (options: readonly SelectOption[], id: string) => options.find(option => option.value === id)?.label ?? id;
  const next = editing?.field === "due" ? date && dayOf(date) : value;
  const changes = editing?.rows.filter(row => row[editing.field] !== next) ?? [];

  async function apply() {
    if (!editing || !next || busy) return;
    const { field } = editing;
    setBusy(true);
    const ok = await save({
      send: async () => { await onUpdate(field, Object.fromEntries(changes.map(row => [row.id,next]))); return true; },
      undo: async () => onUpdate(field, Object.fromEntries(changes.map(row => [row.id,row[field]]))),
      done: say.saved,
    });
    if (ok) setEditing(undefined);
    setBusy(false);
  }

  return <>
    <TablePanel<PlanningTask> title={label} itemLabel={say.tasks} itemOne={say.task} rows={tasks} getRowId={row => row.id}
      search={{ text: row => [row.label, name(owners,row.owner), name(statuses,row.status)].join(" ") }}
      columns={[
        { id: "label", header: say.task, sortValue: row => row.label },
        { id: "owner", header: say.owner, priority: 2, sortValue: row => name(owners,row.owner), cell: row => name(owners,row.owner) },
        { id: "due", header: say.due, priority: 3, sortValue: row => row.due, cell: row => dayMonth(row.due) },
        { id: "status", header: say.status, priority: 1, sortValue: row => row.status, cell: row => <StatusBadge state={row.status}>{name(statuses,row.status)}</StatusBadge> },
      ]}
      selection={{ actions: (["status", "owner", "due"] as const).map(field => ({
        id: field, label: say[field], run: rows => { setValue(""); setDate(null); setEditing({ field, rows }); },
      })) }}
    />
    <Dialog open={!!editing} title={`${say.edit} · ${num(editing?.rows.length ?? 0)}`} onOpenChange={open => { if (!open && !busy) setEditing(undefined); }}
      footer={<Button size="sm" loading={busy} disabled={!next || !changes.length} onClick={() => void apply()}>{say.edit}</Button>}>
      {editing?.field === "due" ? <DatePicker label={say.due} disabled={busy} value={date} onValueChange={setDate} /> :
        editing && <Select label={say[editing.field]} disabled={busy} options={editing.field === "owner" ? owners : statuses} value={value} onValueChange={setValue} />}
    </Dialog>
  </>;
}
