import { useState } from "react";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, parseUnits, runway, unitText } from "./ledger";
import { Sheet, Row, Field, Group, Gauge } from "./parts";

export interface CashRunwayScenarioProps extends Account {
  cash: number;
  burn: number;
  initialCost?: number;
}
export function CashRunwayScenario({ cash, burn, initialCost = 0, currency, ...sheet }: CashRunwayScenarioProps) {
  const s = words.work.money.runway,
    { format, unit } = minorCurrency(currency),
    digits = Math.log10(unit);
  const [raw, set] = useState(unitText(initialCost, digits));
  const cost = parseUnits(raw, digits);
  const { base, scenario, lost } = runway(cash, burn, cost ?? 0);
  const duration = (months: number) => (Number.isFinite(months) ? `${num(months, 2)} ${s.months}` : s.endless);
  return (
    <Sheet {...sheet}>
      <Row large label={s.cash}>
        {format(cash)}
      </Row>
      <Row label={s.burn}>{format(burn)}</Row>
      <Field label={s.cost} raw={raw} set={set} digits={digits} />
      {cost !== null && (
        <Group>
          {Number.isFinite(base) ? (
            <>
              <Gauge label={s.base} value={base} max={base}>
                {duration(base)}
              </Gauge>
              <Gauge label={`${s.scenario} · ${format(burn + cost)}`} value={scenario} max={base}>
                {duration(scenario)}
              </Gauge>
              <div aria-live="polite">
                <Row large label={s.earlier}>
                  {duration(lost)}
                </Row>
              </div>
            </>
          ) : (
            <>
              <Row label={s.base}>{s.endless}</Row>
              <Row label={s.scenario}>{duration(scenario)}</Row>
            </>
          )}
        </Group>
      )}
    </Sheet>
  );
}
