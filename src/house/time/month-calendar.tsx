import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { describeDay, headings, monthWeeks, moveDay, shiftMonth } from "@/house/controls/calendar-days";
import { toast } from "@/house/controls/toast";
import { day, monthName, num, time, today } from "@/house/format";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { CalendarBar } from "./calendar-bar";
import { useCalendarKeys } from "./use-calendar-keys";

export interface MonthEvent {
  id: string;
  /** Calendar date on the product clock. Omit start for all-day entries. */
  date: string;
  title: string;
  start?: string;
}
export interface MonthCalendarProps {
  label: string;
  events: readonly MonthEvent[];
  initialDay?: string;
  /** Return the operation that removes the newly created event. */
  onAdd?: (date: string, title: string) => Promise<() => void | Promise<void>>;
}

export function MonthCalendar({ label, events, initialDay = today(), onAdd }: MonthCalendarProps) {
  const say = words.parts.datagrid.monthCalendar;
  const [date, setDate] = useState(initialDay);
  const [direction, setDirection] = useState(0);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const current = today();
  const reduce = useReducedMotion();
  const grid = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const byDate = new Map<string, MonthEvent[]>();
  for (const event of events) {
    const list = byDate.get(event.date) ?? [];
    list.push(event);
    byDate.set(event.date, list);
  }
  for (const list of byDate.values())
    list.sort((a, b) => (a.start ? Date.parse(a.start) : -Infinity) - (b.start ? Date.parse(b.start) : -Infinity));
  const agenda = byDate.get(date) ?? [];
  function focusDay() {
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus());
  }
  function select(next: string) {
    if (busy) return;
    if (next !== date) setDraft("");
    setDirection(next > date ? 1 : -1);
    setDate(next);
    if (grid.current?.contains(document.activeElement)) focusDay();
  }
  const move = {
    onPrevious: () => select(shiftMonth(date, -1)),
    onNext: () => select(shiftMonth(date, 1)),
    onToday: () => select(current),
  };
  const keys = useCalendarKeys(move);
  async function add() {
    if (!draft.trim() || busy || !onAdd) return;
    setBusy(true);
    try {
      const undo = await onAdd(date, draft.trim());
      toast(draft.trim(), {
        action: {
          label: words.confirm.undo,
          onClick: async () => {
            try {
              await undo();
              toast(words.confirm.undone);
            } catch {
              toast.error(words.confirm.failed);
            }
          },
        },
      });
      setDraft("");
      focusDay();
    } catch {
      toast.error(words.confirm.failed);
      requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      aria-label={label}
      onKeyDown={keys}
      className="@container min-w-0 rounded-(--r-card) bg-card p-2 text-body shadow-(--shadow-surface) sm:p-4"
    >
      <CalendarBar
        label={label}
        period={monthName(date)}
        {...move}
        canToday={date !== current}
        className="mb-3 max-sm:[&_button]:min-h-11"
      />
      <div className="flex flex-col gap-4 @2xl:flex-row">
        <div className="min-w-0 flex-1 overflow-hidden" ref={grid}>
          <div className="grid grid-cols-7 pb-2 text-center text-xs text-ink-secondary">
            {headings.map((h) => (
              <span key={h.label} aria-label={h.label}>
                {h.short}
              </span>
            ))}
          </div>
          <motion.div
            key={date.slice(0, 7)}
            initial={{ x: direction * 16 }}
            animate={{ x: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE_SMOOTH_OUT }}
            className="grid grid-cols-7 overflow-hidden rounded-xl border-t border-l border-hairline"
          >
            {monthWeeks(date)
              .filter((week) => week.some(Boolean))
              .flat()
              .map((d, i) => {
                const list = d ? (byDate.get(d) ?? []) : [];
                const cell = "border-b border-r border-hairline";
                return !d ? (
                  <span key={i} className={cn(cell, "bg-surface-sunken")} />
                ) : (
                  <button
                    key={d}
                    type="button"
                    aria-label={[describeDay(d), ...list.map((event) => event.title)].join(", ")}
                    aria-current={d === current ? "date" : undefined}
                    aria-pressed={date === d}
                    tabIndex={date === d ? 0 : -1}
                    className={cn(
                      cell,
                      "flex min-h-12 min-w-0 flex-col items-center gap-1 p-1 hover:bg-fill focus-visible:-outline-offset-2 focus-visible:outline-brand @xl:min-h-24 @xl:items-start",
                      d === date && "bg-surface-sunken",
                    )}
                    onClick={() => {
                      select(d);
                      if (!list.length) requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
                    }}
                    onKeyDown={(e) => {
                      if (e.altKey || e.metaKey || e.ctrlKey) return;
                      const next = moveDay(d, e.key, e.shiftKey, { min: "1000-01-01", max: "9999-12-31" });
                      if (next) {
                        e.preventDefault();
                        select(next);
                      }
                    }}
                  >
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full tabular-nums",
                        d === current && "ring-1 ring-brand",
                        d === date && "bg-ink text-card",
                      )}
                    >
                      {num(+d.slice(-2))}
                    </span>
                    {!!list.length && (
                      <span aria-hidden className="flex gap-1 @xl:hidden">
                        {list.slice(0, 3).map((event) => (
                          <span key={event.id} className="size-1 rounded-full bg-brand" />
                        ))}
                      </span>
                    )}
                    {list.slice(0, 2).map((event) => (
                      <span key={event.id} className="hidden w-full rounded-md bg-fill px-1 py-0.5 text-left text-xs wrap-anywhere @xl:line-clamp-2">
                        {event.title}
                      </span>
                    ))}
                    {list.length > 2 && (
                      <span className="hidden text-xs text-ink-secondary @xl:block">{say.more(num(list.length - 2))}</span>
                    )}
                  </button>
                );
              })}
          </motion.div>
        </div>
        <aside className="min-w-0 p-1 @2xl:w-52">
          <h3 aria-live="polite" className="font-medium">
            {day(date)}
          </h3>
          {!agenda.length && <p className="pt-2 text-ink-secondary">{say.empty}</p>}
          {agenda.map((event) => (
            <div key={event.id} className="mt-3 border-l-2 border-brand pl-2 wrap-anywhere">
              {event.start && <p className="text-xs text-ink-secondary">{time(event.start)}</p>}
              {event.title}
            </div>
          ))}
          {onAdd && (
            <form
              ref={form}
              className="mt-4 flex flex-col items-start gap-2 border-t border-hairline pt-3"
              onSubmit={(e) => {
                e.preventDefault();
                void add();
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setDraft("");
                  focusDay();
                }
              }}
            >
              <Input aria-label={say.title} placeholder={say.title} disabled={busy} value={draft} onValueChange={setDraft} />
              <Button type="submit" size="sm" variant="primary" loading={busy} disabled={!draft.trim()}>
                {say.add}
              </Button>
            </form>
          )}
        </aside>
      </div>
    </section>
  );
}
