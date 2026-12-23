import { useState } from "react";
import { save } from "@/house/confirm/save";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Select } from "@/house/controls/select";
import { dayMonth, minutes } from "@/house/format";
import { ArrowDown, ArrowUp, Users, Clock } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Avatar } from "@/stacks/ui/avatar";
import { localClock, schedule, type Interview } from "./schedule";

export type { Interview } from "./schedule";
export interface InterviewLoopBuilderProps {
  role?: string;
  candidate: string;
  zone: string;
  starts: readonly string[];
  start: string;
  sessions: readonly Interview[];
  onSave: (start: string, ordered: Interview[]) => void | Promise<void>;
  className?: string;
}

export function InterviewLoopBuilder({
  candidate,
  zone,
  starts,
  start,
  sessions,
  onSave,
  className,
  role,
}: InterviewLoopBuilderProps) {
  const say = words.work.planning.loop;
  const [picked, setPicked] = useState<string>();
  const [order, setOrder] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const chosen = picked && starts.includes(picked) ? picked : start;
  const sorted = order.length ? [...sessions].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)) : [...sessions];
  const plan = schedule(chosen, sorted);
  const changed = chosen !== start || sorted.some((session, i) => session.id !== sessions[i].id);
  const clock = localClock(zone);
  const options = [...new Set([start, ...starts])].map((value) => {
    const local = clock(Date.parse(value));
    return { value, label: `${dayMonth(local.date)} · ${local.time} ${local.offset}` };
  });

  function move(index: number, by: number) {
    const ids = sorted.map((session) => session.id);
    ids.splice(index + by, 0, ...ids.splice(index, 1));
    setOrder(ids);
  }

  async function submit() {
    setBusy(true);
    const ok = await save({
      send: async () => {
        await onSave(chosen, sorted);
        return true;
      },
      undo: async () => onSave(start, [...sessions]),
      done: say.saved,
    });
    if (ok) {
      setOrder([]);
      setPicked(undefined);
    }
    setBusy(false);
  }

  if (!plan.length) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  const end = plan[plan.length - 1].end;
  const t = words.work.planning.detail;
  const fromMs = Math.min(Date.parse(chosen), ...plan.map((p) => Date.parse(p.session.available?.start ?? p.start)));
  const toMs = Math.max(Date.parse(end), ...plan.map((p) => Date.parse(p.session.available?.end ?? p.end)));
  const position = (a: string, b: string) => ({
    left: `${(100 * (Date.parse(a) - fromMs)) / (toMs - fromMs)}%`,
    width: `${(100 * (Date.parse(b) - Date.parse(a))) / (toMs - fromMs)}%`,
  });
  const conflicts = plan.filter((p) => p.conflict);
  return (
    <section
      aria-label={candidate}
      className={cn(
        "@container w-full min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",
        className,
      )}
    >
      <BlockHeader
        className="items-center p-5"
        mark={<Users />}
        title={candidate}
        line={[
          role,
          dayMonth(clock(Date.parse(chosen)).date),
          zone,
          minutes(sessions.reduce((n, s) => n + s.duration, 0)),
        ]
          .filter(Boolean)
          .join(" · ")}
        state={
          <StatusBadge tone={conflicts.length ? "warning" : "neutral"}>
            {conflicts.length ? say.conflict : say.free}
          </StatusBadge>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-2 px-5">
        <Select
          aria-label={say.start}
          value={chosen}
          options={options}
          onValueChange={setPicked}
          disabled={busy}
          className="w-full @md:w-56"
        />
        <span className="text-xs text-ink-secondary">
          {t.end}
          <span className="block text-figure font-medium text-ink tabular-nums">{clock(Date.parse(end)).time}</span>
        </span>
      </div>
      <div className="grid items-start gap-4 p-5">
        <ol aria-live="polite" className="space-y-2 rounded-xl bg-surface-sunken p-2">
          {plan.map(({ session, start: instant, from, to, conflict }, i) => (
            <li
              key={session.id}
              draggable={!busy}
              onDragStart={(e) => e.dataTransfer.setData("text/plain", session.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const j = sorted.findIndex((s) => s.id === e.dataTransfer.getData("text/plain"));
                if (j >= 0 && !busy) move(j, i - j);
              }}
              className="flex cursor-grab flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-card p-2"
            >
              <div className="w-full tabular-nums @md:w-16">
                {clock(Date.parse(instant)).time}
                <span className="ml-2 text-xs text-ink-secondary @md:ml-0 @md:block">{minutes(session.duration)}</span>
              </div>
              {session.break ? (
                <Clock aria-hidden className="size-5 text-ink-secondary" />
              ) : (
                <Avatar size="xs" name={session.interviewer} />
              )}
              <div className="min-w-32 flex-1 wrap-anywhere">
                <h4 className="text-sm font-medium">{session.label}</h4>
                {!session.break && (
                  <p className="text-xs text-ink-secondary">
                    <span className="text-body font-medium text-ink">{session.interviewer}</span> · {session.role} ·{" "}
                    <span className={conflict ? "text-destructive" : "text-ink-secondary"}>
                      {conflict ? say.conflict : say.free}
                    </span>
                  </p>
                )}
                <p className="text-xs text-ink-secondary tabular-nums">
                  {dayMonth(from.date)} · {from.time} {from.offset !== to.offset && from.offset} –{" "}
                  {from.date !== to.date && dayMonth(to.date)} {to.time} {to.offset}
                </p>
              </div>
              <div className="flex">
                <GlyphButton
                  variant="ghost"
                  className="max-sm:size-11"
                  label={`${say.earlier}: ${session.label}`}
                  disabled={busy || !i}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp aria-hidden className="size-4" />
                </GlyphButton>
                <GlyphButton
                  variant="ghost"
                  className="max-sm:size-11"
                  label={`${say.later}: ${session.label}`}
                  disabled={busy || i === plan.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown aria-hidden className="size-4" />
                </GlyphButton>
              </div>
            </li>
          ))}
        </ol>
        <div className="space-y-3 rounded-xl bg-surface-sunken px-4 py-3 text-xs">
          <div className="flex justify-between">
            <span className="text-heading font-medium">{say.free}</span>
            <span className="text-ink-secondary">
              {clock(fromMs).time} – {clock(toMs).time}
            </span>
          </div>
          <div className="relative h-6 tabular-nums">
            {Array.from({ length: Math.ceil((toMs - fromMs) / 3600000) }, (_, i) => fromMs + i * 3600000)
              .filter((ms) => toMs - ms >= (toMs - fromMs) * 0.15)
              .map((ms) => (
                <span key={ms} className="absolute" style={{ left: `${(100 * (ms - fromMs)) / (toMs - fromMs)}%` }}>
                  {clock(ms).time}
                </span>
              ))}
          </div>
          <div className="relative h-14 rounded-lg bg-card">
            {plan.map((p) => (
              <div
                key={p.session.id}
                className="absolute inset-y-1 overflow-hidden rounded-lg border border-card bg-fill p-1"
                style={{
                  ...position(p.start, p.end),
                  backgroundImage: p.session.break
                    ? "repeating-linear-gradient(135deg,var(--hairline) 0 1px,transparent 1px 5px)"
                    : undefined,
                }}
              >
                {p.session.break ? (
                  <span aria-label={p.session.label} className="hidden @md:inline">
                    {t.gap}
                  </span>
                ) : (
                  <>
                    <p className="truncate">{p.session.interviewer.split(" ")[0]}</p>
                    <p className="truncate">{minutes(p.session.duration)}</p>
                  </>
                )}
              </div>
            ))}
          </div>
          {plan
            .filter((p) => !p.session.break)
            .map((p) => {
              const a = p.session.available;
              return (
                <div key={p.session.id} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Avatar size="xs" name={p.session.interviewer} />
                    <span className="text-sm font-medium">{p.session.interviewer}</span>
                    {a && (
                      <span className="ml-auto">
                        {say.free} · {clock(Date.parse(a.start)).time} – {clock(Date.parse(a.end)).time}
                      </span>
                    )}
                  </div>
                  <div className="relative h-11 overflow-hidden rounded-lg bg-card">
                    {a && (
                      <span
                        className="absolute inset-y-1 truncate rounded-lg bg-brand-tint px-2 pt-1 text-brand-ink"
                        style={position(a.start, a.end)}
                      >
                        {clock(Date.parse(a.start)).time} – {clock(Date.parse(a.end)).time}
                      </span>
                    )}
                    <span
                      className={cn(
                        "absolute bottom-2 h-1.5 rounded-full",
                        p.conflict ? "bg-warning-fill" : "bg-ink-secondary",
                      )}
                      style={position(p.start, p.end)}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline px-5 py-3">
        <p className="text-xs">
          {clock(Date.parse(chosen)).time} – {clock(Date.parse(end)).time} ·{" "}
          {conflicts.length ? `${say.conflict}: ${conflicts.map((p) => p.session.interviewer).join(", ")}` : say.free}
        </p>
        <Button
          size="sm"
          loading={busy}
          disabled={!changed || plan.some((item) => item.conflict)}
          onClick={() => void submit()}
        >
          {say.save}
        </Button>
      </footer>
    </section>
  );
}
