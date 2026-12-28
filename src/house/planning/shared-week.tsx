import { Meter } from "@/house/figures/marks";
import { RecordLink } from "@/lib/record-link";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { addDays, dayMonth, minutes, num, weekday } from "@/house/format";
import { words } from "@/house/locale";
import { StatusBadge } from "@/house/state/status-badge";
import { Video, X, CalendarDays } from "@/house/icons";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { Switch } from "@/stacks/ui/switch";
import { cn } from "@/lib/utils";
import { confirmWrite } from "./capacity";
import { PlanningFrame } from "./planning-frame";
import { commonWindows } from "./schedule";

export interface TeamMeeting {
  date: string;
  from: number;
  to: number;
  title: string;
  venue?: string;
  people: string[];
}
export interface WeekFilters { date: string; hidden: string[]; person: string; duration: number; protect: boolean }
export interface SharedWeekProps {
  /** Each member name opens their page. */
  rowHref?: (row: SharedWeekProps["members"][number]) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open the meeting editor with the chosen time and attendees. */
  onNew?: (meeting: TeamMeeting) => void;
  /** Keep the day, members and availability preferences in the address. */
  filters?: WeekFilters;
  /** Receive the updated view for Back. */
  onFiltersChange?: (next: WeekFilters) => void;
  label: string;
  from: string;
  zone: string;
  now?: { date: string; minute: number };
  /** Minutes since midnight in the displayed zone, within a single day. */
  start: number;
  end: number;
  members: readonly { id: string; name: string; role?: string }[];
  venue?: string;
  events: readonly (TeamMeeting & { kind: "meeting" | "focus" | "away" })[];
  onMeet: (meeting: TeamMeeting) => void | Promise<void>;
}
const stamp = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const span = (a: number, b: number) => `${stamp(a)}–${stamp(b)}`;
export function SharedWeek({ rowHref, page, filters, onFiltersChange, onNew, label, from, zone, now, start, end, members, events, onMeet, venue }: SharedWeekProps) {
  const { team: t, detail: d } = words.work.planning;
  const [{ hidden, protect, duration, date, person }, update] = useBlockFilters<WeekFilters>(
    { hidden: [], protect: true, duration: 30, date: from, person: "" }, filters, onFiltersChange,
  );
  const [filter, toggle] = useState(false);
  const [draft, edit] = useState<number>(),
    [title, write] = useState("");
  const shown = members.filter((m) => !hidden.includes(m.id));
  const current = shown.find((m) => m.id === person) ?? shown[0];
  const week = Array.from({ length: 5 }, (_, i) => {
    const day = addDays(from, i);
    const tasks = events.filter((e) => e.date === day && shown.some((m) => e.people.includes(m.id)));
    const free = shown.length
      ? commonWindows(
          start,
          end,
          tasks.filter((e) => protect || e.kind !== "focus"),
          duration,
        )
      : [];
    return { day, tasks, free };
  });
  const active = week.find((w) => w.day === date) ?? week[0];
  const windows = week.flatMap((w) => w.free.map((f) => ({ ...f, day: w.day })));
  const valid = active.free.find((f) => draft !== undefined && draft >= f.from && draft + duration <= f.to);
  const selected = valid && draft !== undefined;
  const total = (kind: "meeting" | "focus") =>
    week
      .flatMap((w) => w.tasks)
      .filter((e) => e.kind === kind)
      .reduce((n, e) => n + (e.to - e.from) * shown.filter((m) => e.people.includes(m.id)).length, 0);
  const position = (a: number, b: number) => ({
    top: `${((a - start) / (end - start)) * 100}%`,
    height: `${((b - a) / (end - start)) * 100}%`,
  });
  const begin = (day: string, n?: number) => {
    if (onNew && n !== undefined) {
      onNew({ date: day, from: n, to: n + duration, people: shown.map((m) => m.id), title: "", venue });
      return;
    }
    update({ date: day });
    edit(n);
  };
  return (
    <PlanningFrame
      page={page}
      label={label}
      icon={<CalendarDays />}
      detail={`${dayMonth(from)} – ${dayMonth(week[4].day)} · ${zone}`}
      status={
        <>
          {shown.map((m) => (
            <Avatar key={m.id} name={m.name} size="xs" />
          ))}
          <Button size="sm" variant="outline" aria-expanded={filter} onClick={() => toggle(!filter)}>
            {t.people}
          </Button>
        </>
      }
    >
      {filter && (
        <div className="flex flex-wrap gap-4">
          {members.map((m) => (
            <Checkbox
              key={m.id}
              label={m.name}
              checked={shown.includes(m)}
              onCheckedChange={(v) => {
                update({ hidden: v ? hidden.filter((id) => id !== m.id) : [...hidden, m.id] });
                edit(undefined);
              }}
            />
          ))}
        </div>
      )}
      <div className="flex flex-col gap-4 @3xl:flex-row">
        <div className="min-w-0 flex-1 space-y-4">
          <div className="grid grid-cols-5 gap-1">
            {week.map((w) => (
              <button
                key={w.day}
                type="button"
                aria-pressed={w === active}
                onClick={() => begin(w.day)}
                className="rounded-xl bg-surface-sunken p-2 text-left text-xs hover:bg-fill-hover aria-pressed:bg-brand-tint aria-pressed:text-brand-ink"
              >
                {weekday(w.day)}{" "}
                <span className="block text-heading font-medium tabular-nums @md:inline">{num(+w.day.slice(-2))}</span>
                <span className="mt-1 block text-ink-secondary">
                  {num(w.free.length)} {t.free}
                </span>
                <Meter className="mt-1.5 h-1 w-full" value={w.free.reduce((n, f) => n + f.to - f.from, 0)} max={end - start} />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              aria-label={d.free}
              options={[30, 45, 60].map((n) => ({ value: String(n), label: minutes(n) }))}
              value={String(duration)}
              onValueChange={(s) => {
                update({ duration: +s });
                edit(undefined);
              }}
            />
            <Switch
              checked={protect}
              label={d.protect}
              onCheckedChange={(v) => {
                update({ protect: v });
                edit(undefined);
              }}
            />
          </div>
          <p className="text-body text-ink-secondary">
            <span className="text-heading font-medium text-ink">{dayMonth(active.day)}</span> · {d.free}:{" "}
            {num(active.free.length)}
          </p>
          {!shown.length ? (
            <p>{t.empty}</p>
          ) : (
            <>
              {shown.length > 1 && (
                <div className="@md:hidden">
                  <Select
                    aria-label={t.people}
                    value={current.id}
                    options={shown.map((m) => ({ value: m.id, label: m.name }))}
                    onValueChange={(person) => update({ person })}
                  />
                </div>
              )}
              <div
                className="ml-11 grid gap-1 @max-md:grid-cols-1!"
                style={{ gridTemplateColumns: `repeat(${shown.length},minmax(0,1fr))` }}
              >
                {shown.map((m) => {
                  const used = active.tasks
                    .filter((e) => e.people.includes(m.id))
                    .reduce((n, e) => n + e.to - e.from, 0);
                  return (
                    <div key={m.id} className={cn("text-xs", m !== current && "@max-md:hidden")}>
                      <div className="flex flex-wrap items-center gap-1">
                        <Avatar size="xs" name={m.name} />
                        <span className="text-sm font-medium">{rowHref ? <RecordLink to={rowHref(m)} className="hover:underline">{m.name.split(" ")[0]}</RecordLink> : m.name.split(" ")[0]}</span>
                      </div>
                      <span className="text-ink-secondary">{minutes(used)}</span>
                      <Meter className="mt-1.5 h-1 w-full" value={used} max={end - start} />
                    </div>
                  );
                })}
              </div>
              <div
                className="relative ml-11 grid h-104 text-xs @max-md:grid-cols-1! max-sm:h-192"
                style={{ gridTemplateColumns: `repeat(${shown.length},minmax(0,1fr))` }}
              >
                {Array.from({ length: Math.floor((end - start) / 60) + 1 }, (_, i) => (
                  <div
                    key={i}
                    className="pointer-events-none absolute inset-x-0 border-t border-hairline"
                    style={{ top: `${(i * 6000) / (end - start)}%` }}
                  >
                    <span className="absolute -left-11 -translate-y-1/2 text-ink-secondary">
                      {stamp(start + i * 60)}
                    </span>
                  </div>
                ))}
                {shown.map((m) => (
                  <div
                    key={m.id}
                    className={cn("relative border-l border-hairline", m !== current && "@max-md:hidden")}
                  >
                    {active.tasks
                      .filter((e) => e.people.includes(m.id))
                      .map((e, i) => (
                        <div
                          key={i}
                          style={position(e.from, e.to)}
                          className={cn(
                            "absolute inset-x-0.5 overflow-hidden rounded-lg px-1 py-0.5 wrap-anywhere",
                            e.kind === "meeting"
                              ? "bg-fill"
                              : e.kind === "away"
                                ? "border border-dashed border-dash"
                                : "border border-hairline",
                            !protect && e.kind === "focus" && "opacity-40",
                          )}
                        >
                          {e.title}
                          <p className={cn("text-ink-secondary", e.to - e.from < 45 && "sr-only")}>
                            {span(e.from, e.to)}
                          </p>
                        </div>
                      ))}
                  </div>
                ))}
                {active.free.map((f) => (
                  <button
                    key={f.from}
                    type="button"
                    style={position(f.from, f.to)}
                    onClick={() => onNew ? begin(active.day, valid === f && draft !== undefined ? draft : f.from) : edit(f.from)}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                      event.preventDefault();
                      const current = valid === f && draft !== undefined ? draft : f.from;
                      edit(
                        Math.max(f.from, Math.min(f.to - duration, current + (event.key === "ArrowDown" ? 15 : -15))),
                      );
                    }}
                    className="absolute inset-x-0 rounded-lg border border-dashed border-dash bg-card text-left hover:bg-brand-tint"
                  >
                    {selected && valid === f ? (
                      <span
                        className="absolute inset-x-0 rounded-lg border border-brand bg-brand-tint text-brand-ink"
                        style={{
                          top: `${(100 * (draft - f.from)) / (f.to - f.from)}%`,
                          height: `${(100 * duration) / (f.to - f.from)}%`,
                        }}
                      >
                        {span(draft, draft + duration)} · {num(shown.length)}
                      </span>
                    ) : (
                      <>
                        {t.free} · {span(f.from, f.to)} · {minutes(f.to - f.from)}
                      </>
                    )}
                  </button>
                ))}
                {now?.date === date && now.minute >= start && now.minute < end && (
                  <span
                    className="pointer-events-none absolute inset-x-0 h-px bg-ink"
                    style={{ top: position(now.minute, end).top }}
                  />
                )}
              </div>
            </>
          )}
        </div>
        <aside
          className={cn(
            "flex flex-col gap-3 rounded-xl bg-surface-sunken p-4 @3xl:w-64",
            selected && "@max-3xl:order-first",
          )}
        >
          {selected && !onNew ? (
            <>
              <h4 className="flex items-center gap-2">
                <span className="text-heading font-medium">{t.meeting}</span>
                <StatusBadge>{words.work.planning.rota.draft}</StatusBadge>
                <GlyphButton
                  label={words.confirm.cancel}
                  className="ml-auto"
                  variant="ghost"
                  onClick={() => edit(undefined)}
                >
                  <X />
                </GlyphButton>
              </h4>
              <div className="rounded-lg bg-card p-3">
                <p className="text-body text-ink-secondary">
                  {dayMonth(date)}{" "}
                  <span className="block text-figure font-medium text-ink tabular-nums">
                    {span(draft, draft + duration)}
                  </span>
                </p>
                <p className="text-xs text-ink-secondary">
                  {minutes(duration)} · {t.free}: {num(shown.length)}
                </p>
              </div>
              <Input label={d.title} value={title} onValueChange={write} />
              <Select
                aria-label={words.work.planning.loop.start}
                value={String(draft)}
                onValueChange={(v) => edit(+v)}
                options={Array.from({ length: Math.floor((valid.to - duration - valid.from) / 15) + 1 }, (_, i) => ({
                  value: String(valid.from + i * 15),
                  label: stamp(valid.from + i * 15),
                }))}
              />
              <h4 className="text-heading font-medium">{d.people}</h4>
              {shown.map((m) => (
                <div className="flex items-center gap-2 text-xs" key={m.id}>
                  <Avatar name={m.name} size="xs" />
                  <span className="text-sm font-medium">{m.name}</span>
                  {m.role && ` · ${m.role}`}
                  <span className="ml-auto text-ink-secondary">{t.free}</span>
                </div>
              ))}
              <div className="flex flex-wrap gap-1">
                {windows
                  .filter((w) => w.day !== date || w.from !== valid.from)
                  .slice(0, 3)
                  .map((w) => (
                    <button
                      key={w.day + w.from}
                      type="button"
                      className="rounded-lg bg-card p-2 text-xs hover:bg-fill-hover"
                      onClick={() => begin(w.day, w.from)}
                    >
                      {dayMonth(w.day)}
                      <br />
                      {stamp(w.from)}
                    </button>
                  ))}
              </div>
              {venue && (
                <p className="flex items-center gap-2 text-xs text-ink-secondary">
                  <Video aria-hidden className="size-4" />
                  {venue}
                </p>
              )}
              <div className="mt-auto flex justify-end">
                <ConfirmButton
                  disabled={!title.trim()}
                  title={`${t.book} · ${dayMonth(date)}?`}
                  description={`${title} · ${span(draft, draft + duration)}`}
                  act={t.book}
                  onConfirm={() =>
                    confirmWrite(async () => {
                      await onMeet({
                        title,
                        venue,
                        from: draft,
                        to: draft + duration,
                        date,
                        people: shown.map((m) => m.id),
                      });
                      edit(undefined);
                      write("");
                    })
                  }
                />
              </div>
            </>
          ) : (
            <>
              <h4 className="text-heading font-medium">{t.choose}</h4>
              {!windows.length && <p>{t.none}</p>}
              {windows
                .sort((a, b) => b.to - b.from - (a.to - a.from))
                .slice(0, 5)
                .map((w) => (
                  <button
                    type="button"
                    key={w.day + w.from}
                    onClick={() => begin(w.day, w.from)}
                    className="rounded-lg bg-card p-2 text-left hover:bg-fill-hover"
                  >
                    <span className="block text-xs text-ink-secondary">
                      {dayMonth(w.day)} · {minutes(w.to - w.from)}
                    </span>
                    {span(w.from, w.to)}
                  </button>
                ))}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded bg-fill p-1">{t.meeting}</span>
                <span className="rounded border border-dash p-1">{t.focus}</span>
                <span className="rounded border border-dashed border-dash p-1">{d.away}</span>
              </div>
            </>
          )}
          <div
            className={cn(
              "flex flex-wrap justify-between gap-1 border-t border-hairline pt-3 text-xs",
              !selected && "mt-auto",
            )}
          >
            <span>
              {t.meeting}
              <br />
              {minutes(total("meeting"))}
            </span>
            <span>
              {t.focus}
              <br />
              {minutes(total("focus"))}
            </span>
            <span>
              {t.free}
              <br />
              {num(windows.length)}
            </span>
          </div>
        </aside>
      </div>
    </PlanningFrame>
  );
}
