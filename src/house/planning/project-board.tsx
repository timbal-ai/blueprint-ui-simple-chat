import { Meter } from "@/house/figures/marks";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { RecordLink } from "@/lib/record-link";
import { Fragment, useRef, useState } from "react";
import { Check, ArrowLeft, ArrowRight, Calendar } from "@/house/icons";
import { GlyphButton } from "@/house/controls/glyph-button";
import { StatusBadge } from "@/house/state/status-badge";
import { save } from "@/house/confirm/save";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { addDays, dayMonth, daysBetween, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Avatar } from "@/stacks/ui/avatar";
import { cn } from "@/lib/utils";
import { PlanningFrame } from "./planning-frame";
import { durationOf, finish, projectFacts, reschedule } from "./project-plan";
import type { ProjectTimelineProps, ProjectStep, ProjectFilters } from "./project-timeline";
import { monday } from "./schedule";

export function ProjectBoard({
  label,
  rowHref, page, filters, onFiltersChange,
  steps: source,
  now,
  className,
  onChange,
}: Required<Pick<ProjectTimelineProps, "onChange">> & ProjectTimelineProps) {
  const { project: t, detail: d, tasks, calendar: c } = words.work.planning;
  const [preview, show] = useState<ProjectStep[] | null>(null);
  const steps = preview ?? source;
  const [{ picked, group = "", zoom = "month" }, update] = useBlockFilters<ProjectFilters>({}, filters, onFiltersChange);
  const [busy, lock] = useState(false);
  const drag = useRef<number | null>(null);
  const today = now.slice(0, 10),
    facts = projectFacts(steps, today);
  const groups = [...new Set(steps.map((s) => s.group ?? t.work))];
  const visible = groups
    .filter((g) => !group || g === group)
    .flatMap((g) => steps.filter((s) => (s.group ?? t.work) === g));
  const active =
    facts.find((f) => f.step.id === picked && visible.includes(f.step)) ??
    facts.find((f) => f.late && visible.includes(f.step)) ??
    facts.find((f) => visible.includes(f.step));
  if (!active) return <p>{t.empty}</p>;
  const task = active.step,
    launch = steps.map(finish).sort().at(-1)!;
  const start = monday(steps.map((s) => s.start).sort()[0]);
  const from =
    zoom === "week"
      ? monday(source.find((s) => s.id === task.id)!.start)
      : monday(source.map((s) => s.start).sort()[0]);
  const days = zoom === "week" ? 7 : Math.ceil((daysBetween(from, source.map(finish).sort().at(-1)!) + 2) / 7) * 7;
  const bands = groups
    .map((g) => {
      const items = visible.filter((s) => (s.group ?? t.work) === g);
      return { g, items, start: items.map((s) => s.start).sort()[0], end: items.map(finish).sort().at(-1)! };
    })
    .filter((b) => b.items.length);
  const row = (i: number) => i + 1 + bands.findIndex((b) => b.items.includes(visible[i]));
  const x = (date: string) => (100 * daysBetween(from, date)) / days;
  const work = facts.filter((f) => f.step.end);
  const tight = work.filter((f) => f.progress < 100).sort((a, b) => a.slack - b.slack);
  const complete = Math.round(
    work.reduce((n, f) => n + f.progress * durationOf(f.step), 0) /
      Math.max(
        1,
        work.reduce((n, f) => n + durationOf(f.step), 0),
      ),
  );
  const late = work.filter((f) => f.late);
  function select(s: ProjectStep) {
    update({ picked: s.id, group: visible.includes(s) ? group : "" });
  }
  async function move(s: ProjectStep, delta: number, translate = false) {
    const next = reschedule(source, s.id, delta, translate);
    if (!next || !delta || busy) return;
    lock(true);
    const index = source.findIndex((step) => step.id === s.id);
    await save({ send: async () => onChange(next, next[index]), undo: async () => onChange(source, source[index]), done: tasks.saved });
    lock(false);
  }
  const links = (title: string, items: ProjectStep[]) =>
    !!items.length && (
      <div className="flex flex-wrap items-center gap-x-1">
        <p className="w-18 text-ink-secondary">{title}</p>
        {items.map((s) => (
          <button type="button" key={s.id} className="mr-2 min-h-8 hover:underline" onClick={() => select(s)}>
            {s.label} ↗
          </button>
        ))}
      </div>
    );
  return (
    <PlanningFrame page={page}
      label={label}
      className={className}
      icon={<Calendar />}
      state={
        <span className="flex -space-x-2">
          {[...new Set(steps.map((s) => s.owner))].map((owner) => (
            <Avatar key={owner} name={owner} size="xs" />
          ))}
        </span>
      }
      detail={
        <span>
          {dayMonth(start)} – {dayMonth(launch)} · {tasks.tasks}: {num(work.length)} · {t.milestone}:{" "}
          {num(steps.length - work.length)}
        </span>
      }
      status={
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-sunken p-1 text-ink-secondary [&>div]:rounded-lg [&>div]:bg-card [&>div]:p-2 @xl:[&>div]:min-w-32">
          <div>
            {d.launch}
            <p className="text-figure font-medium text-ink tabular-nums">{dayMonth(launch)}</p>
            {d.slack} · {num(tight[0]?.slack ?? 0)}
          </div>
          <div>
            {d.progress}
            <p className="text-figure font-medium text-ink tabular-nums">
              {num(complete)}
              <span className="text-body font-normal text-ink-secondary">%</span>
            </p>
            <Meter className="mt-1.5 h-1 w-full" value={complete} max={100} />
          </div>
          <div>
            {d.late}
            <p className="text-figure font-medium text-ink tabular-nums">{num(late.length)}</p>
            {late[0]?.step.label}
          </div>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        {["", ...groups].map((g) => (
          <Button
            key={g}
            size="sm"
            aria-pressed={group === g}
            variant="outline"
            className="aria-pressed:bg-brand-tint aria-pressed:text-brand-ink"
            onClick={() => update({ group: g })}
          >
            {g || d.all} · {num(steps.filter((s) => !g || (s.group ?? t.work) === g).length)}
          </Button>
        ))}
        <SegmentedControl
          className="ml-auto"
          aria-label={label}
          value={zoom}
          options={[
            { value: "week", label: d.week },
            { value: "month", label: d.month },
          ]}
          onValueChange={(zoom) => update({ zoom })}
        />
      </div>
      <div className="flex flex-col gap-4 @3xl:flex-row">
        <div className="min-w-0 flex-1">
          <div className="ml-28 flex justify-between text-xs text-ink-secondary @md:hidden">
            <span>{dayMonth(from)}</span>
            <span>{dayMonth(addDays(from, days - 1))}</span>
          </div>
          <div className="ml-28 hidden text-xs text-ink-secondary @md:flex @xl:ml-44">
            {Array.from({ length: zoom === "week" ? 7 : days / 7 }, (_, i) => (
              <span className="min-w-0 flex-1 text-center" key={i}>
                {dayMonth(addDays(from, i * (zoom === "week" ? 1 : 7)))}
              </span>
            ))}
          </div>
          <div className="relative mt-3">
            <div className="pointer-events-none absolute inset-y-0 right-0 left-28 flex overflow-hidden @xl:left-44">
              {Array.from({ length: zoom === "week" ? 7 : days / 7 }, (_, i) => (
                <span className="flex-1 border-l border-hairline" key={i} />
              ))}
              <div className="absolute inset-y-0 border-l border-ink-secondary" style={{ left: `${x(today)}%` }}>
                <span className="rounded-full bg-ink px-1 text-xs text-card">{words.time.today}</span>
              </div>
              <svg
                aria-hidden
                className="absolute inset-0 size-full text-ink-tertiary"
                viewBox={`0 0 100 ${(visible.length + bands.length) * 44}`}
                preserveAspectRatio="none"
              >
                {visible.flatMap((s, i) =>
                  s.after?.map((k) => {
                    const j = visible.findIndex((v) => v.id === k);
                    if (j < 0) return null;
                    const a = x(addDays(finish(visible[j]), 1)),
                      b = x(s.start),
                      y = row(j) * 44 + 22,
                      z = row(i) * 44 + 22;
                    return (
                      <path
                        key={`${k}-${s.id}`}
                        d={`M${a} ${y} H${a + 1} V${z} H${b}`}
                        stroke="currentColor"
                        vectorEffect="non-scaling-stroke"
                        fill="none"
                      />
                    );
                  }),
                )}
              </svg>
            </div>
            {visible.map((s) => {
              const band = bands.find((b) => b.items[0] === s);
              const left = x(s.start),
                width = (durationOf(s) * 100) / days;
              return (
                <Fragment key={s.id}>
                  {band && (
                    <div className="flex h-11 items-center text-xs font-medium">
                      <span className="w-28 shrink-0 @xl:w-44">
                        {band.g} · {num(band.items.length)}
                      </span>
                      <div className="relative h-1 flex-1 overflow-hidden">
                        <span
                          className="absolute h-full rounded-full bg-ink-tertiary"
                          style={{ left: `${x(band.start)}%`, width: `${x(addDays(band.end, 1)) - x(band.start)}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div key={s.id} className="flex h-11 items-center text-xs">
                    {rowHref ? (
                      <RecordLink to={rowHref(s)} className="flex h-11 w-28 shrink-0 items-center gap-1 text-left hover:underline @xl:w-44">
                        {s.end ? <Avatar size="xs" name={s.owner} /> : "◇"}
                        <span className="text-body font-medium">{s.label}</span>
                      </RecordLink>
                    ) : <button
                      type="button"
                      aria-pressed={s === task}
                      className="flex h-11 w-28 shrink-0 items-center gap-1 text-left hover:underline aria-pressed:text-brand-ink @xl:w-44"
                      onClick={() => select(s)}
                    >
                      {s.end ? <Avatar size="xs" name={s.owner} /> : "◇"}
                      <span className="text-body font-medium">{s.label}</span>
                    </button>}
                    <div className="relative h-11 flex-1 overflow-hidden">
                      <button
                        type="button"
                        aria-label={`${s.label} · ${dayMonth(s.start)}`}
                        aria-pressed={s === task}
                        style={{ left: `${left}%`, width: `${width}%` }}
                        className={cn(
                          "absolute inset-y-0 grid touch-pan-y place-items-center before:absolute before:inset-y-0 before:left-1/2 before:w-11 before:-translate-x-1/2",
                          s.end && s.progress !== 100 && "cursor-ew-resize",
                        )}
                        onClick={() => select(s)}
                        onPointerDown={(e) => {
                          if (busy || !s.end || s.progress === 100 || e.button !== 0) return;
                          select(s);
                          drag.current = e.clientX;
                          e.currentTarget.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => {
                          if (drag.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
                          const delta = Math.round(
                            ((e.clientX - drag.current) * days) / e.currentTarget.parentElement!.clientWidth,
                          );
                          show(delta ? reschedule(source, s.id, delta, true) : null);
                        }}
                        onPointerCancel={() => {
                          drag.current = null;
                          show(null);
                        }}
                        onPointerUp={(e) => {
                          if (drag.current !== null) {
                            const delta = Math.round(
                              ((e.clientX - drag.current) * days) / e.currentTarget.parentElement!.clientWidth,
                            );
                            drag.current = null;
                            show(null);
                            select(s);
                            void move(s, delta, true);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                            e.preventDefault();
                            select(s);
                            void move(s, e.key === "ArrowRight" ? 1 : -1, true);
                          }
                        }}
                      >
                        {s.end ? (
                          <span
                            className={cn(
                              "relative block h-4 w-full overflow-hidden rounded-full bg-fill",
                              s === task && "inset-ring inset-ring-brand",
                            )}
                          >
                            <span
                              className="absolute inset-y-0 left-0 rounded-full bg-ink-secondary"
                              style={{ width: `${s.progress ?? 0}%` }}
                            />
                            {s.progress === 100 && (
                              <Check aria-hidden className="absolute top-0.5 right-1 size-3 text-card" />
                            )}
                          </span>
                        ) : (
                          "◆"
                        )}
                      </button>
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
        <aside className={cn("space-y-3 rounded-xl bg-surface-sunken p-4 text-xs @3xl:w-68", rowHref && "@max-3xl:hidden")}>
          <p className="flex flex-wrap items-center justify-between gap-1 text-ink-secondary">
            {task.group} · {task.end ? t.task : t.milestone}
            <StatusBadge tone={active.late ? "warning" : "neutral"}>
              {active.late ? d.late : active.progress === 100 ? d.progress : c.track}
            </StatusBadge>
          </p>
          <h4 className="text-heading font-medium">{rowHref ? <RecordLink to={rowHref(task)} className="hover:underline">{task.label}</RecordLink> : task.label}</h4>
          <div className="flex flex-wrap items-center gap-2">
            <Avatar name={task.owner} size="xs" />
            <span className="text-sm font-medium">{task.owner}</span>
            <span className="ml-auto text-ink-secondary">
              {dayMonth(task.start)} – {dayMonth(finish(task))}
            </span>
          </div>
          <div>
            {d.progress} {num(active.progress)}% · {d.target} {num(active.expected)}%
            <div className="relative">
              <Meter className="mt-1.5 h-1 w-full" value={active.progress} max={100} />
              <span className="absolute -top-1 h-3 w-px bg-ink" style={{ left: `${active.expected}%` }} />
            </div>
          </div>
          <p>
            {d.slack} · {num(active.slack)}
          </p>
          {links(
            c.waits,
            steps.filter((s) => task.after?.includes(s.id)),
          )}
          {links(
            c.opens,
            steps.filter((s) => s.after?.includes(task.id)),
          )}
          {task.end && active.progress < 100 && (
            <>
              {active.delay > 0 && (
                <div className="space-y-2 rounded-xl bg-card p-3">
                  <p>{c.pace(dayMonth(addDays(task.end, active.delay)), num(active.delay))}</p>
                  <Button size="sm" disabled={busy} onClick={() => move(task, active.delay)}>
                    {d.apply}
                  </Button>
                </div>
              )}
              <div className="flex items-center gap-2">
                {d.move}
                {[-1, 1].map((n) => (
                  <GlyphButton
                    key={n}
                    label={`${d.move} · ${n < 0 ? "−1" : "+1"} d`}
                    disabled={busy || durationOf(task) + n < 1}
                    onClick={() => move(task, n)}
                  >
                    {n < 0 ? <ArrowLeft /> : <ArrowRight />}
                  </GlyphButton>
                ))}
              </div>
            </>
          )}
          <div className="border-t border-hairline pt-3">
            {d.priority}
            {tight.slice(0, 4).map((f) => (
              <button
                type="button"
                key={f.step.id}
                aria-pressed={f === active}
                onClick={() => select(f.step)}
                className="flex min-h-8 w-full items-center justify-between rounded-lg px-2 text-left hover:bg-card aria-pressed:inset-ring aria-pressed:inset-ring-brand"
              >
                {f.step.label}
                <span>{num(f.slack)} d</span>
              </button>
            ))}
          </div>
          <p className="text-ink-secondary">{c.drag}</p>
        </aside>
      </div>
    </PlanningFrame>
  );
}
