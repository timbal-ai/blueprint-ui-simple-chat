import { useMemo, useState } from "react";
import { dayMonth, longDay, num } from "@/house/format";
import { TimeInput } from "@/stacks/ui/time-input";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Globe } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { localClock, overlapDay, type WorkClock } from "./schedule";

const hm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export type { WorkClock } from "./schedule";
export interface TimeZoneOverlapFinderProps {
  label: string;
  /** UTC calendar date, YYYY-MM-DD. */
  date: string;
  cities: readonly WorkClock[];
  onPick?: (instant: string) => void;
  className?: string;
}

export function TimeZoneOverlapFinder({ label, date, cities: initial, onPick, className }: TimeZoneOverlapFinderProps) {
  const say = words.work.planning.zones;
  const [ends, set] = useState<Record<string, number>>({});
  const cities = useMemo(() => initial.map((c) => ({ ...c, to: ends[c.label] ?? c.to })), [initial, ends]);
  const hours = useMemo(() => overlapDay(date, cities), [date, cities]);
  const [picked, setPicked] = useState<string>();
  const first = hours.find((hour) => hour.shared);
  const selected = hours.find((hour) => hour.start === picked && hour.shared);
  const active = selected ?? first ?? hours[12];
  const last = Date.parse(active.start) + 3600000;
  const focus = hours.indexOf(active);
  const within = (i: number, n: number) => {
    const left = Math.max(0, Math.min(hours.length - n, focus - Math.floor(n / 2)));
    return i >= left && i < left + n;
  };
  if (!cities.length) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  return (
    <section
      aria-label={label}
      className={cn(
        "@container min-w-0 overflow-clip rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",
        className,
      )}
    >
      <BlockHeader
        className="p-5"
        mark={<Globe />}
        title={label}
        line={`${longDay(date)} · UTC`}
        state={
          <StatusBadge tone={first ? "neutral" : "warning"}>
            {first ? `${say.all} · ${num(hours.filter((hour) => hour.shared).length)} h` : say.none}
          </StatusBadge>
        }
      />
      <div role="region" aria-label={say.pick}>
        <div className="flex px-2 tabular-nums">
          <div className="min-w-0 flex-1 bg-card px-1 @md:w-44 @md:flex-none">
            <p className="flex h-11 items-center text-xs">{say.pick}</p>
            {cities.map((city, i) => (
              <div className="flex h-22 flex-col justify-center gap-1 text-xs" key={city.label}>
                <span className="flex items-center gap-2">
                  <Avatar name={city.person ?? city.label} size="xs" />
                  <span className="text-sm font-medium">{city.label}</span>
                  <span className="text-ink-secondary">{active.locals[i].offset}</span>
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {hm(city.from)} –{" "}
                  <TimeInput
                    aria-label={`${city.label} · ${words.work.planning.detail.end}`}
                    size="sm"
                    hourCycle={24}
                    value={hm(city.to)}
                    onValueChange={(value) => {
                      if (!value) return;
                      const [h, m] = value.split(":").map(Number);
                      set({ ...ends, [city.label]: h * 60 + m || 1440 });
                      setPicked(undefined);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          {hours.map((hour, index) => (
            <button
              type="button"
              key={hour.start}
              aria-pressed={hour === active && hour.shared}
              disabled={!hour.shared}
              onClick={() => {
                setPicked(hour.start);
                onPick?.(hour.start);
              }}
              className={cn(
                "w-11 text-xs outline-none enabled:cursor-pointer enabled:hover:bg-fill-hover focus-visible:inset-ring focus-visible:inset-ring-brand @md:flex-1",
                !within(index, 3) && "@max-md:hidden",
                !within(index, 6) && "@max-xl:hidden",
                !within(index, 9) && "@max-3xl:hidden",
                !within(index, 13) && "hidden",
                hour === active && hour.shared && "rounded-lg inset-ring inset-ring-brand",
              )}
            >
              <span className={cn("flex h-11 items-center justify-center font-medium", hour.shared && "text-brand")}>
                {hour.start.slice(11, 16)}
              </span>
              {hour.locals.map((local, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex h-22 flex-col items-center justify-center gap-2 border-y-4 border-card",
                    local.working ? "bg-fill font-medium" : "bg-surface-sunken text-ink-tertiary",
                    hour.shared && "bg-brand-tint! text-brand-ink",
                  )}
                >
                  <span className="sr-only">
                    {cities[i].label}, {local.working ? say.open : say.closed}
                  </span>
                  {local.time}
                  {local.minute < 60 && <span>{dayMonth(local.date)}</span>}
                  <i className={cn("h-1 w-full", local.working && "bg-ink-secondary")} />
                </span>
              ))}
            </button>
          ))}
        </div>
      </div>
      <div className="m-4 space-y-3 rounded-xl bg-surface-sunken p-3">
        <p className="text-figure font-medium tabular-nums">
          {active.start.slice(11, 16)} – {new Date(last).toISOString().slice(11, 16)}{" "}
          <span className="text-body font-normal text-ink-secondary">{say.base}</span>
        </p>
        <ul aria-live="polite" className="grid gap-2 @lg:grid-cols-3">
          {active.locals.map((local, i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card p-3 @lg:block">
              <div>
                <p className="text-sm font-medium">{[cities[i].label, cities[i].person].filter(Boolean).join(" · ")}</p>
                <p className="text-xs text-ink-secondary">
                  {dayMonth(local.date)} · {local.offset}
                </p>
              </div>
              <div className="text-right @lg:mt-2 @lg:text-left">
                <p className="text-heading font-medium tabular-nums">
                  {local.time} – {localClock(cities[i].zone)(last).time}
                </p>
                <p className="text-xs text-ink-secondary">{local.working ? say.open : say.closed}</p>
              </div>
            </li>
          ))}
        </ul>
        {first && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {say.pick}
            {hours
              .filter((h) => h.shared)
              .map((h) => (
                <Button
                  key={h.start}
                  size="sm"
                  variant={active === h ? "primary" : "outline"}
                  className="max-sm:min-h-11"
                  onClick={() => {
                    setPicked(h.start);
                    onPick?.(h.start);
                  }}
                >
                  {h.start.slice(11, 16)} UTC
                </Button>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
