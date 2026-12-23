import { useState } from "react";
import { Select } from "@/house/controls/select";
import { DatePicker } from "@/house/controls/date-picker";
import { localDay } from "@/house/controls/single-date";
import { dateOf } from "@/house/time/period";
import { dayMonthYear, minorCurrency, today as todayOf } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Installment, total, windowFor } from "./ledger";
import { Sheet, Row, Group, Commit } from "./parts";

export interface InstallmentReschedulerProps extends Account {
  /** In ascending date order. */
  rows: readonly Installment[];
  today?: string;
  onMove: Action<{ id: string; date: string }>;
}
export function InstallmentRescheduler({ rows, currency, today = todayOf(), onMove, ...sheet }: InstallmentReschedulerProps) {
  const { move: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const unpaid = rows.filter((r) => !r.paid);
  const [id, pick] = useState(""),
    [date, set] = useState("");
  const row = unpaid.find((r) => r.id === id) ?? unpaid[0];
  const bounds = row && windowFor(rows, row.id, today);
  return (
    <Sheet {...sheet}>
      <Row label={c.total} large>
        {format(total(rows))}
      </Row>
      <Group>
        {rows.map((r) => (
          <Row key={r.id} label={r.label} detail={`${dayMonthYear(r.date)}${r.paid ? ` · ${s.paid}` : ""}`}>
            {format(r.amount)}
          </Row>
        ))}
      </Group>
      {row && bounds && (
        <>
          <div className="grid gap-3 @md:grid-cols-2">
            <Select
              label={s.due}
              value={row.id}
              options={unpaid.map((r) => ({ value: r.id, label: r.label }))}
              onValueChange={(v) => {
                pick(v);
                set("");
              }}
            />
            <DatePicker
              label={s.date}
              value={date ? dateOf(date) : null}
              min={dateOf(bounds.min)}
              max={bounds.max ? dateOf(bounds.max) : undefined}
              onValueChange={(d) => set(localDay(d) ?? "")}
            />
          </div>
          <Commit
            act={`${s.act} ${format(row.amount)}`}
            context={`${row.label} · ${dayMonthYear(row.date)} → ${date ? dayMonthYear(date) : "—"}`}
            disabled={date === row.date || date < bounds.min || !!(bounds.max && date > bounds.max)}
            run={async () => {
              await onMove({ id: row.id, date });
              set("");
            }}
          />
        </>
      )}
    </Sheet>
  );
}
