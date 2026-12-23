import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { Select } from "@/house/controls/select";
import { Meter } from "@/house/figures/marks";
import { compact, minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import type { FigureProps } from "./figure";
import { ratio } from "./analysis";
import { breakdown, orderRows, type Expense, type ShareColumn } from "./shares";

export type { Expense } from "./shares";

/** The allowance left this window and the independently metered monthly budgets. */
export function QuotaSummary({
  remaining,
  remainingLabel,
  quotas,
  ...props
}: FigureProps & {
  remaining: number;
  remainingLabel: string;
  quotas: readonly { label: string; used: number; limit: number }[];
}) {
  return (
    <ChartCard title={props.label} className={props.className} figure={num(remaining)} caption={remainingLabel}>
      {quotas.map((item) => (
        <div className="mt-4" key={item.label}>
          <p className="mb-2 flex flex-wrap justify-between gap-1">
            {item.label}
            <span className={item.limit < item.used ? "text-destructive" : undefined}>
              {compact(item.used)} / {compact(item.limit)}
            </span>
          </p>
          <Meter tone={item.used > item.limit ? "danger" : "info"} className="chart-widen w-full" value={ratio(item.used, item.limit) ?? (item.used ? 1 : 0)} />
        </div>
      ))}
    </ChartCard>
  );
}

export function ShareTable({
  expenses,
  category,
  currency,
  compare,
  ...props
}: FigureProps & {
  expenses: readonly Expense[];
  category: string;
  currency?: string;
  compare?: boolean;
}) {
  const { shares: say, common } = words.work.usage;
  const { format } = minorCurrency(currency);
  const [sort, set] = useState<{ key: ShareColumn; desc: boolean }>({ key: "spend", desc: true });
  const [pair, choose] = useState<string[]>();
  const { total, rows } = breakdown(expenses);
  const ordered = orderRows(rows, sort.key, sort.desc);
  const columns: Record<ShareColumn, string> = {
    label: category,
    spend: say.spend,
    share: common.share,
    requests: say.requests,
    cache: say.cache,
    unit: say.unit,
  };
  const keys = Object.keys(columns) as ShareColumn[];
  const metrics = keys.slice(1);
  const left = rows.find((row) => row.label === pair?.[0]) ?? rows[0];
  const right = rows.find((row) => row.label === pair?.[1] && row !== left) ?? rows.find((row) => row !== left);
  function value(row: (typeof rows)[number], key: ShareColumn) {
    switch (key) {
      case "label":
        return row.label;
      case "spend":
        return format(row.spend);
      case "requests":
        return num(row.requests);
      case "unit":
        if (row.unit === null) return num(null);
        return row.unit > 0 && row.unit < 1 ? `< ${format(1)}` : format(Math.round(row.unit));
      default:
        return pct(row[key]);
    }
  }
  return (
    <ChartCard title={props.label} className={props.className} figure={format(total)} caption={say.spend}>
      {!rows.length ? (
        common.none
      ) : (
        <>
          <div className="@2xl:hidden">
            <Select
              aria-label={say.sort}
              value={`${sort.key}:${sort.desc}`}
              onValueChange={(choice) => {
                const [key, dir] = choice.split(":");
                set({ key: key as ShareColumn, desc: dir === "true" });
              }}
              options={keys.flatMap((key) =>
                [true, false].map((desc) => ({ value: `${key}:${desc}`, label: `${columns[key]} ${desc ? "↓" : "↑"}` })),
              )}
            />
            <ul className="divide-y divide-hairline">
              {ordered.map((row) => (
                <li key={row.label} className="space-y-2 py-3">
                  <p className="flex justify-between gap-2 font-medium">
                    <span>{row.label}</span>
                    {format(row.spend)}
                  </p>
                  <Meter tone="info" value={row.share ?? 0} className="chart-widen w-full" />
                  <dl className="grid grid-cols-2 gap-2">
                    {metrics.slice(1).map((key) => (
                      <div key={key}>
                        <dt className="text-xs text-ink-secondary">{columns[key]}</dt>
                        <dd>{value(row, key)}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </div>
          <table className="hidden w-full text-right @2xl:table">
            <thead>
              <tr>
                {keys.map((key) => (
                  <th
                    scope="col"
                    key={key}
                    className="font-normal text-ink-secondary first:text-left"
                    aria-sort={sort.key === key ? (sort.desc ? "descending" : "ascending") : "none"}
                  >
                    <button
                      type="button"
                      className="min-h-11 rounded-md outline-none hover:text-ink focus-visible:shadow-(--shadow-focus)"
                      onClick={() => set({ key, desc: sort.key === key ? !sort.desc : key !== "label" })}
                    >
                      {columns[key]}
                      {sort.key === key && (sort.desc ? " ↓" : " ↑")}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ordered.map((row) => (
                <tr key={row.label} className="border-t border-hairline">
                  <th scope="row" className="py-3 text-left font-medium">
                    {row.label}
                    <Meter tone="info" className="chart-widen mt-2 w-28" value={row.share ?? 0} />
                  </th>
                  {metrics.map((key) => (
                    <td key={key}>{value(row, key)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {compare && left && right && (
            <div className="mt-3 space-y-2 border-t border-hairline pt-3">
              <p className="font-medium">{say.compare}</p>
              <div className="grid grid-cols-2 gap-2 @md:grid-cols-3">
                <span className="hidden @md:block" />
                {[left, right].map((row, i) => (
                  <Select
                    key={i}
                    aria-label={i ? say.right : say.left}
                    value={row.label}
                    options={rows.map((item) => ({ value: item.label, label: item.label }))}
                    onValueChange={(next) => {
                      const other = i ? left.label : right.label;
                      const kept = next === other ? row.label : other;
                      choose(i ? [kept, next] : [next, kept]);
                    }}
                  />
                ))}
              </div>
              <dl aria-live="polite">
                {metrics.map((key) => (
                  <div key={key} className="grid grid-cols-2 gap-x-2 py-1 @md:grid-cols-3">
                    <dt className="col-span-2 text-xs text-ink-secondary @md:col-span-1 @md:text-body">{columns[key]}</dt>
                    <dd>{value(left, key)}</dd>
                    <dd>{value(right, key)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </>
      )}
    </ChartCard>
  );
}
