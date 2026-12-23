import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Select } from "@/house/controls/select";
import { minorCurrency } from "@/house/format";
import { Check, Minus } from "@/house/icons";
import { Panel } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";

export interface ComparisonPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  action?: ReactNode;
}
export interface ComparisonTableProps {
  label: string;
  currency?: string;
  plans: readonly ComparisonPlan[];
  initialPlan?: string;
  groups: readonly {
    title: string;
    features: readonly { label: string; values: Readonly<Record<string, string | boolean>> }[];
  }[];
}

export function ComparisonTable({ label, currency, plans, initialPlan, groups }: ComparisonTableProps) {
  const [selected, setSelected] = useState(initialPlan);
  /** On a phone, the one plan being read; reading it chooses nothing. */
  const [viewed, setViewed] = useState(initialPlan);
  const [width, setWidth] = useState<number>();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const say = words.parts.datagrid.comparisonTable;
  const compact = width !== undefined && width < (plans.length + 1) * 144;
  const chosen = plans.findIndex((p) => p.id === selected);
  const index = Math.max(
    0,
    plans.findIndex((p) => p.id === viewed),
  );
  const visible = compact ? plans.slice(index, index + 1) : plans;
  const { format } = minorCurrency(currency);
  return (
    <Panel title={label}>
      <div ref={ref} className="px-3 pb-3 text-body">
        {!plans.length ? (
          <p className="text-ink-secondary">{say.empty}</p>
        ) : (
          <>
            {compact && plans.length > 1 && (
              <Select
                aria-label={say.pick}
                options={plans.map((p) => ({ value: p.id, label: p.name }))}
                value={plans[index].id}
                onValueChange={setViewed}
              />
            )}
            <div className={cn("max-h-120 overflow-y-auto", compact && "mt-3")}>
              <div className="relative isolate">
                {!compact && chosen >= 0 && (
                  <div
                    aria-hidden
                    className="absolute inset-y-0 left-0 -z-10 rounded-xl bg-surface-sunken motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--ease-smooth-out)"
                    style={{ width: `${100 / (plans.length + 1)}%`, transform: `translateX(${(chosen + 1) * 100}%)` }}
                  />
                )}
                <table aria-label={label} className="w-full table-fixed text-center wrap-anywhere">
                  <thead className="sticky top-0 bg-card">
                    <tr>
                      <th className="text-left font-normal text-ink-secondary">{say.pick}</th>
                      {visible.map((p) => (
                        <th
                          key={p.id}
                          scope="col"
                          className={cn("rounded-t-xl px-1 pb-3 font-normal", !compact && plans[chosen] === p && "bg-surface-sunken")}
                        >
                          <div className="py-3">
                            <span className="font-medium">{p.name}</span>
                            <span className="block text-heading tabular-nums">{format(p.price)}</span>
                            <span className="text-xs text-ink-secondary">{p.period}</span>
                          </div>
                          {p.action && <div onClickCapture={() => { setSelected(p.id); setViewed(p.id); }}>{p.action}</div>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  {groups
                    .filter((g) => g.features.length)
                    .map((g) => (
                      <tbody key={g.title}>
                        <tr>
                          <th scope="rowgroup" colSpan={visible.length + 1} className="px-2 pt-4 pb-2 text-left font-medium">
                            {g.title}
                          </th>
                        </tr>
                        {g.features.map((f) => (
                          <tr key={f.label} className="border-t border-hairline">
                            <th scope="row" className="p-2 text-left font-normal text-ink-secondary">
                              {f.label}
                            </th>
                            {visible.map((p) => {
                              const v = f.values[p.id];
                              const Icon = v === true ? Check : Minus;
                              return (
                                <td key={p.id} className="p-2">
                                  {typeof v === "string" ? (
                                    v
                                  ) : (
                                    <>
                                      <Icon aria-hidden className={cn("mx-auto size-4", !v && "text-ink-tertiary")} />
                                      <span className="sr-only">{v ? say.yes : say.no}</span>
                                    </>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    ))}
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}
