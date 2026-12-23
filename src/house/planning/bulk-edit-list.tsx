import type { ListAddress } from "@/house/list/use-table-address";
import { useState } from "react";
import { save } from "@/house/confirm/save";
import { DatePicker } from "@/house/controls/date-picker";
import { Dialog } from "@/house/controls/dialog";
import { Select, type SelectOption } from "@/house/controls/select";
import { dayMonth, num, daysBetween, today } from "@/house/format";
import { Distribution } from "@/house/access/start-layout";
import { Avatar } from "@/stacks/ui/avatar";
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
  group?: string;
  priority?: string;
}

type Field = "owner" | "status" | "due";
export interface BulkEditListProps {
  /** Link each name to its record, independently of selection. */
  rowHref?: (row: PlanningTask) => string;
  /** Keep search, order, page and the current view in the URL. */
  address?: ListAddress;
  /** Let the screen header name this list. */
  page?: boolean;
  label: string;
  tasks: PlanningTask[];
  owners: readonly SelectOption[];
  statuses: readonly SelectOption[];
  sprint?: { ends: string; complete: string; description: string };
  /** Only the edited field, by task id. Undo uses the same callback. */
  onUpdate: (field: Field, values: Record<string, string>) => void | Promise<void>;
}

export function BulkEditList({ page, rowHref, address, label, tasks, owners, statuses, onUpdate, sprint }: BulkEditListProps) {
  const say = words.work.planning.tasks;
  const [editing, setEditing] = useState<{ field: Field; rows: PlanningTask[] }>();
  const [value, setValue] = useState("");
  const [date, setDate] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  const name = (options: readonly SelectOption[], id: string) => options.find((option) => option.value === id)?.label ?? id;
  const next = editing?.field === "due" ? date && dayOf(date) : value;
  const changes = editing?.rows.filter((row) => row[editing.field] !== next) ?? [];
  const t = words.work.planning.portfolio;
  const late = (row: PlanningTask) => row.status !== sprint?.complete && !!row.due && row.due < today();
  const counts = statuses.map((s) => tasks.filter((x) => x.status === s.value).length);

  async function apply() {
    if (!editing || !next || busy) return;
    const { field } = editing;
    setBusy(true);
    const ok = await save({
      send: async () => {
        await onUpdate(field, Object.fromEntries(changes.map((row) => [row.id, next])));
        return true;
      },
      undo: async () => onUpdate(field, Object.fromEntries(changes.map((row) => [row.id, row[field]]))),
      done: say.saved,
    });
    if (ok) setEditing(undefined);
    setBusy(false);
  }

  return (
    <>
      <TablePanel<PlanningTask>
        {...address}
        rowHref={rowHref}
        blockTitle={!page}
        title={page ? undefined : label}
        itemLabel={say.tasks}
        itemOne={say.task}
        rows={tasks}
        getRowId={(row) => row.id}
        search={{ text: (row) => [row.id, row.group, row.label, name(owners, row.owner), name(statuses, row.status)].join(" ") }}
        overview={
          sprint && (
            <div className="grid gap-3 px-4 pb-4 text-xs text-ink-secondary">
              <p className="flex flex-wrap justify-between gap-2">
                {sprint.description} · {num(tasks.length)} {say.tasks} · {t.late} {num(tasks.filter(late).length)}
                <span>
                  {t.end} {dayMonth(sprint.ends)} · {num(daysBetween(today(), sprint.ends))} d
                </span>
              </p>
              <Distribution values={counts} />
              <div className="flex flex-wrap gap-4">
                {statuses.map((s, i) => (
                  <span key={s.value}>
                    {s.value === sprint.complete ? "✓" : "○"} {s.label} · {num(counts[i])}
                  </span>
                ))}
              </div>
              <p>{t.range}</p>
            </div>
          )
        }
        columns={[
          {
            id: "label",
            header: say.task,
            sortValue: (row) => row.label,
            cell: (row) => (
              <span>
                <span className="text-sm font-medium text-ink">{row.label}</span>
                {sprint && (
                  <>
                    <span className="block text-xs text-ink-secondary">
                      {[row.priority, row.id, row.group].filter(Boolean).join(" · ")}
                    </span>
                    <span className="block text-xs text-ink-secondary sm:hidden">
                      {name(owners, row.owner)} · {name(statuses, row.status)} · {row.due && dayMonth(row.due)}
                    </span>
                  </>
                )}
              </span>
            ),
          },
          {
            id: "owner",
            header: say.owner,
            priority: 2,
            sortValue: (row) => name(owners, row.owner),
            cell: (row) => (
              <span className="flex items-center gap-2 text-ink-secondary">
                {row.owner && row.owner !== "none" && <Avatar name={name(owners, row.owner)} size="sm" />}
                {name(owners, row.owner) || t.unassigned}
              </span>
            ),
          },
          {
            id: "due",
            header: say.due,
            priority: 3,
            sortValue: (row) => row.due,
            cell: (row) =>
              row.due ? (
                <span className="text-xs text-ink-secondary">
                  {dayMonth(row.due)}
                  {sprint && late(row) && (
                    <span className="block text-xs">
                      {t.late} · {num(daysBetween(row.due, today()))} d
                    </span>
                  )}
                </span>
              ) : (
                "—"
              ),
          },
          {
            id: "status",
            header: say.status,
            priority: 1,
            sortValue: (row) => row.status,
            cell: (row) => <StatusBadge state={row.status}>{name(statuses, row.status)}</StatusBadge>,
          },
        ]}
        selection={{
          floating: true,
          actions: (["status", "owner", "due"] as const).map((field) => ({
            id: field,
            label: say[field],
            run: (rows) => {
              setValue("");
              setDate(null);
              setEditing({ field, rows });
            },
          })),
        }}
      />
      <Dialog
        open={!!editing}
        title={`${say.edit} · ${num(editing?.rows.length ?? 0)}`}
        onOpenChange={(open) => {
          if (!open && !busy) setEditing(undefined);
        }}
        footer={
          <Button size="sm" loading={busy} disabled={!next || !changes.length} onClick={() => void apply()}>
            {say.edit}
          </Button>
        }
      >
        {editing?.field === "due" ? (
          <DatePicker label={say.due} disabled={busy} value={date} onValueChange={setDate} />
        ) : (
          editing && (
            <Select
              label={say[editing.field]}
              disabled={busy}
              options={editing.field === "owner" ? owners : statuses}
              value={value}
              onValueChange={setValue}
            />
          )
        )}
      </Dialog>
    </>
  );
}
