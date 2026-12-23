import { useMemo, useState } from "react";
import { dayMonth, num } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { overlapDay, type WorkClock } from "./schedule";

function centerHour(node: HTMLButtonElement | null) {
  const strip = node?.parentElement;
  const frame = strip?.parentElement;
  if (!node || !strip || !frame) return;
  const names = strip.firstElementChild?.clientWidth ?? 0;
  const width = node.getBoundingClientRect().width;
  const visible = Math.floor((frame.clientWidth - names) / width);
  const index = Array.from(strip.children).indexOf(node) - 1;
  frame.scrollLeft = (index - Math.floor(visible/2)) * width;
}

export type { WorkClock } from "./schedule";
export interface TimeZoneOverlapFinderProps {
  label: string;
  /** UTC calendar date, YYYY-MM-DD. */
  date: string;
  cities: readonly WorkClock[];
  onPick?: (instant: string) => void;
  className?: string;
}

export function TimeZoneOverlapFinder({ label, date, cities, onPick, className }: TimeZoneOverlapFinderProps) {
  const say = words.work.planning.zones;
  const hours = useMemo(() => overlapDay(date,cities), [date,cities]);
  const [picked,setPicked] = useState<string>();
  const first = hours.find(hour => hour.shared);
  const active = hours.find(hour => hour.start === picked) ?? first ?? hours[12];
  if (!cities.length) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  return (
    <section aria-label={label} className={cn("@container min-w-0 overflow-clip rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 p-4">
        <h3 className="font-medium">{dayMonth(date)} · {active.start.slice(11,16)} UTC</h3>
        <p className="text-xs text-ink-secondary">{first ? `${say.all} · ${num(hours.filter(hour => hour.shared).length)} h` : say.none}</p>
      </header>
      <SideScroll role="region" aria-label={say.pick}>
        <div className="flex min-w-max border-y border-hairline tabular-nums">
          <div className="sticky left-0 z-1 border-r border-hairline bg-card px-3">
            {["UTC",...cities.map(city => city.label)].map((name,i) => <p key={i} className="flex h-11 items-center text-xs">{name}</p>)}
          </div>
          {hours.map(hour => (
            <button type="button" key={hour.start} aria-pressed={hour === active}
              ref={hour === active ? centerHour : undefined}
              onClick={() => { setPicked(hour.start); onPick?.(hour.start); }}
              className={cn("min-w-14 flex-1 cursor-pointer text-xs outline-none hover:bg-fill-hover focus-visible:inset-ring focus-visible:inset-ring-brand", hour === active && "rounded-lg inset-ring inset-ring-brand")}>
              <span className={cn("flex h-11 items-center justify-center font-medium", hour.shared && "text-brand")}>{hour.start.slice(11,16)}</span>
              {hour.locals.map((local,i) => <span key={i} className={cn("flex h-11 items-center justify-center",local.working ? "bg-fill font-medium" : "text-ink-tertiary")}>
                <span className="sr-only">{cities[i].label}, {local.working ? say.open : say.closed}</span>{local.time}
              </span>)}
            </button>
          ))}
        </div>
      </SideScroll>
      <ul aria-live="polite" className="grid gap-4 p-4 @lg:grid-cols-3">
        {active.locals.map((local,i) => <li key={i} className="flex items-center justify-between gap-2 @lg:block">
          <div><p>{cities[i].label}</p><p className="text-xs text-ink-secondary">{dayMonth(local.date)} · {local.offset}</p></div>
          <div className="text-right @lg:mt-2 @lg:text-left">
            <p className="text-heading font-medium tabular-nums">{local.time}</p>
            <p className="text-xs text-ink-secondary">{local.working ? say.open : say.closed}</p>
          </div>
        </li>)}
      </ul>
    </section>
  );
}
