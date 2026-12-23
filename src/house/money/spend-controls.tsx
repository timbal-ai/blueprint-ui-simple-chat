import { useState } from "react";
import { Select } from "@/house/controls/select";
import { minorCurrency, pct } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, parseUnits, unitText, trade } from "./ledger";
import { Sheet, Row, Group, Field, Change, Gauge } from "./parts";

export interface SpendingRule {
  limit: number;
  alertPercent: number | null;
}
export interface SpendControlsProps extends Account {
  rule: SpendingRule;
  spent: number;
  forecast: number;
  onSave: Action<SpendingRule>;
}
export function SpendControls({ rule, spent, forecast, onSave, currency, ...sheet }: SpendControlsProps) {
  const { spend: s, common: c } = words.work.money,
    { format, unit } = minorCurrency(currency),
    digits = Math.log10(unit);
  const [draft, set] = useState<{ raw: string; alert: number | null }>();
  const { raw, alert } = draft ?? { raw: unitText(rule.limit, digits), alert: rule.alertPercent };
  const limit = parseUnits(raw, digits);
  const options = [...new Set([50, 75, 80, 90, ...(alert ? [alert] : [])])].sort((a, b) => a - b);
  return (
    <Sheet {...sheet}>
      <div className="grid gap-3 @md:grid-cols-2">
        <Field
          label={s.limit}
          raw={raw}
          digits={digits}
          set={(v) => set({ raw: v, alert })}
          error={limit !== null && limit < spent ? c.over : undefined}
        />
        <Select
          label={s.alert}
          value={String(alert ?? 0)}
          options={[{ label: s.off, value: "0" }, ...options.map((n) => ({ label: pct(n / 100), value: String(n) }))]}
          onValueChange={(v) => set({ raw, alert: Number(v) || null })}
        />
      </div>
      {limit !== null && (
        <Group>
          <Gauge label={s.used} value={spent} max={limit}>
            {format(spent)}
          </Gauge>
          <Gauge label={s.forecast} value={forecast} max={limit}>
            {format(forecast)}
            {forecast > limit && ` · +${format(forecast - limit)}`}
          </Gauge>
          {alert !== null && <Row label={s.threshold}>{format(trade(limit, 0, 100, alert))}</Row>}
        </Group>
      )}
      <Change
        label={c.save}
        disabled={limit === null || limit < spent || (limit === rule.limit && alert === rule.alertPercent)}
        run={async () => {
          if (limit !== null) {
            await onSave({ limit, alertPercent: alert });
            set(undefined);
          }
        }}
        undo={() => onSave(rule)}
      />
    </Sheet>
  );
}
