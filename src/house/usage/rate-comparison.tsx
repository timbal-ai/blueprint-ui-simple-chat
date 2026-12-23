import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { Sparkline } from "@/house/figures/marks";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { regressed } from "./analysis";
import type { FigureProps } from "./figure";

/** Rates as fractions. Compare matched versions, or two independent indicators. */
export interface RatePair {
  label: string;
  first: number;
  second: number;
  failures?: readonly string[];
  degraded?: boolean;
  history?: readonly number[];
}

export function RateComparison({
  rows,
  columns,
  direction,
  summary,
  ...props
}: FigureProps & {
  rows: readonly RatePair[];
  columns: readonly [string, string];
  /** Omit when columns measure different things. Otherwise the second is the new version. */
  direction?: "higher" | "lower";
  summary?: { label: string; rate: number };
}) {
  const { comparison: say, common } = words.work.usage;
  const [expanded, set] = useState<string>();
  const rate = (n: number) => `${num(n * 100, 2)}%`;
  return (
    <ChartCard title={props.label} className={props.className} figure={summary && rate(summary.rate)} caption={summary?.label}>
      {!rows.length ? (
        common.none
      ) : (
        <ul className="divide-y divide-hairline">
          {rows.map((row) => {
            const worse = direction && regressed(row.second, row.first, direction === "lower");
            const open = expanded === row.label;
            const details = !!(row.failures?.length || row.history?.length);
            return (
              <li key={row.label} className="py-3">
                <div className="grid items-center gap-y-2 @lg:grid-cols-4">
                  <div>
                    <p className="font-medium">{row.label}</p>
                    {(worse || row.degraded) && <p className="text-xs text-ink-secondary">{worse ? say.worse : say.degraded}</p>}
                  </div>
                  <dl className="grid grid-cols-2 gap-3 @lg:col-span-2">
                    {columns.map((name, i) => (
                      <div key={name}>
                        <dt className="text-xs text-ink-secondary">{name}</dt>
                        <dd>{rate(i ? row.second : row.first)}</dd>
                      </div>
                    ))}
                  </dl>
                  {details && (
                    <Button aria-expanded={open} variant="outline" className="min-h-11" onClick={() => set(open ? undefined : row.label)}>
                      {row.failures?.length ? `${say.cases} · ${num(row.failures.length)}` : say.history}
                    </Button>
                  )}
                </div>
                {!!row.history?.length && (
                  <div className="chart-wipe mt-3">
                    <Sparkline values={[...row.history]} height={42} tone="brand" />
                  </div>
                )}
                {open && (
                  <div className="mt-2 text-ink-secondary">
                    {!!row.history?.length && <p>{columns[1]}: {row.history.map(rate).join(" · ")}</p>}
                    {!!row.failures?.length && (
                      <ul className="list-inside list-disc space-y-1">
                        {row.failures.map((failure, i) => (
                          <li key={i}>{failure}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </ChartCard>
  );
}
