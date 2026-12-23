import "@/styles/charts.css";
import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { RadioGroup } from "@/stacks/ui/radio-group";

import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ratio } from "./analysis";
import { Figure, SaveChange, type FigureProps } from "./figure";

export function RateDefinition({
  bases,
  segments,
  value,
  onSave,
  numerator,
  ...props
}: FigureProps & {
  bases: readonly { value: string; label: string; rateLabel: string; description?: string }[];
  segments: readonly { label: string; count: number; totals: Record<string, number> }[];
  value: string;
  numerator?: string;
  onSave: (base: string) => void | Promise<void>;
}) {
  const { definition: say, common } = words.work.usage;
  const [draft, set] = useState<string>();
  const base = bases.find((item) => item.value === (draft ?? value)) ?? bases[0];
  const t = words.work.usage.reports;
  const count = segments.reduce((sum, s) => sum + s.count, 0);
  const total = (key: string) => segments.reduce((sum, s) => sum + (s.totals[key] ?? 0), 0);
  const rate = (n: number, d: number) => (ratio(n, d) === null ? t.missing : `${num((100 * n) / d, 1)}%`);
  if (!base || !segments.length) return <Figure {...props}>{common.none}</Figure>;
  const d = total(base.value);
  const name = numerator ?? props.label;
  return (
    <Figure {...props} state={<StatusBadge>{value === base.value ? t.current : t.draft}</StatusBadge>}>
      <div className="grid gap-4 @2xl:grid-cols-2">
        <div className="rounded-xl bg-surface-sunken p-4">
          <RadioGroup
            label={`${name} · ${say.base}`}
            layout="cards"
            value={base.value}
            onValueChange={set}
            options={bases.map((b) => ({ ...b, meta: num(total(b.value)) }))}
          />
        </div>
        <div aria-live="polite" className="flex flex-col justify-between gap-4 rounded-xl bg-surface-sunken p-4">
          <p className="text-heading font-medium">
            {common.all} · {base.label}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-center text-ink-secondary">
              <p className="border-b border-ink px-2 pb-1">
                {num(count)} {name}
              </p>
              <p className="pt-1">
                {num(d)} {base.label}
              </p>
            </div>
            <span className="text-ink-secondary">=</span>{" "}
            <span className="text-display font-medium text-ink">{rate(count, d)}</span>
          </div>
          <p className="border-t border-hairline pt-3 text-xs text-ink-secondary">{base.rateLabel}</p>
        </div>
      </div>
      <table className="w-full text-right">
        <thead>
          <tr>
            {[t.segment, base.rateLabel, t.rate].map((label) => (
              <th className="py-2 text-xs font-normal text-ink-secondary first:text-left" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[{ label: common.total, count, totals: { [base.value]: d } }, ...segments].map((s) => (
            <tr key={s.label} className="border-t border-hairline first:font-medium">
              <td className="py-3 text-left text-sm font-medium">{s.label}</td>
              <td>
                {num(s.count)} / {num(s.totals[base.value] ?? 0)}
              </td>
              <td className="pl-2">{rate(s.count, s.totals[base.value] ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
        <p className="text-xs text-ink-secondary">
          {t.current} · {bases.find((b) => b.value === value)?.rateLabel} · {rate(count, total(value))}
          {base.value !== value && ` → ${base.rateLabel} · ${rate(count, d)}`}
        </p>
        <SaveChange before={value} after={base.value} onSave={onSave} reset={() => set(undefined)} label={say.save} />
      </footer>
    </Figure>
  );
}
