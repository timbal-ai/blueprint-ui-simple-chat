import { useRef, useState } from "react";
import { CalendarGrid } from "@/house/controls/calendar-grid";
import { monthStart, shiftMonth, clampDay } from "@/house/controls/calendar-days";
import { addDays, daysBetween, dayMonthYear, minorCurrency, monthName, num, today as todayOf } from "@/house/format";
import { CalendarDays } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronLeft, ChevronRight } from "@/house/icons";
import { type Account, type Action, type Installment, total, windowFor } from "./ledger";
import { Desk, Head, Surface, Flag, Money } from "./finance-ui";
import { Commit } from "./parts";

export interface InstallmentReschedulerProps extends Account {
  rows: readonly (Installment & { method?: string })[];
  today?: string;
  onMove: Action<{ id: string; date: string }>;
}
export function InstallmentRescheduler({ rows, currency, today = todayOf(), onMove, ...desk }: InstallmentReschedulerProps) {
  const { move: s, common: c, desk: d } = words.work.money,
    { format } = minorCurrency(currency);
  const [id, pick] = useState("");
  const unpaid = rows.filter((r) => !r.paid),
    row = unpaid.find((r) => r.id === id) ?? unpaid[0];
  const bounds = row && windowFor(rows, row.id, addDays(today, 1));
  const [draft, setDraft] = useState<{ id: string; original: string; date: string }>();
  const date = draft && draft.id === row?.id && draft.original === row.date ? draft.date : "";
  const shift = date ? daysBetween(row.date, date) : 0;
  return (
    <Desk {...desk}>
      <Surface className="space-y-5">
        <Head title={desk.label} note={`${c.total} · ${format(total(rows))}`} icon={CalendarDays}>
          <Flag>{row ? `${c.next} · ${dayMonthYear(unpaid[0].date)}` : rows.length ? s.paid : c.empty}</Flag>
        </Head>
        <div className="grid gap-2 @lg:grid-cols-2 @3xl:grid-cols-3">
          {rows.map((r) => (
            <button
              type="button"
              disabled={r.paid}
              key={r.id}
              aria-pressed={r === row}
              onClick={() => {
                if (r !== row) setDraft(undefined);
                pick(r.id);
              }}
              className={cn(
                "rounded-xl border border-transparent bg-surface-sunken p-3 text-left enabled:hover:border-ink-tertiary disabled:text-ink-secondary focus-visible:outline-brand",
                r === row && "border-brand",
              )}
            >
              <span className="flex flex-wrap items-center justify-between gap-2 text-xs">
                {r.label}
                <Flag>{r.paid ? s.paid : r === row && shift ? d.draft : d.due}</Flag>
              </span>
              <span className="my-2 flex flex-wrap items-baseline justify-between gap-2 text-sm font-medium">
                {dayMonthYear(r === row && date ? date : r.date)}
                <span className={r === row ? "text-2xl" : "text-figure"}>
                  <Money value={format(r.amount)} />
                </span>
              </span>
              <span className="text-xs text-ink-secondary">
                {r.paid
                  ? r.method
                  : r === row && shift
                    ? `${dayMonthYear(r.date)} · ${shift > 0 ? "+" : ""}${num(shift)} ${words.work.money.notice.days}`
                    : `${d.remainingDays} · ${num(daysBetween(today, r.date))}`}
              </span>
            </button>
          ))}
        </div>
        {bounds &&
          row &&
          (bounds.max && bounds.max < bounds.min ? (
            c.missing
          ) : (
            <Dates
              key={`${row.id}-${row.date}`}
              row={row}
              today={today}
              bounds={{ min: bounds.min, max: bounds.max ?? shiftMonth(row.date > bounds.min ? row.date : bounds.min, 120) }}
              onMove={onMove}
              date={date}
              set={(next) => setDraft(next ? { id: row.id, original: row.date, date: next } : undefined)}
              amount={format(row.amount)}
            />
          ))}
      </Surface>
    </Desk>
  );
}
function Dates({
  row,
  today,
  bounds,
  onMove,
  date,
  set,
  amount,
}: {
  row: Installment;
  today: string;
  bounds: { min: string; max: string };
  onMove: InstallmentReschedulerProps["onMove"];
  amount: string;
  date: string;
  set: (value: string) => void;
}) {
  const { move: s, desk: d } = words.work.money;
  const [cursor, move] = useState(clampDay(row.date, bounds));
  const [first, turn] = useState(monthStart(cursor));
  const second = shiftMonth(first, 1);
  const ref = useRef<HTMLDivElement>(null);
  function navigate(day: string) {
    move(day);
    if (day < first) turn(monthStart(day));
    if (day >= shiftMonth(second, 1)) turn(monthStart(shiftMonth(day, -1)));
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
  }
  return (
    <>
      <div className="rounded-xl bg-surface-sunken p-2 @md:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-heading font-medium">
              {s.date} · {row.label}
            </h3>
            <p className="text-xs text-ink-secondary">
              {dayMonthYear(bounds.min)} – {dayMonthYear(bounds.max)}
            </p>
          </div>
          <div className="flex gap-2">
            {[-1, 1].map((step) => (
              <GlyphButton
                label={step < 0 ? d.back : d.next}
                key={step}
                disabled={step < 0 ? first <= bounds.min : shiftMonth(second, 1) > bounds.max}
                onClick={() => {
                  const m = shiftMonth(first, step);
                  turn(m);
                  move(clampDay(m, bounds));
                }}
              >
                {step < 0 ? <ChevronLeft /> : <ChevronRight />}
              </GlyphButton>
            ))}
          </div>
        </div>
        <div ref={ref} className="grid gap-5 @2xl:grid-cols-2">
          {[first, second].map((month) => (
            <div key={month}>
              <p className="text-xs font-medium">{monthName(month)}</p>
              <CalendarGrid
                month={month}
                today={today}
                cursor={cursor}
                bounds={bounds}
                selection={{ from: date || row.date }}
                onPick={(day) => {
                  move(day);
                  set(day);
                }}
                onMove={navigate}
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-secondary">
          {s.original} · {dayMonthYear(row.date)}
          {date && ` → ${dayMonthYear(date)}`} · {words.work.money.finance.locked}
        </p>
      </div>
      <Commit
        act={`${s.act} ${amount}${date && date !== row.date ? ` → ${dayMonthYear(date)}` : ""}`}
        context={`${row.label} · ${dayMonthYear(row.date)} → ${date ? dayMonthYear(date) : "—"}`}
        disabled={date === row.date || date < bounds.min || date > bounds.max}
        run={async () => {
          await onMove({ id: row.id, date });
          set("");
        }}
      />
    </>
  );
}
