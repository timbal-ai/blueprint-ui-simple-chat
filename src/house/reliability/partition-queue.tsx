import { StatusBadge } from "@/house/state/status-badge";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ReliabilityBlock } from "./marks";
import { CalendarDays, Refresh } from "@/house/icons";
import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { dayMonthYear, num, today as todayOf } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import type { Period, PeriodBounds } from "@/house/time/period";
import { PeriodPicker } from "@/house/time/period-picker";
import { Checkbox } from "@/stacks/ui/checkbox";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";
import { partitions, planJobs, type InventoryDay } from "./repair";
import { Button } from "@/stacks/ui/button";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dayMonth, minutes, monthName, weekday } from "@/house/format";
import { Check, Clock, ClockHistory, X } from "@/house/icons";
import { cn } from "@/lib/utils";
import { Wash } from "./wash";
export type { InventoryDay } from "./repair";

export interface PartitionQueueProps {
  label: string;
  /** ISO calendar dates; provide the complete inventory of gaps within bounds. */
  missing: readonly string[];
  bounds: PeriodBounds;
  initial: Period;
  onQueue: (dates: string[]) => void | Promise<void>;
  className?: string;
  /** A bounded, consecutive window. Only explicit ready dates may be replaced. */
  inventory?: readonly InventoryDay[];
  note?: string;
  minutesPerJob?: number;
  onReset?: () => void;
}

export function PartitionQueue(props: PartitionQueueProps) {
  if (props.inventory) return <Inventory {...props} inventory={props.inventory} />;
  return <Gaps {...props} />;
}

