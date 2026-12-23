import { useState } from "react";
import { save } from "@/house/confirm/save";
import { Select } from "@/house/controls/select";
import { dayMonth, minutes } from "@/house/format";
import { ArrowDown, ArrowUp } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { localClock, schedule, type Interview } from "./schedule";

export type { Interview } from "./schedule";
export interface InterviewLoopBuilderProps {
  candidate: string;
  zone: string;
  starts: readonly string[];
  start: string;
  sessions: readonly Interview[];
  onSave: (start: string, ordered: Interview[]) => void | Promise<void>;
  className?: string;
}

export function InterviewLoopBuilder({ candidate, zone, starts, start, sessions, onSave, className }: InterviewLoopBuilderProps) {
  const say = words.work.planning.loop;
  const [picked,setPicked] = useState<string>();
  const [order,setOrder] = useState<string[]>([]);
  const [busy,setBusy] = useState(false);
  const chosen = picked && starts.includes(picked) ? picked : start;
  const sorted = order.length ? [...sessions].sort((a,b) => order.indexOf(a.id)-order.indexOf(b.id)) : [...sessions];
  const plan = schedule(chosen,sorted);
  const changed = chosen !== start || sorted.some((session,i) => session.id !== sessions[i].id);
  const clock = localClock(zone);
  const options = [...new Set([start,...starts])].map(value => {
    const local = clock(Date.parse(value));
    return { value, label: `${dayMonth(local.date)} · ${local.time} ${local.offset}` };
  });

  function move(index: number, by: number) {
    const ids = sorted.map(session => session.id);
    ids.splice(index+by,0,...ids.splice(index,1));
    setOrder(ids);
  }

  async function submit() {
    setBusy(true);
    const ok = await save({
      send: async () => { await onSave(chosen,sorted); return true; },
      undo: async () => onSave(start,[...sessions]),
      done: say.saved,
    });
    if (ok) { setOrder([]); setPicked(undefined); }
    setBusy(false);
  }

  if (!plan.length) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  return (
    <section aria-label={candidate} className={cn("@container w-full min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline p-4">
        <div><h3 className="text-heading font-medium">{candidate}</h3><p className="text-xs text-ink-secondary">{zone} · {minutes(sessions.reduce((n,s) => n+s.duration,0))}</p></div>
        <Select aria-label={say.start} value={chosen} options={options} onValueChange={setPicked} disabled={busy} className="w-full @md:w-56" />
      </header>
      <ol aria-live="polite" className="divide-y divide-hairline px-4">
        {plan.map(({ session, start: instant, from, to, conflict },i) => (
          <li key={session.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
            <div className="w-full tabular-nums @md:w-16">{clock(Date.parse(instant)).time}<span className="ml-2 text-xs text-ink-secondary @md:ml-0 @md:block">{minutes(session.duration)}</span></div>
            <div className="min-w-32 flex-1 wrap-anywhere">
              <h4 className="font-medium">{session.label}</h4>
              <p>{session.interviewer} · <span className={conflict ? "text-destructive" : "text-ink-secondary"}>{conflict ? say.conflict : say.free}</span></p>
              <p className="text-xs text-ink-secondary tabular-nums">{dayMonth(from.date)} · {from.time} {from.offset !== to.offset && from.offset} – {from.date !== to.date && dayMonth(to.date)} {to.time} {to.offset}</p>
            </div>
            <div className="flex">
              <Button variant="ghost" className="size-11" aria-label={`${say.earlier}: ${session.label}`} disabled={busy || !i} onClick={() => move(i,-1)}><ArrowUp aria-hidden className="size-4" /></Button>
              <Button variant="ghost" className="size-11" aria-label={`${say.later}: ${session.label}`} disabled={busy || i === plan.length-1} onClick={() => move(i,1)}><ArrowDown aria-hidden className="size-4" /></Button>
            </div>
          </li>
        ))}
      </ol>
      <footer className="flex justify-end border-t border-hairline px-4 py-3">
        <Button size="sm" loading={busy} disabled={!changed || plan.some(item => item.conflict)} onClick={() => void submit()}>{say.save}</Button>
      </footer>
    </section>
  );
}
