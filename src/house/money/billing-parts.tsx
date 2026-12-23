import { SegmentedControl } from "@/house/controls/segmented-control";
import { Meter } from "@/house/figures/marks";
import { addDays, dayMonth, num } from "@/house/format";
import { words } from "@/house/locale";
import type { Cycle } from "./change-plan";
export interface BillingPeriod {
  start: string;
  days: number;
  elapsed: number;
}
export function Period({ period: p }: { period: BillingPeriod }) {
  return (
    <div className="w-60 max-w-full space-y-1 text-xs text-ink-secondary">
      <div className="flex justify-between gap-2">
        <span>
          {words.work.money.billing.days} {num(p.elapsed)} / {num(p.days)}
        </span>
        {dayMonth(p.start)} – {dayMonth(addDays(p.start, p.days - 1))}
      </div>
      <Meter className="w-full" value={p.elapsed / Math.max(1, p.days)} />
    </div>
  );
}
export function Cadence({ value, onChange }: { value: Cycle; onChange: (v: Cycle) => void }) {
  const s = words.work.money.plan;
  return (
    <SegmentedControl
      aria-label={s.cycle}
      value={value}
      size="sm"
      options={[
        { value: "monthly", label: s.monthly },
        { value: "annual", label: s.annual },
      ]}
      onValueChange={(v) => onChange(v === "annual" ? "annual" : "monthly")}
    />
  );
}
export function Breakdown({ values, max }: { values: number[]; max: number }) {
  return (
    <div aria-hidden className="my-3 flex h-2 w-full overflow-hidden rounded-full bg-fill">
      {values.map((x, i) => (
        <span
          key={i}
          className="border-r border-card bg-ink"
          style={{ width: `${(100 * x) / Math.max(max, 1)}%`, opacity: 1 - i / (values.length + 1) }}
        />
      ))}
    </div>
  );
}
