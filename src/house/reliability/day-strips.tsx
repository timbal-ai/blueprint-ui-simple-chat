import { useState, type PointerEvent } from "react";
import { UptimeStrips } from "@/house/charts/uptime-strips";
import { lineKey } from "@/house/controls/line-plot";
import { dayMonth } from "@/house/format";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { volumes, type HealthDay, type LoadDay } from "./day-series";

export type { HealthDay, LoadDay } from "./day-series";
export type DayStripsProps = { label: string; className?: string } & (
  | { kind: "uptime"; end: string; services: readonly { label: string; days: readonly HealthDay[] }[] }
  | { kind: "volume"; /** UTC calendar dates, previous by day number, null if absent. */ days: readonly LoadDay[] }
);

export function DayStrips(props: DayStripsProps) {
  if (props.kind === "uptime") {
    return <UptimeStrips title={props.label} end={props.end} services={props.services} className={props.className} />;
  }
  return (
    <Panel title={props.label} className={props.className} bodyClassName="divide-y divide-hairline px-4 pb-2 text-body text-ink">
      {props.days.length ? <Strip label={props.label} points={volumes(props.days)} /> : <PanelEmpty>{words.work.reliability.empty}</PanelEmpty>}
    </Panel>
  );
}

function Strip({ label, points }: {
  label: string; points: ReturnType<typeof volumes>;
}) {
  const [date, pick] = useState<string>();
  const last = points.length - 1;
  const found = points.findIndex(point => point.date === date);
  const peak = points.reduce((best, point, i) => point.rank >= points[best].rank ? i : best, 0);
  const at = found >= 0 ? found : peak;
  function read(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientX - box.left) * points.length / box.width);
    pick(points[Math.max(0, Math.min(last, index))].date);
  }
  return (
    <div className="py-2.5">
      <p className="text-xs text-ink-secondary tabular-nums">{points[at].reading}</p>
      <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={last} aria-valuenow={at}
        aria-valuetext={points[at].reading} onPointerDown={read} onPointerMove={read}
        onKeyDown={event => {
          const next = lineKey(event.key, at, last);
          if (next === undefined) return;
          event.preventDefault();
          pick(next === null ? undefined : points[next].date);
        }}
        className="my-1 flex h-40 touch-pan-y gap-0.5 rounded-sm outline-none focus-visible:shadow-(--shadow-focus)">
        {points.map((point, i) => (
          <div key={point.date} aria-hidden className={cn("relative flex flex-1 items-end border-b-2 pb-1", at === i ? "border-brand" : "border-transparent")}>
            <div className="relative flex h-full w-full items-end">
              <i className={cn("w-full rounded-t-xs", point.rank ? "bg-warning-fill" : i === at ? "bg-brand" : "bg-ink-tertiary")} style={{ height: `${point.height}%` }} />
              {point.prior !== null && <i className="absolute w-full border-t-2 border-ink" style={{ bottom: `${point.prior}%` }} />}
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-ink-secondary">
        <span>{dayMonth(points[0].date)}</span>
        <span className="flex items-center gap-1"><i className="w-3 border-t-2 border-ink" />{words.work.reliability.days.prior}</span>
        {last > 0 && <span>{dayMonth(points[last].date)}</span>}
      </div>
    </div>
  );
}
