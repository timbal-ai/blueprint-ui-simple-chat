import { ChartCard } from "@/house/charts/chart-card";
import { useStateMarks } from "@/house/charts/use-mark-reader";
import { clock, dateTime } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { trace, type RunStep } from "./meters";

export type { RunStep } from "./meters";
export interface RunTraceProps {
  label: string;
  started: string;
  medianSeconds: number;
  steps: readonly RunStep[];
  className?: string;
}

export function RunTrace({ label, started, medianSeconds, steps, className }: RunTraceProps) {
  const { duration, ordered, longest } = trace(steps);
  const t = words.work.reliability.run;
  const { at, mark, reader } = useStateMarks(label, ordered.length, i => {
    const step = ordered[i];
    return [step.label, `+${clock(step.start * 1000)}`, clock(step.duration * 1000), step.critical && t.path].filter(Boolean).join(", ");
  });
  const selected = at === null ? null : ordered[at];
  return (
    <ChartCard title={label} className={className} note={dateTime(started)}
      figure={ordered.length ? clock((selected?.duration ?? duration) * 1000) : undefined}
      caption={selected ? `${selected.label} · +${clock(selected.start * 1000)}` : `${t.median} · ${clock(medianSeconds * 1000)}`}>
      {!ordered.length ? <PanelEmpty>{words.work.reliability.empty}</PanelEmpty> : (
        <>
          <div {...reader} className="chart-reader touch-pan-y divide-y divide-hairline rounded-lg">
            {ordered.map((step, i) => (
              <div key={step.id} {...mark(i)} className="chart-fade flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <div className="min-w-0 flex-1 wrap-anywhere @lg:w-40 @lg:flex-none">
                  {step.label}
                  {step.duration === longest && longest > 0 && <p className="text-xs text-ink-secondary">{t.longest}</p>}
                  {step.critical && <span className="sr-only">{t.path}</span>}
                </div>
                <span className="text-right tabular-nums @lg:order-last @lg:w-20">{clock(step.duration * 1000)}</span>
                <div aria-hidden className="relative h-2 basis-full rounded-sm bg-fill @lg:flex-1">
                  <i className={cn("chart-widen absolute inset-y-0 rounded-sm", step.critical ? "bg-brand" : "bg-ink-tertiary")}
                    style={{ left: `${100 * step.start / (duration || 1)}%`, width: `${100 * step.duration / (duration || 1)}%` }} />
                </div>
              </div>
            ))}
          </div>
          {steps.some(step => step.critical) && <p className="mt-2 flex items-center gap-2 text-xs text-ink-secondary"><i className="h-2 w-5 rounded-sm bg-brand" />{t.path}</p>}
        </>
      )}
    </ChartCard>
  );
}
