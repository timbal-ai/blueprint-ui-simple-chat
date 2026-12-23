import { num } from "@/house/format";
import { ArrowRight } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { ChartCard } from "./chart-card";
import { lineSummary, type Station } from "./line-status-model";
import { useStateMarks } from "./use-mark-reader";

export type { Station } from "./line-status-model";
export interface LineStatusProps {
  title: string;
  note?: string;
  stations: readonly Station[];
  format: (rate: number) => string;
}

export function LineStatus({ title, note, stations, format }: LineStatusProps) {
  const t = words.work.charts.lineStatus;
  const { output, bottleneck, ceiling } = lineSummary(stations);
  const last = stations.length - 1;
  const read = (i: number) => {
    const s = stations[i];
    return [s.label, format(s.rate), `${t.target} ${format(s.target)}`, s.failure,
      i === bottleneck && t.bottleneck, i < last && s.buffer !== undefined && `${t.buffer} ${num(s.buffer)}`].filter(Boolean).join(", ");
  };
  const { reader, at, mark } = useStateMarks(title, stations.length, read, Math.max(0, last));
  const horizontal = stations.length <= 4;
  const focus = at === null ? null : stations[at];
  return (
    <ChartCard title={title} note={note}
      figure={output === undefined ? words.work.charts.missing : format(focus?.rate ?? output)}
      caption={focus ? `${focus.label} · ${t.target} ${format(focus.target)}` : output !== undefined && t.output}
      legend={stations.length ? <div className="flex items-center gap-2 text-ink-secondary">
        <i className="h-2 w-5 rounded-sm bg-brand" />{t.rate}
        <i className="ml-3 h-3 w-0.5 bg-ink" />{t.target}
      </div> : null}>
      {bottleneck !== null && <p className="mb-4 border-t border-hairline pt-3 text-ink-secondary wrap-anywhere">
        {t.bottleneck} · <span className="font-medium text-ink">{stations[bottleneck].label}</span>
      </p>}
      {stations.length > 0 && <div {...reader} className={cn("chart-reader flex touch-pan-y flex-col rounded-md tabular-nums wrap-anywhere", horizontal && "@2xl:flex-row")}>
        {stations.map((s, i) => (
          <div key={s.label} {...mark(i)} className={cn("chart-fade flex min-w-0 flex-col", horizontal && "@2xl:flex-row @2xl:items-start @2xl:grow @2xl:basis-16", horizontal && i === last && "@2xl:basis-0")}>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{s.label}</p>
              <p className="mt-1">{format(s.rate)} <span className="text-ink-secondary">/ {format(s.target)}</span></p>
              <div className="relative my-3 h-2 rounded-sm bg-fill">
                <div className={cn("chart-widen h-full rounded-sm", s.failure ? "bg-destructive" : "bg-brand")} style={{ width: `${100 * s.rate / ceiling}%` }} />
                <i className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${100 * s.target / ceiling}%` }} />
              </div>
              {s.failure && <p className="text-xs text-destructive">{s.failure}</p>}
            </div>
            {i < last && <div className={cn("flex items-center justify-center gap-1 py-3 text-xs text-ink-secondary", horizontal && "@2xl:w-16 @2xl:flex-col @2xl:py-0")}>
              <ArrowRight aria-hidden className={cn("size-4 rotate-90", horizontal && "@2xl:rotate-0")} />
              {s.buffer !== undefined && <><span>{t.buffer}</span><span className="font-medium text-ink">{num(s.buffer)}</span></>}
            </div>}
          </div>
        ))}
      </div>}
    </ChartCard>
  );
}
