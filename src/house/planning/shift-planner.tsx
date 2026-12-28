import { Meter } from "@/house/figures/marks";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { useState } from "react";
import { CalendarDays, UndoArrow, X } from "@/house/icons";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { Select } from "@/house/controls/select";
import { addDays, dayMonth, num, weekday } from "@/house/format";
import { words } from "@/house/locale";
import { CoverGrid, type CoverCell } from "@/house/time/cover-grid";
import { Button } from "@/stacks/ui/button";
import { Avatar } from "@/stacks/ui/avatar";
import { confirmWrite } from "./capacity";
import { PlanningFrame } from "./planning-frame";
import { candidates, hours, openLanes, range, staffing, type Duty, type Worker } from "./roster";
import { StatusBadge } from "@/house/state/status-badge";
export type { Duty, Worker } from "./roster";

export interface ShiftFilters { day: string }
export interface ShiftPlannerProps {
  /** Each worker name opens their record; shifts remain selectable. */
  rowHref?: (row: Worker) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Keep the day on a phone in the address. */
  filters?: ShiftFilters;
  /** Receive the updated view for Back. */
  onFiltersChange?: (next: ShiftFilters) => void;
  label: string;
  from: string;
  people: readonly Worker[];
  shifts: readonly Duty[];
  minimumRest?: number;
  /** Publish the full plan and the duties whose assignments changed. */
  onPublish: (draft: readonly Duty[], changed: readonly Duty[]) => void | Promise<void>;
}
export function ShiftPlanner({ rowHref, page, filters, onFiltersChange, label, from, people, shifts, minimumRest = 11, onPublish }: ShiftPlannerProps) {
  const t = words.work.planning.rota;
  const c = words.work.planning.calendar;
  const [history, setHistory] = useState<readonly (readonly Duty[])[]>([]);
  const [selected, pick] = useState<string>();
  const [{ day: mobileDay }, update] = useBlockFilters({ day: from }, filters, onFiltersChange);
  const setDay = (day: string) => update({ day });
  const workerHref = rowHref && ((row: { id: string }) => {
    const worker = people.find((p) => p.id === row.id);
    return worker && rowHref(worker);
  });
  const [published, publish] = useState(false);
  const plan = history.at(-1) ?? shifts;
  const dates = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const assigned = plan.filter((d) => d.worker),
    open = plan.filter((d) => !d.worker);
  const stats = people.map((p) => staffing(p, plan, minimumRest));
  const gaps = stats.flatMap((s) => s.gaps);
  const over = stats.reduce((n, p) => n + Math.max(0, -p.left), 0);
  const active = plan.find((d) => d.id === selected);
  const choices = (d: Duty) => candidates(people, plan, d, minimumRest);
  const eligible = active ? choices(active) : [];
  function undo() {
    setHistory((h) => h.slice(0, -1));
    pick(undefined);
    publish(false);
  }
  function assign(d: Duty, worker?: string) {
    const next = plan.map((s) => (s === d ? { ...d, worker } : s));
    setHistory([...history, next]);
    pick(undefined);
    publish(false);
    toast(t.changed, {
      action: { label: words.confirm.undo, onClick: () => setHistory((h) => (h.at(-1) === next ? h.slice(0, -1) : h)) },
    });
  }
  const vacancies = openLanes(
    open,
    people.map((p) => p.id),
  );
  const rowOf = (s: Duty) => s.worker ?? vacancies.lanes.get(s.id)!;
  const rows = [
    ...vacancies.rows.map((id, i) => ({
      id,
      label: i ? `${t.open} ${num(i + 1)}` : t.open,
      detail: i ? undefined : num(open.length),
    })),
    ...stats.map(({ person, own }) => ({
      id: person.id,
      label: person.name,
      person: true,
      workload: { hours: hours(own), target: person.target },
      detail: `${num(hours(own))}/${num(person.target)} h`,
    })),
    { id: "hours", label: t.hours, detail: `${num(hours(assigned))} h` },
  ];
  const cells = rows.flatMap(({ id }) =>
    dates.map((date): CoverCell => {
      const day = plan.filter((d) => d.date === date),
        filled = day.filter((d) => d.worker);
      const cell = { row: id, column: date };
      if (id === "hours") return { ...cell, readOnly: true, text: `${num(hours(filled))} h` };
      const duty = day.find((d) => rowOf(d) === id);
      const leave = people.find((p) => p.id === id)?.leave?.includes(date);
      if (!duty)
        return leave
          ? { ...cell, readOnly: true, text: t.away, hatched: true }
          : { ...cell, readOnly: true, text: vacancies.rows.includes(id) ? "—" : t.off };
      const warn = gaps.find((g) => g.previous === duty || g.shift === duty);
      return {
        ...cell,
        state: { label: range(duty.start, duty.end), tone: "neutral" },
        text: duty.worker ? duty.label : `+ ${duty.label}`,
        warning: warn && c.rest(num(warn.rest)),
      };
    }),
  );
  return (
    <PlanningFrame
      page={page}
      label={label}
      icon={<CalendarDays />}
      state={<StatusBadge progress={published ? "complete" : "partial"}>{published ? t.live : t.draft}</StatusBadge>}
      detail={`${dayMonth(from)} – ${dayMonth(dates[6])} · ${t.staff}: ${num(people.length)}`}
      status={
        <>
          <GlyphButton
            label={words.confirm.undo}
            variant="ghost"
            disabled={!history.length || published}
            onClick={undo}
          >
            <UndoArrow />
          </GlyphButton>
          <ConfirmButton
            act={t.publish}
            title={`${t.publish} · ${dayMonth(from)}?`}
            description={`${t.open}: ${num(open.length)} · ${t.rest}: ${num(gaps.length)} · ${t.over}: ${num(over)}`}
            disabled={published || !plan.length}
            onConfirm={() =>
              confirmWrite(async () => {
                await onPublish(plan, plan.filter((d) => d.worker !== shifts.find((s) => s.id === d.id)?.worker));
                publish(true);
                setHistory([]);
                pick(undefined);
              })
            }
          />
        </>
      }
    >
      <div className="flex flex-col gap-4 @4xl:flex-row">
        <div className="min-w-0 flex-1 space-y-4 [&_button[aria-pressed=true]]:bg-brand-tint! [&_button[aria-pressed=true]]:text-brand-ink! [&_button[aria-pressed=true]]:ring-1! [&_button[aria-pressed=true]]:ring-brand!">
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-hairline p-3 @md:grid-cols-4">
            {[
              [t.planned, num(hours(assigned)), `/ ${num(hours(plan))} h`],
              [t.open, num(open.length), `· ${num(hours(open))} h`],
              [t.over, num(over), "h"],
              [t.rest, num(gaps.length), `< ${num(minimumRest)} h`],
            ].map(([title, value, unit], i) => (
              <div key={title}>
                <div className="text-xs text-ink-secondary">{title}</div>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-1 tabular-nums">
                  <span className="text-figure font-medium">{value}</span>
                  <span className="text-body text-ink-secondary">{unit}</span>
                </div>
                {!i && <Meter className="mt-1.5 h-1 w-full" value={hours(assigned)} max={hours(plan)} />}
                {i === 1 && (
                  <p className="mt-1 text-xs text-ink-secondary">{open.map((s) => weekday(s.date)).join(", ")}</p>
                )}
                {i === 2 && (
                  <p className="mt-1 text-xs text-ink-secondary">
                    {stats
                      .filter((p) => p.left < 0)
                      .map((p) => p.person.name)
                      .join(", ")}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="@2xl:hidden">
            <Select
              aria-label={label}
              value={mobileDay}
              onValueChange={(d) => {
                setDay(d);
                pick(undefined);
              }}
              options={dates.map((d) => ({ value: d, label: `${weekday(d)} · ${dayMonth(d)}` }))}
            />
            <CoverGrid
              label={label}
              columns={[{ id: mobileDay, date: mobileDay }]}
              rows={rows} rowHref={workerHref}
              cells={cells.map((cell) =>
                cell.row === "hours"
                  ? {
                      ...cell,
                      people: [
                        `${num(assigned.filter((s) => s.date === cell.column).length)}/${num(plan.filter((s) => s.date === cell.column).length)}`,
                      ],
                    }
                  : cell,
              )}
              selected={active && { row: rowOf(active), column: active.date }}
              onOpen={({ row, column }) => pick(plan.find((s) => s.date === column && rowOf(s) === row)?.id)}
            />
          </div>
          <CoverGrid
            className="hidden @2xl:block"
            label={label}
            columns={dates.map((date) => ({
              id: date,
              date,
              staffing: {
                filled: assigned.filter((s) => s.date === date).length,
                total: plan.filter((s) => s.date === date).length,
              },
            }))}
            rows={rows} rowHref={workerHref}
            cells={cells}
            selected={active && { row: rowOf(active), column: active.date }}
            onOpen={({ row, column }) => {
              const duty = plan.find((s) => s.date === column && rowOf(s) === row);
              if (duty) pick(duty.id);
            }}
          />
        </div>
        <aside className="space-y-3 rounded-xl bg-surface-sunken p-4 @4xl:w-64">
          {active ? (
            <>
              <div className="flex items-start justify-between gap-1">
                <div className="flex flex-wrap items-center gap-1">
                  <strong className="text-heading font-medium">
                    {active.worker ? c.replace(active.label) : c.fill(active.label)}
                  </strong>
                  <StatusBadge tone={active.worker ? "neutral" : "warning"}>
                    {active.worker ? t.planned : t.open}
                  </StatusBadge>
                </div>
                <GlyphButton size="sm" variant="ghost" label={words.confirm.cancel} onClick={() => pick(undefined)}>
                  <X />
                </GlyphButton>
              </div>
              <p className="text-xs text-ink-secondary">
                {dayMonth(active.date)} · {range(active.start, active.end)} · {num(active.end - active.start)} h
                {active.worker && ` · ${people.find((p) => p.id === active.worker)?.name}`}
              </p>
              {eligible.map(({ person, left, gaps, own }) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => assign(active, person.id)}
                  className="block min-h-11 w-full rounded-lg bg-card p-2 text-left hover:bg-fill-hover"
                >
                  <span className="flex items-center gap-2">
                    <Avatar size="xs" name={person.name} />
                    <span className="text-sm font-medium">{person.name}</span>
                    <span className="ml-auto text-xs text-ink-secondary">
                      {num(hours(own))}/{num(person.target)} h
                    </span>
                  </span>
                  <span className="block text-xs text-ink-secondary">
                    {left ? c.after(num(Math.abs(left)), left < 0) : c.target}
                    {gaps.map((g) => (
                      <span key={g.shift.id} className="block">
                        <span aria-hidden className="mr-1 inline-block size-2 rounded-full bg-warning-fill" />
                        {c.rest(num(g.rest))}
                      </span>
                    ))}
                  </span>
                </button>
              ))}
              {!eligible.length && <p>{words.work.planning.team.none}</p>}
              {stats
                .filter((s) => s.person.id !== active.worker && !eligible.some((p) => p.person.id === s.person.id))
                .map(({ person, own }) => (
                  <div key={person.id} className="rounded-lg border border-hairline p-2 text-xs text-ink-secondary">
                    <div className="flex items-center gap-2">
                      <Avatar size="xs" name={person.name} />
                      <span className="text-sm font-medium">{person.name}</span>
                      <span className="ml-auto">
                        {num(hours(own))}/{num(person.target)} h
                      </span>
                    </div>
                    <p className="mt-1">
                      {person.leave?.includes(active.date)
                        ? c.leave
                        : own
                            .filter((s) => s.date === active.date)
                            .map((s) => c.busy(s.label))
                            .join(" ") || c.overlap}
                    </p>
                  </div>
                ))}
              {active.worker && (
                <Button variant="outline" onClick={() => assign(active)}>
                  {t.clear}
                </Button>
              )}
            </>
          ) : (
            <>
              <h4 className="text-heading font-medium">
                {t.open} · {num(open.length)}
              </h4>
              {open.map((d) => {
                const best = choices(d)[0];
                return (
                  <button
                    type="button"
                    key={d.id}
                    className="block w-full rounded-xl border border-dashed border-dash p-2 text-left hover:bg-card"
                    onClick={() => {
                      setDay(d.date);
                      pick(d.id);
                    }}
                  >
                    {weekday(d.date)} · {d.label} · {range(d.start, d.end)} ＋
                    <span className="block text-xs text-ink-secondary">
                      {t.fit}: {best ? `${best.person.name} · ${num(best.left)} h` : "—"}
                    </span>
                  </button>
                );
              })}
            </>
          )}
          {!active && (
            <>
              <h4 className="pt-2 text-heading font-medium">{t.checks}</h4>
              {!gaps.length && !over && <p>{t.ok}</p>}
              {stats.map(({ person, left, gaps }) => (
                <div key={person.id} className="space-y-2 text-xs empty:hidden">
                  {left !== 0 && (
                    <p>
                      {person.name} · {left < 0 ? t.over : t.left}: {num(Math.abs(left))} h
                    </p>
                  )}
                  {gaps.map((g) => (
                    <button
                      type="button"
                      key={g.shift.id}
                      className="text-left hover:underline"
                      onClick={() => {
                        setDay(g.shift.date);
                        pick(g.shift.id);
                      }}
                    >
                      <span aria-hidden className="mr-1 inline-block size-2 rounded-full bg-warning-fill" />
                      {person.name} · {c.rest(num(g.rest))}
                      <br />
                      {weekday(g.previous.date)} {g.previous.label} → {weekday(g.shift.date)} {g.shift.label}
                    </button>
                  ))}
                </div>
              ))}
            </>
          )}
        </aside>
      </div>
    </PlanningFrame>
  );
}
