import { useState } from "react";
import { Select } from "@/house/controls/select";
import { Meter } from "@/house/figures/marks";
import { num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { ratio } from "./analysis";
import { Figure, SaveChange, type FigureProps } from "./figure";

export function RateDefinition({
  bases,
  segments,
  value,
  onSave,
  ...props
}: FigureProps & {
  bases: readonly { value: string; label: string; rateLabel: string }[];
  segments: readonly { label: string; count: number; totals: Record<string, number> }[];
  value: string;
  onSave: (base: string) => void | Promise<void>;
}) {
  const { definition: say, common } = words.work.usage;
  const [draft, set] = useState<string>();
  const base = bases.find((item) => item.value === (draft ?? value)) ?? bases[0];
  return (
    <Figure {...props}>
      {!base || !segments.length ? (
        common.none
      ) : (
        <>
          <Select label={say.base} value={base.value} options={[...bases]} onValueChange={set} />
          <div aria-live="polite">
            <p className="mb-1 font-medium">{base.rateLabel}</p>
            <ul className="divide-y divide-hairline">
              {segments.map((segment) => {
                const total = segment.totals[base.value];
                const rate = ratio(segment.count, total);
                return (
                  <li key={segment.label} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="flex-1">{segment.label}</span>
                    <span className="text-ink-secondary">
                      {num(segment.count)} / {num(total)}
                    </span>
                    <Meter value={rate ?? 0} className="hidden @sm:block" />
                    <span className="min-w-12 text-right font-medium">{pct(rate)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="flex justify-end">
            <SaveChange before={value} after={base.value} onSave={onSave} reset={() => set(undefined)} label={say.save} />
          </div>
        </>
      )}
    </Figure>
  );
}
