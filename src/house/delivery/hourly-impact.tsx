import { StatusBadge } from "@/house/state/status-badge";
import { Bug } from "@/house/icons";
import { useState, type PointerEvent } from "react";
import { useMarkReader } from "@/house/charts/use-mark-reader";
import { compact, num, time } from "@/house/format";
import { ExpandRows } from "./frame";
import { Columns, Frame } from "./frame";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { byImpact, type Issue } from "./model";

export type { Issue } from "./model";
export interface HourlyImpactProps {
  label: string;
  context?: string;
  limit?: number;
  unit: string;
  items: readonly Issue[];
  start: string;
  marker: { label: string; at: string };
  className?: string;
}

export function HourlyImpact({ label, context, limit, unit, items, start, marker, className }: HourlyImpactProps) {
  const say = words.work.delivery.impact;
  const hour = (i: number) => time(new Date(Date.parse(start) + i * 3600000).toISOString());
  const offset = (Date.parse(marker.at) - Date.parse(start)) / 3600000;
  const [all, setAll] = useState(false);
  const rows = byImpact(items).slice(0, all ? undefined : limit);
  const report = words.work.delivery.report;
  const count = Math.max(0, ...rows.map((row) => row.hourly.length));
  const { reader, at, pick } = useMarkReader(say.hourly, count, (i) =>
    [hour(i), ...rows.map((r) => `${r.label}: ${num(r.hourly[i])}`)].join(", "),
  );
  const inspect = (event: PointerEvent<HTMLDivElement>) => {
    if (!count) return;
    const box = event.currentTarget.getBoundingClientRect();
    pick(Math.max(0, Math.min(count - 1, Math.floor(((event.clientX - box.left) / box.width) * count))));
  };
  return (
    <Frame
      mark={<Bug />}
      title={label}
      className={className}

      line={
        <>
          {context}
          <span className="@3xl:hidden">
            {context && " · "}
            {marker.label} · {time(marker.at)}
          </span>
        </>
      }
      aside={
        <>
          <StatusBadge>
            {num(rows.length)} / {num(items.length)}
          </StatusBadge>
          {limit && items.length > limit && (
            <ExpandRows expanded={all} toggle={() => setAll(!all)} label={all ? report.less : report.all} />
          )}
        </>
      }
    >
      {!items.length ? (
        <PanelEmpty>{say.empty}</PanelEmpty>
      ) : (
        <>
          <div className="hidden items-center gap-4 text-right text-xs text-ink-secondary @xl:flex">
            <span className="flex-1 text-left">{report.issue}</span>
            <span className="flex flex-1 items-center justify-between gap-2 text-left">
              {say.hourly} {at !== null && hour(at)}
              <span className="hidden @3xl:inline">
                {marker.label} · {time(marker.at)}
              </span>
            </span>
            <span className="w-16">{report.events}</span>
            <span className="w-16">{unit}</span>
          </div>
          <div {...reader} className="chart-reader touch-pan-y">
            {rows.map((row) => (
              <div key={row.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                <div className="w-full @xl:flex-1">
                  <span className="text-sm font-medium">{row.label}</span>
                  <p className="text-xs text-ink-secondary">{row.detail}</p>
                </div>
                <div className="w-full @xl:flex-1" onPointerDown={inspect} onPointerMove={inspect}>
                  <Columns count={count} values={row.hourly} marker={offset} at={at} />
                </div>
                <span className="text-right @xl:w-16">
                  <span className="text-xs @xl:hidden">{at !== null ? hour(at) : report.events} </span>
                  {at !== null ? num(row.hourly[at] ?? null) : compact(row.hourly.reduce((n, v) => n + v, 0))}
                </span>
                <span className="text-right @xl:w-16">
                  <span className="text-xs @xl:hidden">{unit} </span>
                  {num(row.affected)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </Frame>
  );
}
