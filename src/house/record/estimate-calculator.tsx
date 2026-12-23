import { useState } from "react";
import { FluidSlider } from "@/house/controls/fluid-slider";
import { minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { RollingNumber } from "@/stacks/ui/rolling-number";
import { recordFace } from "./record-actions";
import { estimate, type AutomationTask } from "./record-metrics";

export type { AutomationTask };
export interface EstimateCalculatorProps {
  tasks: readonly AutomationTask[];
  people: number;
  hours: number;
  /** Cost per hour in minor currency units. */
  rate: number;
  currency?: string;
  className?: string;
}

export function EstimateCalculator(p: EstimateCalculatorProps) {
  const t = words.parts.datagrid.estimate;
  const { unit, format } = minorCurrency(p.currency);
  const [choice, setChoice] = useState(0);
  const [people, setPeople] = useState(() => Math.min(250, Math.max(0, Math.round(p.people))));
  const [hours, setHours] = useState(() => Math.min(40, Math.max(0, Math.round(p.hours))));
  const [rate, setRate] = useState(() => Math.min(500 * unit, Math.max(0, Math.round(p.rate))));
  const task = p.tasks[choice] ?? p.tasks[0];
  if (!task) return <p className="text-body text-ink-secondary">{words.controls.empty}</p>;
  const result = estimate(task, people, hours, rate);
  const rows = [
    [t.weekly, num(result.weekly, 2)], [t.annual, num(result.annual, 2)], [t.ramp, num(result.ramp)],
  ];
  return <section aria-label={t.saved} className={cn(recordFace, "@container max-w-3xl p-3", p.className)}>
    <div className="grid gap-4 @xl:grid-cols-2">
      <div className="space-y-5 p-2">
        <fieldset><legend className="mb-3 text-heading font-medium">{t.task}</legend>
          <div className="flex flex-wrap gap-2">
            {p.tasks.map((option, index) => <Button key={option.label} variant={task === option ? "primary" : "outline"}
              aria-pressed={task === option} onClick={() => setChoice(index)}>{option.label}</Button>)}
          </div>
        </fieldset>
        <p className="flex justify-between text-ink-secondary">{t.share}<span>{pct(result.percent / 100)}</span></p>
        <FluidSlider label={t.people} max={250} value={people} onChange={setPeople} />
        <FluidSlider label={t.hours} max={40} value={hours} onChange={setHours} />
        <FluidSlider label={t.rate} max={500 * unit} value={rate} formatValue={format} onChange={setRate} />
      </div>
      <div className="flex min-w-0 flex-col border-hairline p-2 tabular-nums max-@xl:border-t max-@xl:pt-5 @xl:border-l @xl:pl-6">
        <p className="mb-1 text-ink-secondary">{t.saved}</p>
        <RollingNumber delta={false} size={format(result.total).length > 11 ? "md" : "lg"} label={t.saved}
          value={result.total} format={v => format(Math.round(v))} className="max-w-full" />
        <dl className="my-3 divide-y divide-hairline">
          {rows.map(([label, value]) => <div className="flex justify-between gap-2 py-2" key={label}>
            <dt className="text-ink-secondary">{label}</dt><dd className="font-medium">{value}</dd>
          </div>)}
        </dl>
        <div aria-hidden className="flex min-h-28 flex-1 items-stretch gap-px border-b border-hairline">
          {result.weeks.map((value, i) => <span key={i} className="flex-1 origin-bottom rounded-t-sm bg-linear-to-b from-brand to-brand/30 motion-safe:transition-transform motion-safe:duration-200"
            style={{ transform: `scaleY(${value / Math.max(1, people * hours)})` }} />)}
        </div>
        <div className="mt-1 flex justify-between text-xs text-ink-secondary"><span>{t.week} {num(1)}</span><span>{t.week} {num(52)}</span></div>
      </div>
    </div>
  </section>;
}
