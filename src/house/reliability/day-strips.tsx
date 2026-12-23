import { ReliabilityBlock } from "./marks";
import { ChartBar } from "@/house/icons";
import { useState, type PointerEvent } from "react";
import { UptimeStrips } from "@/house/charts/uptime-strips";
import { lineKey } from "@/house/controls/line-plot";
import { compact, pctMoved } from "@/house/format";
import { Button } from "@/stacks/ui/button";
import { Wash } from "./wash";
import "@/styles/reliability-actions.css";
import { dayMonth } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { volumes, type HealthDay, type LoadDay } from "./day-series";

export type { HealthDay, LoadDay } from "./day-series";
export type DayStripsProps = { label: string; className?: string; note?: string } & (
  | { kind: "uptime"; end: string; services: readonly { label: string; days: readonly HealthDay[] }[] }
  | {
      kind: "volume";
      /** UTC calendar dates, previous by day number, null if absent. */ days: readonly LoadDay[];
      sources?: readonly { label: string; days: readonly LoadDay[] }[];
      annotation?: string;
    }
);

export function DayStrips(props: DayStripsProps) {
  const [filter, pick] = useState("");
  if (props.kind === "uptime") {
    return (
      <UptimeStrips
        historyNote={props.note}
        title={props.label}
        end={props.end}
        services={props.services}
        className={cn("reliability-actions", props.className)}
      />
    );
  }
  const c = words.work.reliability.chart;
  const days = props.sources?.find((row) => row.label === filter)?.days ?? props.days;
  const sum = days.reduce((total, d) => total + d.rows, 0);
  const prior = days.every((d) => d.previous !== null) ? days.reduce((total, d) => total + (d.previous ?? 0), 0) : 0;
  const max = Math.max(1, ...days.map((d) => Math.max(d.rows, d.previous ?? 0)));
  return (
    <ReliabilityBlock
      title={props.label}
      mark={<ChartBar />}
      line={props.note ?? c.perDay}
      className={cn("reliability-actions", props.className)}
      aside={
        !!props.sources?.length && (
          <Button size="sm" variant="outline" onClick={() => pick(filter ? "" : (props.sources?.[0]?.label ?? ""))}>
            {filter ? c.total : c.sources}
          </Button>
        )
      }
    >
      {filter && (
        <div className="flex flex-wrap gap-1">
          {props.sources?.map((row) => (
            <Button size="sm" variant={filter === row.label ? "primary" : "outline"} key={row.label} onClick={() => pick(row.label)}>
              {row.label}
            </Button>
          ))}
        </div>
      )}

      <p className="flex flex-wrap items-baseline gap-2 text-ink-secondary">
        <span className="text-display font-medium tabular-nums text-ink">{compact(sum)}</span>
        {words.work.reliability.days.rows}
        {prior > 0 && ` · ${pctMoved(sum / prior - 1)} · ${words.work.reliability.days.prior} ${compact(prior)}`}
      </p>
      {days.length ? (
        <Strip key={filter} label={props.label} points={volumes(days)} max={max} annotation={filter ? undefined : props.annotation} />
      ) : (
        <PanelEmpty>{words.work.reliability.empty}</PanelEmpty>
      )}
    </ReliabilityBlock>
  );
}

function Strip({
  label,
  points,
  max,
  annotation,
}: {
  max: number;
  annotation?: string;
  label: string;
  points: ReturnType<typeof volumes>;
}) {
  const [date, pick] = useState<string>();
  const last = points.length - 1;
  const found = points.findIndex((point) => point.date === date);
  const peak = points.reduce((best, point, i) => (point.rank >= points[best].rank ? i : best), 0);
  const at = found >= 0 ? found : peak;
  function read(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) * points.length) / box.width);
    pick(points[Math.max(0, Math.min(last, index))].date);
  }
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap justify-between gap-2 text-xs text-ink-secondary tabular-nums">
        <span>{points[at].reading}</span>
        {annotation && <span>{annotation}</span>}
      </div>
      <div className="relative mt-4 ml-12">
        {[0, 0.5, 1].map((n) => (
          <div key={n} className="pointer-events-none absolute inset-x-0 border-t border-hairline" style={{ bottom: `${100 * n}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs text-ink-secondary">{compact(n * max)}</span>
          </div>
        ))}
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={at}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") pick(undefined);
          }}
          onBlur={() => pick(undefined)}
          aria-valuetext={points[at].reading}
          onPointerDown={read}
          onPointerMove={read}
          onKeyDown={(event) => {
            const next = lineKey(event.key, at, last);
            if (next === undefined) return;
            event.preventDefault();
            pick(next === null ? undefined : points[next].date);
          }}
          className="my-1 flex h-32 touch-pan-y gap-1 sm:gap-3 rounded-sm outline-none focus-visible:shadow-(--shadow-focus)"
        >
          {points.map((point, i) => (
            <div
              key={point.date}
              aria-hidden
              className={cn("relative flex flex-1 items-end border-b-2 pb-1", at === i ? "border-brand" : "border-transparent")}
            >
              <div className="relative flex h-full w-full items-end">
                <i
                  className={cn("relative w-full", point.rank || i === at ? "text-brand" : "text-ink-secondary")}
                  style={{ height: `${point.height}%` }}
                >
                  <Wash vertical />
                </i>
                {point.prior !== null && <i className="absolute w-full border-t-2 border-ink" style={{ bottom: `${point.prior}%` }} />}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ml-12 flex flex-wrap justify-between text-xs text-ink-secondary">
        <span>{dayMonth(points[0].date)}</span>
        {last > 10 && <span className="hidden sm:inline">{dayMonth(points[Math.round(last / 4)].date)}</span>}
        <span className="flex items-center gap-1">
          <i className="w-3 border-t-2 border-ink" />
          {words.work.reliability.days.prior}
        </span>
        {last > 10 && <span className="hidden sm:inline">{dayMonth(points[Math.round((3 * last) / 4)].date)}</span>}
        {last > 0 && <span>{dayMonth(points[last].date)}</span>}
      </div>
    </div>
  );
}
