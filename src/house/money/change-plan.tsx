import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Item, type Action, valid } from "./ledger";
import { Commit, Sheet, Group } from "./parts";

export type Cycle = "monthly" | "annual";
export type Plan = Item & Record<Cycle, { price: number; today: number }> & { features: readonly string[] };
export interface ChangePlanProps extends Account {
  plans: readonly Plan[];
  current: { id: string; cycle: Cycle };
  onChange: Action<{ id: string; cycle: Cycle; today: number }>;
}
export function ChangePlan({ plans, current, currency, onChange, ...sheet }: ChangePlanProps) {
  const { plan: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  const [cycle, set] = useState<Cycle>(current.cycle);
  return (
    <Sheet {...sheet}>
      <SegmentedControl
        aria-label={s.cycle}
        value={cycle}
        options={[
          { value: "monthly", label: s.monthly },
          { value: "annual", label: s.annual },
        ]}
        onValueChange={(v) => set(v === "annual" ? "annual" : "monthly")}
      />
      {!plans.length && c.empty}
      <div className="grid gap-5 @lg:grid-cols-2 @2xl:grid-cols-3">
        {plans.map((plan) => {
          const { price, today } = plan[cycle],
            active = current.id === plan.id && cycle === current.cycle;
          return (
            <Group key={plan.id}>
              <div className="flex h-full flex-col gap-2">
                <h3 className="text-heading font-medium">{plan.label}</h3>
                <div className="text-2xl font-medium">
                  {format(price)} <span className="text-xs font-normal text-ink-secondary">/ {s[cycle]}</span>
                </div>
                <ul className="flex-1 space-y-1 text-ink-secondary">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                {!active && (
                  <p className="text-ink-secondary">
                    {s.today}: {format(today)}
                  </p>
                )}
                {active ? (
                  <p className="border-t border-hairline py-4 text-ink-secondary">{s.current}</p>
                ) : (
                  <Commit
                    act={`${s.act} ${format(today)}`}
                    context={`${plan.label} · ${s[cycle]}: ${format(price)} · ${s.today}: ${format(today)}`}
                    disabled={!valid(today) || !valid(price)}
                    run={() => onChange({ id: plan.id, cycle, today })}
                  />
                )}
              </div>
            </Group>
          );
        })}
      </div>
    </Sheet>
  );
}
