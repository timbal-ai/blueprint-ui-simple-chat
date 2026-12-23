import { useId, useState } from "react";
import { shiftMonth } from "@/house/controls/calendar-days";
import { ChartCard, ChartKey } from "@/house/charts/chart-card";
import { ChartWash } from "@/house/charts/chart-fill";
import { chartScale, chartColor } from "@/house/charts/chart-math";
import { Plot } from "@/house/charts/plot";
import { minorCurrency, num, dayMonthYear, monthName, today, compact, addDays, daysBetween } from "@/house/format";
import { ChartBar } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { type Account, type Action, parseUnits, runway, unitText, valid } from "./ledger";
import { Desk, Surface, Fact, Head, Flag, MoneyInput } from "./finance-ui";
import { Change } from "./parts";

type Plan = { burn: number; cost: number };
export interface CashRunwayScenarioProps extends Account {
  cash: number;
  burn: number;
  initialCost?: number;
  start?: string;
  preset?: { label: string; amount: number };
  onSave?: Action<Plan>;
}
export function CashRunwayScenario({
  cash,
  burn,
  initialCost = 0,
  currency,
  start = today(),
  preset,
  onSave,
  ...desk
}: CashRunwayScenarioProps) {
  const { runway: s, common: c } = words.work.money,
    { format, unit } = minorCurrency(currency),
    digits = Math.log10(unit);
  const [raw, set] = useState(unitText(initialCost, digits)),
    [rate, change] = useState(unitText(burn, digits));
  const cost = parseUnits(raw, digits),
    monthly = parseUnits(rate, digits);
  const before = monthly ?? 0,
    after = before + (cost ?? 0),
    ok = monthly !== null && cost !== null && valid(after) && valid(cash);
  const { base, scenario, lost } = runway(cash, before, cost ?? 0);
  const duration = (n: number) => (Number.isFinite(n) ? `${num(n, 2)} ${s.months}` : s.endless);
  const months = Array.from({ length: 13 }, (_, i) => shiftMonth(start, i));
  const [at, inspect] = useState<number | null>(null);
  const wash = useId();
  function depletion(n: number) {
    if (!(n < 12000)) return s.endless;
    const whole = Math.floor(n),
      day = shiftMonth(start, whole);
    return dayMonthYear(addDays(day, Math.round((n - whole) * daysBetween(day, shiftMonth(start, whole + 1)))));
  }
  const series = [
    { label: s.base, amount: before, end: base, color: "var(--ink)" },
    { label: s.scenario, amount: after, end: scenario, color: chartColor(0) },
  ].slice(0, before === after ? 1 : 2);
  const read = (i: number) =>
    [dayMonthYear(months[i]), ...series.map((r) => `${r.label}: ${format(Math.max(0, cash - r.amount * i))}`)].join(" · ");
  return (
    <Desk {...desk}>
      <Head
        title={desk.label}
        note={dayMonthYear(start)}
        actions={<Fact label={s.cash} value={format(cash)} size="display" />}
        icon={ChartBar}
      >
        <Flag>{ok ? duration(scenario) : c.invalid}</Flag>
      </Head>
      <div className="grid gap-4 @3xl:grid-cols-3">
        <Surface className="space-y-4">
          <MoneyInput label={s.burn} raw={rate} set={change} display={format(before)} error={monthly === null ? c.invalid : undefined} />
          <MoneyInput label={s.cost} raw={raw} set={set} display={format(cost ?? 0)} error={cost === null ? c.invalid : undefined} />
          {preset && (
            <Button variant="secondary" size="sm" onClick={() => set(unitText(preset.amount, digits))}>
              + {preset.label} · {format(preset.amount)}
            </Button>
          )}
          {ok &&
            [base, scenario].map((n, i) => (
              <div key={i} className="border-t border-hairline pt-3">
                <Fact
                  money={false}
                  label={`${i ? s.scenario : s.base} · ${format(i ? after : before)}`}
                  value={duration(n)}
                  note={Number.isFinite(n) ? depletion(n) : undefined}
                />
              </div>
            ))}
        </Surface>
        <div className="min-w-0 @3xl:col-span-2">
          {ok ? (
            <ChartCard
              className="px-4 @md:px-5"
              title={s.cash}
              note={`${monthName(start)} – ${monthName(months[12])}`}
              legend={<ChartKey items={series.map((r) => ({ color: r.color, label: `${r.label} · ${depletion(r.end)}` }))} />}
            >
              <Plot
                label={s.cash}
                labels={months.map(monthName)}
                scale={chartScale([0, cash])}
                height={300}
                format={(v) => compact(v / unit)}
                read={read}
                at={at}
                onAt={inspect}
                tip={read}
              >
                {({ x, y }) => (
                  <>
                    <defs>
                      <ChartWash id={wash} from={0.2} />
                    </defs>
                    {series.map(({ amount, color, end, label }, i) => {
                      const stop = Math.min(end, 12);
                      const line = `M0 ${y(cash)} L${x(stop)} ${y(end <= 12 ? 0 : cash - 12 * amount)}`;
                      return (
                        <g key={label}>
                          {i === series.length - 1 && <path d={`${line} V${y(0)} H0Z`} fill={`url(#${wash})`} />}
                          <path d={line} stroke={color} strokeWidth={2} fill="none" />
                          {end <= 12 && <circle cx={x(end)} cy={y(0)} r={5} stroke={color} fill="var(--card)" strokeWidth={2} />}
                          {at !== null && at <= end && <circle cx={x(at)} cy={y(cash - at * amount)} r={4} fill={color} />}
                        </g>
                      );
                    })}
                  </>
                )}
              </Plot>
            </ChartCard>
          ) : (
            c.invalid
          )}
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
        <span aria-live="polite">{ok && (Number.isFinite(lost) ? `${s.earlier} · ${duration(lost)}` : `${s.base} · ${s.endless}`)}</span>
        {onSave && (
          <Change
            primary
            label={c.save}
            disabled={!ok}
            run={() => onSave({ burn: before, cost: cost! })}
            undo={() => {
              change(unitText(burn, digits));
              set(unitText(initialCost, digits));
              return onSave({ burn, cost: initialCost });
            }}
          />
        )}
      </footer>
    </Desk>
  );
}
