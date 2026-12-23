import { StatusBadge } from "@/house/state/status-badge";
import { FigureChange } from "./figure";
import { Figure } from "./figure";
import { useState } from "react";
import { MetricTrace } from "@/house/charts/kpi-card";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { regressed } from "./analysis";
import type { FigureProps } from "./figure";

/** Rates as fractions. Compare matched versions, or two independent indicators. */
export interface RatePair {
  label: string;
  first: number;
  format?: "score" | "rate" | "count";
  outOf?: number;
  since?: string;
  lower?: boolean;
  second: number;
  failures?: readonly string[];
  degraded?: boolean;
  reason?: string;
  history?: readonly number[];
}

export function RateComparison({
  rows,
  columns,
  direction,
  summary,
  note,
  context,
  ...props
}: FigureProps & {
  rows: readonly RatePair[];
  columns: readonly [string, string];
  /** Omit when columns measure different things. Otherwise the second is the new version. */
  direction?: "higher" | "lower";
  note?: string;
  context?: React.ReactNode;
  summary?: { label: string; rate: number };
}) {
  const { comparison: say, common } = words.work.usage;
  const [expanded, set] = useState<string>();
  const reviewing = rows.find((r) => r.label === expanded && r.failures?.length);
  const rate = (n: number) => `${num(n * 100, 2)}%`;
  const t = words.work.usage.reports;
  return (
    <Figure {...props} action={<span className="text-xs text-ink-secondary">{note}</span>}>
      {summary && (
        <p>
          <span className="text-2xl font-medium">{rate(summary.rate)}</span>{" "}
          <span className="text-ink-secondary">{summary.label}</span>
        </p>
      )}
      <div className={context ? "grid gap-5 @2xl:grid-cols-2" : ""}>
        {context}
        {!rows.length ? (
          common.none
        ) : (
          <div className="min-w-0">
            {!reviewing && (
              <table className="w-full text-right max-sm:text-xs">
                <thead className="text-xs">
                  <tr>
                    {[context ? words.work.usage.ai.provider : t.metric, ...columns, ...(direction ? [t.change] : [])].map(
                      (h) => (
                        <th key={h} className="pb-2 pl-2 font-normal text-ink-secondary first:pl-0 first:text-left">
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const lower = row.lower ?? direction === "lower";
                    const worse = direction && regressed(row.second, row.first, lower);
                    const format = (n: number) =>
                      row.format === "score" ? num(n, 3) : row.format === "count" ? `${num(n)} / ${num(row.outOf)}` : rate(n);
                    const delta = row.second - row.first;
                    return (
                      <tr
                        key={row.label}
                        className={
                          row.degraded || worse
                            ? "bg-surface-sunken [&>td:first-child]:rounded-l-xl [&>td:first-child]:pl-2 [&>td:last-child]:rounded-r-xl [&>td:last-child]:pr-2"
                            : "border-t border-hairline"
                        }
                      >
                        <td className={context ? "py-1 text-left" : "py-2.5 text-left"}>
                          {!direction && (
                            <span className="mr-2 inline-grid size-5 place-items-center rounded-md bg-surface-sunken text-xs">
                              {row.label[0]}
                            </span>
                          )}
                          <span className="text-sm font-medium">{row.label}</span>
                          {(worse || row.degraded) && (
                            <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-ink-secondary">
                              <StatusBadge tone="warning">{worse ? say.worse : say.degraded}</StatusBadge>
                              {row.since && `${t.since} ${row.since}`}
                              {row.reason && <span className="w-full">{row.reason}</span>}
                            </div>
                          )}
                        </td>
                        <td className="pl-2 whitespace-nowrap text-ink-secondary">{format(row.first)}</td>
                        <td className="pl-2 font-medium whitespace-nowrap">{format(row.second)}</td>
                        {direction && (
                          <td className="pl-2 whitespace-nowrap">
                            <FigureChange difference={delta} lower={lower}>
                              {delta > 0 ? "+" : delta === 0 ? "±" : ""}
                              {row.format === "score" || row.format === "count" ? num(delta, 3) : `${num(delta * 100, 2)} pp`}
                            </FigureChange>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {rows
              .filter((row) => row.failures?.length || row.history?.length)
              .map((row) => {
                const open = expanded === row.label;
                return (
                  <div className="mt-2 flex flex-col items-start gap-2" key={row.label}>
                    {open ? (
                      <Button variant="outline" className="min-h-11" aria-expanded onClick={() => set(undefined)}>
                        {row.failures?.length ? `${say.hide} (${num(row.failures.length)})` : words.controls.close}
                      </Button>
                    ) : (
                      <Button
                        variant={row.degraded ? "primary" : "outline"}
                        aria-expanded={false}
                        onClick={() => set(row.label)}
                      >{`${row.label} · ${row.failures?.length ? `${t.review} (${num(row.failures.length)})` : say.history}`}</Button>
                    )}
                    {open && (
                      <div className="order-first w-full rounded-xl bg-surface-sunken p-3">
                        {row.failures?.length && (
                          <p className="mb-2 text-heading font-medium">
                            {row.label} · {say.worse} · {columns[0]} → {columns[1]}
                          </p>
                        )}
                        {row.history?.length && <History label={row.label} values={row.history} format={rate} />}
                        {row.failures?.map((f, i) => (
                          <p className="py-1 text-sm" key={i}>
                            {num(i + 1)} · {f}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </Figure>
  );
}
function History({ label, values, format }: { label: string; values: readonly number[]; format: (n: number) => string }) {
  const [at, pick] = useState<number | null>(null);
  return (
    <>
      <p className="text-2xl font-medium">{format(values[at ?? values.length - 1])}</p>
      <MetricTrace
        label={label}
        format={format}
        points={values.map((value, i) => ({ label: num(i + 1), value }))}
        at={at}
        onAt={pick}
        height={72}
      />
    </>
  );
}
