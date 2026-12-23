import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { displayAmount, editAmount } from "@/house/controls/amount-model";
import { Meter } from "@/house/figures/marks";
import { minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { forecast, ratio } from "./analysis";
import { SaveChange, type FigureProps } from "./figure";

/** Amounts in minor units. Project at the average pace of the elapsed days. */
export function BudgetPace({
  spent,
  limit,
  elapsed,
  days,
  volume,
  unitLabel,
  currency,
  onSave,
  ...props
}: FigureProps & {
  spent: number;
  limit: number;
  elapsed: number;
  days: number;
  volume: number;
  unitLabel: string;
  currency?: string;
  onSave: (limit: number) => void | Promise<void>;
}) {
  const { budget: say, common } = words.work.usage;
  const { unit, format } = minorCurrency(currency);
  const [draft, set] = useState<string>();
  const digits = Math.round(Math.log10(unit));
  const next = Math.round((editAmount(draft ?? "", digits).value ?? -1) * unit);
  const projected = forecast(spent, elapsed, days);
  const used = ratio(spent, limit);
  return (
    <ChartCard title={props.label} className={props.className} figure={format(spent)}
      caption={<>{say.of} {format(limit)} · {limit < spent ? <span className="text-danger">{say.over}</span> : pct(used)}</>}>
      <Meter className="chart-widen mb-5 h-3 w-full" value={used ?? (spent ? 1 : 0)} tone={spent > limit ? "danger" : "info"} />
      <dl className="grid gap-3 @md:grid-cols-3">
        {[
          [unitLabel, num(volume)],
          [say.million, volume ? format(Math.round((spent * 1_000_000) / volume)) : num(null)],
          [say.forecast, projected === null ? num(null) : format(projected)],
        ].map(([name, value]) => (
          <div key={name} className="flex flex-wrap justify-between gap-1 @md:flex-col">
            <dt className="text-ink-secondary">{name}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap items-start justify-end gap-2 mt-4 border-t border-hairline pt-3">
        {draft === undefined ? (
          <Button variant="outline" className="min-h-11" onClick={() => set(displayAmount(limit / unit, digits))}>
            {say.edit}
          </Button>
        ) : (
          <>
            <div className="w-full">
              <Input
                autoFocus
                label={say.cap}
                inputMode="decimal"
                value={draft}
                onValueChange={(text) => set(editAmount(text, digits).text)}
                error={next < spent ? say.invalid : undefined}
              />
            </div>
            <Button variant="ghost" className="min-h-11" onClick={() => set(undefined)}>
              {words.controls.cancel}
            </Button>
            <SaveChange
              before={limit}
              after={next}
              reset={() => set(undefined)}
              label={common.save}
              onSave={onSave}
              disabled={next < spent || !Number.isSafeInteger(next)}
            />
          </>
        )}
      </div>
    </ChartCard>
  );
}