function Gaps({ label, missing, bounds, initial, onQueue, className }: PartitionQueueProps) {
  const t = words.work.reliability.jobs;
  const [range, pick] = useState(initial);
  const [skip, exclude] = useState<string[]>([]);
  const gaps = partitions(missing, range);
  const jobs = gaps.filter((date) => !skip.includes(date));
  return (
    <ReliabilityBlock title={label} mark={<CalendarDays />} className={className}>
      <div>
        <PeriodPicker value={range} presets={[]} bounds={bounds} today={todayOf()} onChange={pick} />
      </div>
      {!gaps.length ? (
        <PanelEmpty>{t.none}</PanelEmpty>
      ) : (
        <ul className="divide-y divide-hairline">
          {gaps.map((date) => (
            <li key={date} className="flex min-h-11 items-center">
              <Checkbox
                className="w-full py-3"
                label={dayMonthYear(date)}
                checked={!skip.includes(date)}
                onCheckedChange={(checked) => exclude(checked ? skip.filter((day) => day !== date) : [...skip, date])}
              />
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span aria-live="polite">
          {t.count} · {num(jobs.length)}
        </span>
        <ConfirmButton
          disabled={!jobs.length}
          act={t.queue}
          title={t.ask(num(jobs.length), label)}
          onConfirm={() => commit(() => onQueue(jobs))}
        >
          <p className="text-body">{jobs.map(dayMonthYear).join(" · ")}</p>
        </ConfirmButton>
      </div>
    </ReliabilityBlock>
  );
}

function Inventory({
  label,
  bounds,
  initial,
  inventory,
  note,
  minutesPerJob,
  onQueue,
  onReset,
  className,
}: PartitionQueueProps & { inventory: readonly InventoryDay[] }) {
  const { jobs: t, planner: p, days } = words.work.reliability;
  const [range, pick] = useState(initial);
  const [anchor, start] = useState<string>();
  const [skip, exclude] = useState<string[]>([]);
  const [submitted, sent] = useState<string[]>([]);
  const result = words.work.reliability.result;
  const [only, filter] = useState(false);
  const inventoryDays = planJobs(inventory, { from: bounds.min, to: bounds.max }, false, []).days;
  const { jobs, days: span, complete, gaps, candidates, rows } = planJobs(inventoryDays, range, only, skip);
  const rewrites = complete.filter((day) => jobs.includes(day.date));
  function select(date: string) {
    sent([]);
    if (!anchor) {
      start(date);
      pick({ from: date, to: date });
    } else {
      pick(date < anchor ? { from: date, to: anchor } : { from: anchor, to: date });
      start(undefined);
    }
    exclude([]);
  }
  function reset() {
    pick(initial);
    start(undefined);
    exclude([]);
    filter(false);
    sent([]);
    onReset?.();
  }
  return (
    <ReliabilityBlock
      title={label}
      mark={<CalendarDays />}
      line={note}
      state={
        <StatusBadge tone={submitted.length ? "info" : gaps.length ? "warning" : "success"}>
          {submitted.length ? `${p.queued} · ${num(submitted.length)}` : `${p.gaps} · ${num(gaps.length)}`}
        </StatusBadge>
      }
      className={className}
    >
      <p aria-live="polite" className="flex flex-wrap items-baseline gap-2 text-ink-secondary">
        <span className="text-2xl font-medium tabular-nums text-ink">{num(submitted.length || jobs.length)}</span>
        {submitted.length ? p.queued : p.preview}
        {!!minutesPerJob && !!(submitted.length || jobs.length) && ` · ${minutes((submitted.length || jobs.length) * minutesPerJob)}`}
      </p>
      <div className="grid items-start gap-4 @3xl:grid-cols-2">
        <section className="@container/calendar min-w-0 rounded-xl bg-surface-sunken p-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-heading font-medium">{monthName(range.from)}</h3>
            <span className="text-xs text-ink-secondary">
              {anchor ? p.start : `${dayMonth(range.from)} – ${dayMonth(range.to)} · ${num(span.length)}`}
            </span>
          </div>
          <div className="mb-1 hidden grid-cols-7 gap-1 text-center text-xs text-ink-secondary @sm/calendar:grid">
            {inventoryDays.slice(0, 7).map((day) => (
              <span key={day.date}>{weekday(day.date)}</span>
            ))}
          </div>
          <div
            className="grid grid-cols-4 gap-1 @sm/calendar:grid-cols-7"
            onKeyDown={(event) => {
              const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
              const idx = buttons.indexOf(event.target as HTMLButtonElement);
              const stride = buttons.findIndex((btn) => btn.offsetTop !== buttons[0].offsetTop);
              const delta = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -stride, ArrowDown: stride } as Record<string, number>)[
                event.key
              ];
              if (event.key === "Escape") {
                start(undefined);
                pick(initial);
                exclude([]);
              }
              if (delta !== undefined) {
                event.preventDefault();
                buttons[idx + delta]?.focus();
              }
            }}
          >
            {inventoryDays.map(({ date, state }) => {
              const active = date >= range.from && date <= range.to;
              const Icon = state === "ready" ? Check : state === "loading" ? Clock : ClockHistory;
              return (
                <button
                  key={date}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${dayMonthYear(date)} · ${p[state]}`}
                  onClick={() => select(date)}
                  className={cn(
                    "flex min-h-14 min-w-0 flex-col justify-center gap-1 rounded-lg border p-1.5 text-left text-xs outline-none hover:bg-fill focus-visible:shadow-(--shadow-focus)",
                    active ? "border-brand bg-card" : "border-transparent bg-card",
                    active && "reliability-date",
                  )}
                >
                  <span className="flex w-full items-center justify-between @sm/calendar:flex-col @sm/calendar:items-start @sm/calendar:gap-1">
                    <span className="@sm/calendar:hidden">{weekday(date).slice(0, 2)}</span>
                    {num(Number(date.slice(-2)))}
                    {skip.includes(date) ? (
                      <X className="size-3.5" />
                    ) : state === "gaps" ? (
                      <i className="size-3 rounded-full border border-dashed border-ink-secondary" />
                    ) : (
                      <Icon className={cn("size-3.5", state === "queued" && "text-brand")} />
                    )}
                  </span>
                  <span className="hidden text-ink-secondary @2xl/calendar:inline">{p[state]}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs">
            <span>
              {p.ready} · {num(complete.length)} / {num(span.length)}
            </span>
            {num(rows)} {days.rows}
          </div>
          <div className="relative mt-2 h-1.5 rounded-sm bg-fill">
            <span className="absolute inset-y-0 left-0 text-ink" style={{ width: `${(100 * complete.length) / (span.length || 1)}%` }}>
              <Wash />
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-secondary @2xl/calendar:hidden">
            <span className="flex items-center gap-1">
              <Check className="size-3.5" />
              {p.ready}
            </span>
            <span className="flex items-center gap-1">
              <i className="size-3 rounded-full border border-dashed border-ink-secondary" />
              {p.gaps}
            </span>
            <span className="flex items-center gap-1">
              <ClockHistory className="size-3.5 text-brand" />
              {p.queued}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" />
              {p.loading}
            </span>
          </div>
        </section>
        <section className="min-w-0 rounded-xl bg-surface-sunken p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-heading font-medium">{p.preview}</h3>
            <SegmentedControl
              size="sm"
              aria-label={p.preview}
              value={only ? "gaps" : "all"}
              onValueChange={(value) => {
                sent([]);
                filter(value === "gaps");
              }}
              options={[
                { value: "all", label: p.all },
                { value: "gaps", label: p.gaps },
              ]}
            />
          </div>
          {!!submitted.length && (
            <p role="status" className="mt-4 text-ink-secondary">
              {p.queued} · {submitted.map(dayMonth).join(", ")} {minutesPerJob && ` · ${minutes(submitted.length * minutesPerJob)}`}
            </p>
          )}
          {!jobs.length ? (
            !submitted.length && !skip.length && <PanelEmpty>{result.pending}</PanelEmpty>
          ) : (
            <ol className="mt-2 space-y-1.5">
              {candidates
                .filter((day) => jobs.includes(day.date))
                .map(({ date, state }) => {
                  const index = jobs.indexOf(date);
                  return (
                    <li key={date} className="flex flex-wrap items-center gap-2 rounded-lg bg-card p-2">
                      <span className="w-12 text-xs text-ink-secondary">
                        {p.job} {num(index + 1)}
                      </span>
                      <div className="min-w-0 flex-1 text-xs">
                        <span className="text-sm font-medium tabular-nums">{date}</span>
                        <p className="text-ink-secondary">{state === "ready" ? p.rewrite : p.fill}</p>
                      </div>
                      <GlyphButton label={`${p.exclude} ${dayMonth(date)}`} onClick={() => exclude([...skip, date])}>
                        <X aria-hidden className="size-4" />
                      </GlyphButton>
                    </li>
                  );
                })}
            </ol>
          )}
          {!!skip.length && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
              <span className="text-xs text-ink-secondary">{result.excluded}</span>
              {skip.map((date) => (
                <Button
                  variant="outline"
                  size="xs"
                  key={date}
                  aria-label={`${p.include} ${dayMonth(date)}`}
                  onClick={() => {
                    sent([]);
                    exclude(skip.filter((d) => d !== date));
                  }}
                >
                  {p.include} {dayMonth(date)}
                </Button>
              ))}
            </div>
          )}
        </section>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
        <span aria-live="polite" className="min-w-0 grow basis-64 text-xs text-ink-secondary">
          {jobs.map(dayMonth).join(", ")}{" "}
          {jobs.length > 0 && minutesPerJob && ` · ${p.serial} · ${minutes(jobs.length * minutesPerJob)}`}
        </span>
        <GlyphButton label={p.reset} onClick={reset}>
          <Refresh aria-hidden className="size-4" />
        </GlyphButton>
        <ConfirmButton
          disabled={!jobs.length}
          act={`${t.queue} · ${num(jobs.length)}`}
          title={t.ask(num(jobs.length), label)}
          onConfirm={async () => {
            await commit(() => onQueue(jobs));
            sent(jobs);
            start(undefined);
          }}
        >
          <p>{jobs.map(dayMonthYear).join(" · ")}</p>
          {!!rewrites.length && (
            <p className="mt-2 font-medium">
              {p.rewrite} · {rewrites.map((day) => dayMonth(day.date)).join(", ")}
            </p>
          )}
        </ConfirmButton>
      </div>
    </ReliabilityBlock>
  );
}
