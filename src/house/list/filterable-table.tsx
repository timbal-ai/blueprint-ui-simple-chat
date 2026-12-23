import type { ListAddress } from "@/house/list/use-table-address";
import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { Meter } from "@/house/figures/marks";
import { dayMonth, dateTime, money, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { TablePanel } from "./table-panel";
import { matchRows } from "./table-filter";
import { subscriptionTotals, type Subscription } from "./portfolio";

export type { Subscription } from "./portfolio";
export interface FilterableTableProps {
  /** Link each name to its record, independently of selection. */
  rowHref?: (row: Subscription) => string;
  /** Keep search, order, page and the current view in the URL. */
  address?: ListAddress;
  /** Let the screen header name this list. */
  page?: boolean;
  title: string;
  description: string;
  updated: string;
  rows: Subscription[];
  onOpen?: (row: Subscription) => void;
}
export function FilterableTable({ page, rowHref, address, title, description, updated, rows, onOpen }: FilterableTableProps) {
  const { portfolio: t, tasks } = words.work.planning;
  const [ownQuery, searchFor] = useState("");
  const [ownStatus, set] = useState("");
  const query = address?.query ?? ownQuery;
  const status = address ? rows.find((row) => row.status === address.viewId)?.status ?? "" : ownStatus;
  const search = { text: (row: Subscription) => [row.id, row.name, row.owner, row.plan].join(" ") };
  const hits = matchRows(rows, { query, search });
  const filtered = status ? rows.filter((x) => x.status === status) : rows;
  const shown = matchRows(filtered, { query, search });
  const current = subscriptionTotals(shown);
  const all = subscriptionTotals(rows);
  const figures = [
    [t.accounts, num(shown.length), `${words.work.access.finish.of} ${num(rows.length)}`, shown.length / (rows.length || 1)],
    [
      t.monthly,
      money(current.monthly / 100),
      `${pct(current.monthly / (all.monthly || 1))} · ${money(all.monthly / 100)}`,
      current.monthly / (all.monthly || 1),
    ],
    [t.seats, num(current.used), `${words.work.access.finish.of} ${num(current.seats)}`, current.used / (current.seats || 1)],
    [t.late, money(current.arrears / 100), `${num(current.late)} ${t.accounts}`, current.late / (shown.length || 1)],
  ] as const;
  return (
    <TablePanel<Subscription>
      {...address}
      rowHref={rowHref}
      blockTitle={!page}
      id="subscription-cohort"
      title={page ? undefined : title}
      rows={filtered}
      getRowId={(r) => r.id}
      onOpen={onOpen}
      search={search}
      query={query}
      onQueryChange={address?.onQueryChange ?? searchFor}
      pageSize={8}
      numberedPages
      defaultSort={{ id: "monthly", dir: "desc" }}
      itemLabel={t.accounts}
      itemOne={t.account}
      overview={
        <div className="grid gap-4 px-4 pb-3">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-ink-secondary">
            {description}
            <span>{dateTime(updated)}</span>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-hairline sm:grid-cols-4">
            {figures.map(([label, value, hint, ratio]) => (
              <div key={label} className="grid min-w-0 gap-1 bg-surface-sunken p-3 text-xs text-ink-secondary">
                {label}
                <span className="flex flex-wrap items-baseline gap-1">
                  <span className="text-figure font-medium text-ink tabular-nums">{value}</span>
                  {label === t.late && current.late ? (
                    <StatusBadge tone="warning">{hint}</StatusBadge>
                  ) : (
                    <span className="text-body">{hint}</span>
                  )}
                </span>
                <Meter value={ratio} className="mt-1 w-full" />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {["", ...new Set(rows.map((x) => x.status))].map((s) => (
              <Button
                size="sm"
                className="max-sm:min-h-11!"
                key={s}
                variant={status === s ? "primary" : "outline"}
                aria-pressed={status === s}
                onClick={() => (address?.onViewChange ?? set)(s)}
              >
                {s || t.all} · {num(hits.filter((x) => !s || x.status === s).length)}
              </Button>
            ))}
          </div>
        </div>
      }
      columns={[
        {
          id: "name",
          header: t.account,
          sortValue: (r) => r.name,
          cell: (r) => (
            <span>
              <span className="text-sm font-medium text-ink">{r.name}</span>
              <span className="block text-xs text-ink-secondary">{r.id}</span>
            </span>
          ),
        },
        {
          id: "plan",
          header: t.plan,
          priority: 4,
          sortValue: (r) => r.plan,
          cell: (r) => <span className="rounded-md bg-fill px-2 py-1 text-xs">{r.plan}</span>,
        },
        {
          id: "monthly",
          header: t.monthly,
          numeric: true,
          priority: 1,
          sortValue: (r) => r.monthly,
          cell: (r) => money(r.monthly / 100),
        },
        {
          id: "seats",
          header: t.seats,
          priority: 3,
          sortValue: (r) => r.used,
          cell: (r) => (
            <span className="flex items-center gap-2">
              <Meter value={r.used / (r.seats || 1)} className="w-10" />
              {num(r.used)}/{num(r.seats)}
            </span>
          ),
        },
        {
          id: "owner",
          header: tasks.owner,
          priority: 3,
          sortValue: (r) => r.owner,
          cell: (r) => (
            <span className="flex items-center gap-2 text-ink-secondary">
              <Avatar name={r.owner} size="sm" />
              {r.owner}
            </span>
          ),
        },
        {
          id: "status",
          header: tasks.status,
          priority: 2,
          sortValue: (r) => r.status,
          cell: (r) => (
            <StatusBadge progress={r.progress} tone={r.arrears ? "warning" : r.progress === "complete" ? "success" : "neutral"}>
              {r.status}
            </StatusBadge>
          ),
        },
        {
          id: "lastVisit",
          header: t.active,
          priority: 4,
          sortValue: (r) => r.lastVisit,
          cell: (r) => <span className="text-xs text-ink-secondary">{dayMonth(r.lastVisit)}</span>,
        },
      ]}
    />
  );
}
